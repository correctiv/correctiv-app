import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, ScrollView, View } from 'react-native';

import type { TimeBlockItem } from '@correctiv/app-core/data/time-blocks';
import { podcastSeries } from '@correctiv/app-core/data/podcasts';
import type { TimeCard } from '@correctiv/app-core/lib/time-block';

import { QueueButton } from '@/components/media/QueueButton';
import { Thumbnail, Typo } from '@/components/ui';
import { useColumnGutter } from '@/components/ui/ContentColumn';
import { togglePlay, playEpisode } from '@/lib/audio/player';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { listedTrack } from '@/lib/audio/tracks';
import { sizes, spacingPx, useColors } from '@/lib/theme';

const COPY = defineMessages({
  since: {
    id: 'home.timeStage.since',
    defaultMessage: 'Since {hour}',
    description:
      'The label on the current card of the time stage, which says since when its content is the newest. {hour} is the start of the window as a number such as 6 or 6.30; the German adds the word for o’clock.',
  },
  locked: {
    id: 'home.timeStage.locked',
    defaultMessage: 'From {hour}',
    description:
      'The label on a card of the time stage whose window has not started yet. Its content is not shown. {hour} is the start of the window as a number such as 12.',
  },
  yesterday: {
    id: 'home.timeStage.yesterday',
    defaultMessage: 'Yesterday from {hour}',
    description:
      'The label on a card of the time stage that belongs to a window of yesterday. {hour} is the start of the window as a number such as 18.',
  },
  cardLabel: {
    id: 'home.timeStage.cardLabel',
    defaultMessage: '{label}: {title}',
    description:
      'The accessible name of a card of the time stage, read aloud and never seen. {label} is the small label on its picture, {title} the line under it.',
  },
  lockedLabel: {
    id: 'home.timeStage.lockedLabel',
    defaultMessage: '{label}: not available yet',
    description:
      'The accessible name of a locked card of the time stage, read aloud and never seen. {label} is the time it opens, such as "From 12".',
  },
  play: {
    id: 'home.timeStage.play',
    defaultMessage: 'Play {title}',
    description:
      "The accessible name of the play button on a card of the time stage, read aloud and never seen. {title} is the episode's title.",
  },
  pause: {
    id: 'home.timeStage.pause',
    defaultMessage: 'Pause {title}',
    description:
      "The accessible name of the play button on a card of the time stage while that episode is playing, read aloud and never seen. {title} is the episode's title.",
  },
});

const PICTURE_RATIO = 16 / 11;
const PILL_HEIGHT = 40;
const PLAY_WIDTH = 106;

function episodeOf(item: Extract<TimeBlockItem, { kind: 'episode' }>) {
  const series = podcastSeries.find((entry) => entry.id === item.series);
  const episode = series?.episodes.find((entry) => entry.id === item.episode);
  return series && episode ? { series, episode } : null;
}

function labelOf(card: TimeCard, intl: ReturnType<typeof useIntl>): string {
  const hour = card.clock;
  if (card.day === 'yesterday') return intl.formatMessage(COPY.yesterday, { hour });
  return intl.formatMessage(card.state === 'locked' ? COPY.locked : COPY.since, { hour });
}

function AudioRow({ item }: { item: Extract<TimeBlockItem, { kind: 'episode' }> }) {
  const intl = useIntl();
  const colors = useColors();
  const found = episodeOf(item);
  const status = useEpisodeStatus(item.episode);
  if (!found) return null;
  const track = listedTrack(found.series, found.episode);
  const playing = status === 'playing';
  return (
    <View className="flex-row items-center" style={{ gap: spacingPx.xs }}>
      <Pressable
        onPress={() => (status === 'off' ? void playEpisode(track) : togglePlay())}
        accessibilityRole="button"
        accessibilityLabel={intl.formatMessage(playing ? COPY.pause : COPY.play, {
          title: item.title,
        })}
        className="flex-row items-center justify-center rounded-full bg-on-surface active:opacity-70"
        style={{ width: PLAY_WIDTH, height: PILL_HEIGHT, gap: spacingPx['2xs'] }}
      >
        <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors.surface} />
        <Typo variant="body-s" weight="semibold" color="surface">
          {item.durationLabel}
        </Typo>
      </Pressable>
      <QueueButton episodeId={item.episode} title={item.title} track={track} />
    </View>
  );
}

