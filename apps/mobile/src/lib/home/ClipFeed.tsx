import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, useWindowDimensions, View } from 'react-native';

import { clipArticleFor } from '@correctiv/app-core/data/clip-articles';
import type { Video } from '@correctiv/app-core/types/models';
import { ClipPage } from '@/components/media/ClipPage';
import { Bleed } from '@/components/ui';
import {
  SNAP_ALIGN,
  useOnScroll,
  useScrollTicks,
  useViewportHeight,
} from '@/lib/navigation/scrollTicks';
import { useReduceMotion } from '@/lib/useReduceMotion';

/** Never shorter than this, so a window that reports no height still draws a clip. */
const MIN_PAGE = 320;

/**
 * The clips, one under the other, each as tall as the screen shows.
 *
 * **The pages are part of the screen's own scroll** and not a pager of their own: a vertical
 * scroller inside the vertical scroller the sections live in fights it for every drag. So
 * this is a column of boxes, each the height of the scroller's viewport, and which one is
 * "in view" is read off the screen's scroll ticks: the page whose box is mostly inside the
 * viewport, when more than half of it is.
 *
 * **The screen snaps to the pages**, and only to them: the feed names one offset per page
 * (`ScrollTicks.snapTo`), and above the first and below the last the screen scrolls freely.
 * In a browser the same is CSS, each page asking to be snapped to (`SNAP_ALIGN`).
 *
 * **Only that page mounts a player**; the others are the thumbnail. A page out of view, a
 * screen left for another, and the app in the background all play nothing. With Reduce
 * Motion nothing starts by itself: the page shows a play mark and the reader starts it.
 */
export function ClipFeed({
  videos,
  onFullscreen,
  onShare,
  onArticle,
}: {
  videos: readonly Video[];
  onFullscreen: (video: Video) => void;
  onShare: (video: Video) => void;
  onArticle?: (video: Video) => void;
}) {
  const reduceMotion = useReduceMotion();
  const ticks = useScrollTicks();
  const viewportHeight = useViewportHeight();
  const { height: windowHeight } = useWindowDimensions();
  const pageHeight = Math.max(viewportHeight > 0 ? viewportHeight : windowHeight, MIN_PAGE);

  const root = useRef<View>(null);
  const [active, setActive] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState<string | null>(null);
  const [focused, setFocused] = useState(true);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');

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

  const count = videos.length;
  const [owner] = useState(() => Symbol('clip-feed'));
  useEffect(() => () => ticks?.snapTo(owner, null), [ticks, owner]);

  const measure = useCallback(() => {
    const feed = root.current;
    const viewport = ticks?.viewport.current;
    if (!feed) return;
    // Every tick and not only on layout: a section above that loads late moves the feed
    // down without the feed's own layout changing. The offset is in the content, so it
    // does not move while the screen scrolls, and the screen hears only when it changes.
    const content = ticks?.content.current;
    if (ticks && content) {
      feed.measureLayout(content, (_x, top) =>
        ticks.snapTo(
          owner,
          videos.map((_, index) => Math.round(top + index * pageHeight)),
        ),
      );
    }
    if (!viewport) {
      setActive(count > 0 ? 0 : null);
      return;
    }
    viewport.measureInWindow((_vx, viewportTop) => {
      feed.measureInWindow((_fx, feedTop) => {
        const index = Math.min(
          count - 1,
          Math.max(0, Math.round((viewportTop - feedTop) / pageHeight)),
        );
        const overlap = pageHeight - Math.abs(feedTop + index * pageHeight - viewportTop);
        setActive(count > 0 && overlap >= pageHeight / 2 ? index : null);
      });
    });
  }, [ticks, owner, videos, count, pageHeight]);

  useOnScroll(measure);
  useEffect(measure, [measure]);

  return (
    <Bleed>
      <View ref={root} onLayout={measure}>
        {videos.map((video, index) => {
          const embeddable = video.source !== 'peertube';
          const startsByItself = !reduceMotion || started === video.id;
          return (
            <View key={video.id} style={SNAP_ALIGN}>
              <ClipPage
                video={video}
                height={pageHeight}
                playing={embeddable && index === active && focused && foreground && startsByItself}
                muted={muted}
                first={index === 0}
                showPlay={!embeddable || reduceMotion}
                onPlay={() => (embeddable ? setStarted(video.id) : onFullscreen(video))}
                onToggleMute={() => setMuted((value) => !value)}
                onFullscreen={() => onFullscreen(video)}
                onShare={() => onShare(video)}
                onArticle={
                  onArticle && clipArticleFor(video.id) ? () => onArticle(video) : undefined
                }
              />
            </View>
          );
        })}
      </View>
    </Bleed>
  );
}
