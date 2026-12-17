import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Pressable,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Hairline, Typo } from '@/components/ui';
import { useFrameInset } from '@/components/ui/SectionFrame';
import { sizes } from '@/lib/theme';
import { useReduceMotion } from '@/lib/useReduceMotion';
import { useLocale } from '@/lib/store/core';
import {
  STAGE_MS,
  datelineOf,
  nextStageIndex,
  settledStageIndex,
  stageRuns,
} from '@correctiv/app-core/lib/news-stage';
import { formatClockTime } from '@correctiv/app-core/lib/format';
import type { FeedItem } from '@correctiv/app-core/types/models';

/** The active dot's track; the progress fill grows over it. */
const PILL = 24;
const DOT = 6;

/**
 * One news item at a time, full width, moving on by itself every `STAGE_MS` and under the
 * finger.
 *
 * **The clock is the progress animation.** The active dot fills over the interval and its
 * completion is what advances the stage, so the dot and the page cannot disagree. Any
 * change of index, by the clock or by a swipe, starts a fresh interval, which is how a hand
 * swipe restarts the timer without a drag handler the web target would not send.
 *
 * With Reduce Motion, off screen, in the background or with `autoPlay` off, nothing runs:
 * the active dot stands full and the items stay swipeable. The height is reserved for two
 * lines of title so the page does not move as the items change.
 */
export function NewsStage({
  items,
  onOpen,
  autoPlay = true,
  layout = 'stage',
}: {
  items: readonly FeedItem[];
  onOpen: (item: FeedItem) => void;
  autoPlay?: boolean;
  /** `list` is the newest three as plain rows: no clock, no dots, no swipe. */
  layout?: 'stage' | 'list';
}) {
  if (layout === 'list') return <NewsList items={items} onOpen={onOpen} />;
  return <NewsPages items={items} onOpen={onOpen} autoPlay={autoPlay} />;
}

/** How many items the list draws. */
const LIST_ITEMS = 3;

/**
 * The news as a list: each row has its time of day and its title, with a hairline between
 * rows. A row whose item carries no readable time shows no time.
 */
function NewsList({
  items,
  onOpen,
}: {
  items: readonly FeedItem[];
  onOpen: (item: FeedItem) => void;
}) {
  const rows = items.slice(0, LIST_ITEMS);
  return (
    <View className="pt-s" testID="news-list">
      {rows.map((item, i) => {
        const time = formatClockTime(item.publishedAt);
        return (
          <View key={item.id}>
            {i > 0 && <Hairline />}
            <Pressable
              onPress={() => onOpen(item)}
              accessibilityRole="link"
              accessibilityLabel={time ? `${time}, ${item.title}` : item.title}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <View className="py-s" style={{ gap: 2 }}>
                {time !== '' && (
                  <Typo variant="caption" color="on-canvas-muted">
                    {time}
                  </Typo>
                )}
                <Typo variant="body-m" weight="bold" numberOfLines={3}>
                  {item.title}
                </Typo>
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

function NewsPages({
  items,
  onOpen,
  autoPlay,
}: {
  items: readonly FeedItem[];
  onOpen: (item: FeedItem) => void;
  autoPlay: boolean;
}) {
  const locale = useLocale();
  const reduceMotion = useReduceMotion();
  const [focused, setFocused] = useState(true);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [width, setWidth] = useState(0);
  // The stage runs to the frame's edge (the window's, unframed) and takes that distance back
  // as the item's padding, so the text lines up with the heading and a swipe uses the whole
  // width, as in the design. `Bleed` does the same for a picture.
  const inset = useFrameInset() ?? sizes.pageGutter;
  const [index, setIndex] = useState(0);
  const scroller = useRef<ScrollView>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const count = items.length;
  const running = stageRuns({ count, autoPlay, reduceMotion, focused, foreground });
  const now = useRef(Date.now()).current;

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setForeground(state !== 'background'),
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!running) {
      progress.stopAnimation();
      progress.setValue(count > 1 ? 1 : 0);
      return;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: STAGE_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animation.start(({ finished }) => {
      if (!finished) return;
      const next = nextStageIndex(index, count);
      scroller.current?.scrollTo({ x: next * width, animated: next !== 0 });
      setIndex(next);
    });
    return () => animation.stop();
  }, [running, index, count, width, progress]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const settled = settledStageIndex(event.nativeEvent.contentOffset.x, width, count);
    if (settled !== index) setIndex(settled);
  };

  return (
    <View className="pt-s">
      <View
        style={{ marginHorizontal: -inset }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
        >
          {items.map((item) => (
            <StageItem
              key={item.id}
              item={item}
              width={width}
              inset={inset}
              dateline={datelineOf(item.publishedAt, now, locale)}
              onOpen={onOpen}
            />
          ))}
        </ScrollView>
      </View>
      {count > 1 && (
        <View
          className="flex-row items-center justify-center pt-xs"
          style={{ gap: 8 }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          testID="news-stage-dots"
        >
          {items.map((item, i) =>
            i === index ? (
              <View
                key={item.id}
                className="bg-stroke overflow-hidden rounded-full"
                style={{ width: PILL, height: DOT }}
              >
                <Animated.View
                  className="bg-on-canvas"
                  style={{
                    height: DOT,
                    width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, PILL] }),
                  }}
                />
              </View>
            ) : (
              <View
                key={item.id}
                className="bg-stroke-strong rounded-full"
                style={{ width: DOT, height: DOT }}
              />
            ),
          )}
        </View>
      )}
    </View>
  );
}

function StageItem({
  item,
  width,
  inset,
  dateline,
  onOpen,
}: {
  item: FeedItem;
  width: number;
  inset: number;
  dateline: string;
  onOpen: (item: FeedItem) => void;
}) {
  return (
    <Pressable
      onPress={() => onOpen(item)}
      accessibilityRole="link"
      accessibilityLabel={dateline ? `${dateline}, ${item.title}` : item.title}
      className="rounded-md"
      style={({ pressed }) => ({ width: width || undefined, opacity: pressed ? 0.7 : 1 })}
    >
      <View className="py-2xs" style={{ gap: 2, paddingHorizontal: inset }}>
        <Typo variant="byline" weight="semibold" color="on-canvas-muted">
          {dateline}
        </Typo>
        <Typo
          variant="body-m"
          weight="semibold"
          numberOfLines={2}
          style={{ fontSize: 16, lineHeight: 21, minHeight: 42 }}
        >
          {item.title}
        </Typo>
      </View>
    </Pressable>
  );
}