/** What a card without a picture shows instead, by what it opens. */
const PLACEHOLDER = {
  episode: 'mic-outline',
  article: 'newspaper-outline',
  screen: 'people-outline',
} as const satisfies Record<TimeBlockItem['kind'], string>;

function StageCard({ card, onOpen }: { card: TimeCard; onOpen: (item: TimeBlockItem) => void }) {
  const intl = useIntl();
  const active = card.state === 'active';
  const locked = card.state === 'locked';
  const width = active ? sizes.timeCardActive : sizes.timeCard;
  const label = labelOf(card, intl);
  const { item } = card.window;

  if (locked) {
    return (
      <View
        accessible
        accessibilityLabel={intl.formatMessage(COPY.lockedLabel, { label })}
        className="items-center justify-center rounded-lg border border-stroke bg-canvas"
        style={{ width, minHeight: sizes.timeCard, gap: spacingPx.xs }}
      >
        <Ionicons name="lock-closed-outline" size={24} color="#767676" />
        <Typo variant="body-m" weight="semibold" color="on-canvas-muted">
          {label}
        </Typo>
      </View>
    );
  }

  return (
    <View className="overflow-hidden rounded-lg bg-canvas" style={{ width }}>
      <Pressable
        onPress={() => onOpen(item)}
        accessibilityRole="link"
        accessibilityLabel={intl.formatMessage(COPY.cardLabel, { label, title: item.title })}
        className="active:opacity-80"
      >
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Thumbnail uri={item.image} aspectRatio={PICTURE_RATIO} icon={PLACEHOLDER[item.kind]} />
          <View style={{ padding: spacingPx.s, gap: spacingPx['2xs'] }}>
            <View
              className="self-start rounded-full bg-surface"
              style={{ paddingHorizontal: spacingPx.xs, paddingVertical: spacingPx['3xs'] }}
            >
              <Typo variant="caption" weight="semibold">
                {label}
              </Typo>
            </View>
            <Typo
              variant={active ? 'headline-m' : 'body-m'}
              weight="bold"
              leading="snug"
              numberOfLines={active ? 3 : 2}
            >
              {item.title}
            </Typo>
          </View>
        </View>
      </Pressable>
      {active && item.kind === 'episode' && (
        <View style={{ paddingHorizontal: spacingPx.s, paddingBottom: spacingPx.s }}>
          <AudioRow item={item} />
        </View>
      )}
    </View>
  );
}

/**
 * One card per window of the day, the current one larger, in a row that opens on it. What
 * lies before is yesterday and is a swipe to the left; the windows still to come are
 * locked and show no content (ADR 0090). What a tap does is the caller's.
 */
export function TimeStage({
  cards,
  onOpen,
}: {
  cards: readonly TimeCard[];
  onOpen: (item: TimeBlockItem) => void;
}) {
  const gutter = useColumnGutter();
  const scroller = useRef<ScrollView>(null);
  if (cards.length === 0) return null;

  const gap = spacingPx.xs;
  const activeIndex = Math.max(
    0,
    cards.findIndex((card) => card.state === 'active'),
  );
  const offset = cards
    .slice(0, activeIndex)
    .reduce(
      (sum, card) => sum + (card.state === 'active' ? sizes.timeCardActive : sizes.timeCard) + gap,
      0,
    );

  return (
    <View style={{ marginHorizontal: -gutter }}>
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: offset, y: 0 }}
        onContentSizeChange={() => scroller.current?.scrollTo({ x: offset, animated: false })}
        contentContainerStyle={{ paddingHorizontal: gutter, gap, alignItems: 'flex-start' }}
      >
        {cards.map((card) => (
          <StageCard key={card.key} card={card} onOpen={onOpen} />
        ))}
      </ScrollView>
    </View>
  );
}
