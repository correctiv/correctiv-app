import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import {
  PODCAST_FALLBACK_COLOURS,
  type PodcastColours,
} from '@correctiv/app-core/data/feeds.config';
import type { PodcastEpisode, PodcastSeries } from '@correctiv/app-core/data/podcasts';
import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import { episodesNewestFirst } from '@correctiv/app-core/stores/podcasts';
import { OPEN_EPISODE_COPY } from '@/components/media/EpisodeOpenLabel';
import { FollowShowButton } from '@/components/media/FollowShowButton';
import { QueueButton } from '@/components/media/QueueButton';
import { Hairline, Thumbnail, Typo } from '@/components/ui';
import { togglePlay } from '@/lib/audio/player';
import { listedTrack } from '@/lib/audio/tracks';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { useLocale } from '@/lib/store/core';
import { linearGradient, sizes, useColors } from '@/lib/theme';

const COPY = defineMessages({
  episodeCount: {
    id: 'mediathek.podcastEpisodeCount',
    defaultMessage: '{count, plural, one {# episode} other {# episodes}}',
    description:
      "The line under a podcast's title. {count} is how many episodes the show has in the app.",
  },
  play: {
    id: 'player.play',
    defaultMessage: 'Play',
    description:
      "The label of the control that starts playback, shown on the player's own button and on an episode's button in a podcast block. Same words as `player.pause` but the opposite action.",
  },
  pause: {
    id: 'player.pause',
    defaultMessage: 'Pause',
    description:
      "The label of the control that pauses playback, shown on the player's own button and on an episode's button in a podcast block. Same words as `player.play` but the opposite action.",
  },
  playEpisode: {
    id: 'mediathek.podcastPlayEpisodeLength',
    defaultMessage: '{length}, play {title}',
    description:
      'The accessible name of an episode\'s play button, read aloud. The button shows only the length, so the name starts with exactly that text: voice control finds a button by the words on it. {length} is the visible length (e.g. "8 Min."), {title} the episode\'s title.',
  },
  pauseEpisode: {
    id: 'mediathek.podcastPauseEpisode',
    defaultMessage: 'Pause {title}',
    description:
      "The accessible name of an episode's play button while it plays, read aloud. It carries the word the button shows (`player.pause`), so voice control finds the button by that word. {title} is the episode's title.",
  },
  allEpisodes: { id: 'mediathek.podcastAllEpisodes', defaultMessage: 'All episodes' },
  allEpisodesOf: {
    id: 'mediathek.podcastAllEpisodesOf',
    defaultMessage: 'All episodes of {title}',
    description:
      "The accessible name of the link under a podcast's newest episodes, read aloud and never seen. {title} is the podcast's title.",
  },
});

/** How many of a show's newest episodes the block lists before it links to the rest. */
const LISTED = 3;

/**
 * One podcast as a block: its title and episode count on the show's colour gradient, then
 * a card with the cover, the three newest episodes and a link to all of them.
 *
 * The block is as wide as its parent and draws its own background, so a parent that
 * lets it bleed gets blocks that touch. The gradient is the same in both schemes, it is
 * the show's colour; the card keeps the scheme's own. The follow pill is the reader's local
 * follow of the show.
 */
export function PodcastShow({
  series,
  colours = PODCAST_FALLBACK_COLOURS,
  onPlay,
  onOpen,
  onOpenEpisode,
}: {
  series: PodcastSeries;
  /** The gradient's top and bottom colour; a neutral dark when the show has none. */
  colours?: PodcastColours;
  onPlay: (series: PodcastSeries, episode: PodcastEpisode) => void;
  onOpen: (series: PodcastSeries) => void;
  /** Opens one episode's own page; without it the episode's title is plain text. */
  onOpenEpisode?: (series: PodcastSeries, episode: PodcastEpisode) => void;
}) {
  const intl = useIntl();
  const colors = useColors();
  const episodes = episodesNewestFirst(series).slice(0, LISTED);

  const [top, bottom] = colours;
  const background = useMemo(
    () =>
      linearGradient(
        `linear-gradient(to bottom, ${top} 0%, ${top} 7.5%, ${bottom} 40.5%, ${bottom} 100%)`,
      ),
    [top, bottom],
  );

  return (
    <View
      style={[{ paddingTop: 20, paddingHorizontal: 16, paddingBottom: 20, gap: 12 }, background]}
    >
      <View>
        <Typo variant="headline-l" color="always-light">
          {series.title}
        </Typo>
        <Typo variant="body-s" color="always-light" className="mt-3xs">
          {intl.formatMessage(COPY.episodeCount, { count: series.episodes.length })}
        </Typo>
        <View className="mt-s">
          <FollowShowButton seriesId={series.id} title={series.title} onColour />
        </View>
      </View>
      <View className="rounded-lg bg-surface" style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <Thumbnail
          uri={series.imageUrl}
          aspectRatio={1}
          icon="mic-outline"
          className="rounded-md"
        />
        <View style={{ height: 16 }} />
        <Hairline />
        {episodes.map((episode) => (
          <View key={episode.id}>
            <EpisodeBlock
              series={series}
              episode={episode}
              onPlay={() => onPlay(series, episode)}
              onOpen={onOpenEpisode && (() => onOpenEpisode(series, episode))}
            />
            <Hairline />
          </View>
        ))}
        <Pressable
          onPress={() => onOpen(series)}
          accessibilityRole="link"
          accessibilityLabel={intl.formatMessage(COPY.allEpisodesOf, { title: series.title })}
          className="flex-row items-center self-start active:opacity-70"
          style={{ paddingTop: 12, paddingBottom: 12 }}
        >
          <Typo variant="headline-s">{intl.formatMessage(COPY.allEpisodes)}</Typo>
          <Ionicons name="chevron-forward" size={18} color={colors['on-canvas']} />
        </Pressable>
      </View>
    </View>
  );
}

function EpisodeBlock({
  series,
  episode,
  onPlay,
  onOpen,
}: {
  series: PodcastSeries;
  episode: PodcastEpisode;
  onPlay: () => void;
  onOpen?: () => void;
}) {
  const intl = useIntl();
  const colors = useColors();
  const locale = useLocale();
  const status = useEpisodeStatus(episode.id);
  const playing = status === 'playing';
  const words = (
    <View style={{ gap: 4 }}>
      <Typo variant="headline-s">{episode.title}</Typo>
      <Typo variant="byline" color="on-canvas-muted">
        {formatDateNumeric(episode.date, locale)}
      </Typo>
    </View>
  );

  return (
    <View style={{ paddingVertical: 12, gap: 10 }}>
      {onOpen ? (
        <Pressable
          onPress={onOpen}
          accessibilityRole="link"
          accessibilityLabel={intl.formatMessage(OPEN_EPISODE_COPY.open, { title: episode.title })}
          className="active:opacity-70"
        >
          {words}
        </Pressable>
      ) : (
        words
      )}
      <View className="flex-row items-center" style={{ gap: 8 }}>
        <Pressable
          // An episode already loaded is play/pause, not a restart.
          onPress={status === 'off' ? onPlay : togglePlay}
          accessibilityRole="button"
          accessibilityLabel={
            playing
              ? intl.formatMessage(COPY.pauseEpisode, { title: episode.title })
              : intl.formatMessage(COPY.playEpisode, {
                  length: episode.durationLabel,
                  title: episode.title,
                })
          }
          className="flex-row items-center justify-center rounded-full bg-on-surface active:opacity-80"
          style={{ minHeight: sizes.tapTarget, minWidth: 151, gap: 6, paddingHorizontal: 16 }}
        >
          <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors.surface} />
          <Typo variant="body-m" weight="bold" color="surface">
            {playing ? intl.formatMessage(COPY.pause) : episode.durationLabel}
          </Typo>
        </Pressable>
        <QueueButton
          episodeId={episode.id}
          title={episode.title}
          track={listedTrack(series, episode)}
        />
      </View>
    </View>
  );
}
