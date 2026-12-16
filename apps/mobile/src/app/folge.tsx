import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { OPEN_EPISODE_COPY } from '@/components/media/EpisodeOpenLabel';
import { FollowShowButton } from '@/components/media/FollowShowButton';
import { QueueButton } from '@/components/media/QueueButton';
import { ScreenHeader, SectionHeader, Thumbnail, Typo } from '@/components/ui';
import type { PodcastEpisode, PodcastSeries } from '@correctiv/app-core/data/podcasts';
import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import { episodesNewestFirst } from '@correctiv/app-core/stores/podcasts';
import { playEpisode, togglePlay } from '@/lib/audio/player';
import { listedTrack } from '@/lib/audio/tracks';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { openEpisode } from '@/lib/navigation/openEpisode';
import { shareArticle } from '@/lib/shareArticle';
import { useCoreActions, useIsEpisodeSaved, useLocale, usePodcastSeries } from '@/lib/store/core';
import { linearGradient, sizes, useColors } from '@/lib/theme';

/**
 * Everything this screen says, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/episode.ts` (ADR 0026 §6).
 *
 * `unknownId` and `noId` carry the same words as the four screens named in their
 * descriptions, because the situation is the same: an address this screen cannot
 * answer.
 */
const COPY = defineMessages({
  screenTitle: { id: 'episode.screenTitle', defaultMessage: 'Episode' },
  notFound: { id: 'episode.notFound', defaultMessage: 'This episode does not exist' },
  unknownId: {
    id: 'episode.unknownId',
    defaultMessage: 'Unknown identifier "{id}".',
    description:
      'Shown when the episode screen is opened with an identifier no episode has. {id} is that identifier, unchanged, in quotation marks. Four other screens say the same under `series.unknownId`, `claim.unknownId`, `diary.unknownId` and `project.unknownId`.',
  },
  noId: {
    id: 'episode.noId',
    defaultMessage: 'No identifier was passed.',
    description:
      'Shown when the episode screen is opened with no identifier at all. Five other screens say the same thing under series.noId, callout.detail.noSlug, claim.noId, diary.noId and project.noId.',
  },
  play: {
    id: 'episode.play',
    defaultMessage: 'Play',
    description:
      'The label of the button on an episode page that starts that episode. Same words as `player.play`, which labels the player\'s own button; here the button also carries a glyph and sits beside "Share".',
  },
  pause: {
    id: 'episode.pause',
    defaultMessage: 'Pause',
    description:
      "The label of the button on an episode page while that episode plays. Same words as `player.pause`, which labels the player's own button.",
  },
  share: {
    id: 'episode.share',
    defaultMessage: 'Share',
    description:
      "The label of the button on an episode page that hands the episode's link to the share sheet.",
  },
  shareEpisode: {
    id: 'episode.shareEpisode',
    defaultMessage: 'Share {title}',
    description:
      "The accessible name of the share button on an episode page, read aloud and never seen. {title} is the episode's title.",
  },
  save: {
    id: 'episode.save',
    defaultMessage: 'Save',
    description:
      'The label of the button on an episode page that keeps the episode in the saved list.',
  },
  saved: {
    id: 'episode.saved',
    defaultMessage: 'Saved',
    description:
      'The label of the same button while the episode is saved; tapping it removes the episode.',
  },
  saveEpisode: {
    id: 'episode.saveEpisode',
    defaultMessage: 'Save {title}',
    description:
      "The accessible name of the save button on an episode page while the episode is not saved, read aloud. {title} is the episode's title.",
  },
  removeSaved: {
    id: 'episode.removeSaved',
    defaultMessage: 'Remove {title} from saved',
    description:
      "The accessible name of the save button on an episode page while the episode is saved, read aloud. {title} is the episode's title.",
  },
  moreInAudio: { id: 'episode.moreInAudio', defaultMessage: 'More in Audio' },
});

/** The sharp cover's side, as drawn; on a narrower screen it shrinks to the page width. */
const COVER = 300;

/** How many other episodes of the show the page offers. */
const MORE_COUNT = 3;

/** The blurred copy is drawn larger than the area so its soft edge falls outside it. */
const BACKDROP_BLEED = 60;

/**
 * One podcast episode on a page of its own.
 *
 * Opened by search parameters (`/folge?series=…&episode=…`) and not by a path segment:
 * episode ids come from feeds at runtime, so the static web export cannot emit a file
 * for each (see `lib/navigation/openEpisode`). The episode is looked up where
 * `serie/[id]` looks up its series, so an unknown pair answers with the same
 * "does not exist" text instead of a crash.
 */
export default function FolgeScreen() {
  const intl = useIntl();
  const colors = useColors();
  const { series: seriesId, episode: episodeId } = useLocalSearchParams<{
    series?: string;
    episode?: string;
  }>();
  const { series, status } = usePodcastSeries(seriesId ?? '');
  const episode = series?.episodes.find((e) => e.id === episodeId) ?? null;

  return (
    <View className="flex-1 bg-canvas">
      <ScreenHeader title={intl.formatMessage(COPY.screenTitle)} />

      {!series || !episode ? (
        <View className="flex-1 items-center justify-center px-sm">
          {status === 'loading' || status === 'idle' ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <>
              <Typo variant="headline-s" className="text-center">
                {intl.formatMessage(COPY.notFound)}
              </Typo>
              <Typo variant="body-m" color="on-canvas-muted" className="mt-2xs text-center">
                {episodeId
                  ? intl.formatMessage(COPY.unknownId, { id: episodeId })
                  : intl.formatMessage(COPY.noId)}
              </Typo>
            </>
          )}
        </View>
      ) : (
        <EpisodePage series={series} episode={episode} />
      )}
    </View>
  );
}

function EpisodePage({ series, episode }: { series: PodcastSeries; episode: PodcastEpisode }) {
  const intl = useIntl();
  const locale = useLocale();
  const more = useMemo(
    () =>
      episodesNewestFirst(series)
        .filter((other) => other.id !== episode.id)
        .slice(0, MORE_COUNT),
    [series, episode.id],
  );

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <Cover imageUrl={series.imageUrl} />
      <View
        className="w-full self-center px-sm pb-2xl"
        style={{ maxWidth: sizes.contentColumn, gap: 12 }}
      >
        <View className="pt-m" style={{ gap: 12 }}>
          <Typo variant="body-m" color="accent">
            {series.title}
          </Typo>
          <FollowShowButton seriesId={series.id} title={series.title} />
          <Typo variant="headline-xl" accessibilityRole="header">
            {episode.title}
          </Typo>
          <Typo variant="body-m" color="on-canvas-muted">
            {`${formatDateNumeric(episode.date, locale)} · ${episode.durationLabel}`}
          </Typo>
        </View>

        <Actions series={series} episode={episode} />

        {more.length > 0 && (
          <View className="mt-ml" style={{ gap: 12 }}>
            <SectionHeader title={intl.formatMessage(COPY.moreInAudio)} />
            {more.map((other) => (
              <Teaser key={other.id} series={series} episode={other} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

/**
 * The series cover, sharp, over a blurred and enlarged copy of itself.
 *
 * The blur is the image component's own (`blurRadius`, which the full player uses for
 * its backdrop too), so it costs nothing extra on web and on native. A cover that
 * fails to load drops the backdrop with it and leaves the quiet frame `Thumbnail` draws.
 */
function Cover({ imageUrl }: { imageUrl?: string | null }) {
  const colors = useColors();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const backdrop = imageUrl != null && failedUri !== imageUrl;
  // Fades the backdrop into the page, so the area has no hard lower edge.
  const fade = useMemo(
    () => linearGradient(`linear-gradient(to bottom, rgba(0,0,0,0) 40%, ${colors.canvas} 100%)`),
    [colors.canvas],
  );

  return (
    <View className="items-center overflow-hidden pt-s pb-m">
      {backdrop && (
        <>
          <Image
            source={{ uri: imageUrl }}
            style={{
              position: 'absolute',
              top: -BACKDROP_BLEED,
              right: -BACKDROP_BLEED,
              bottom: -BACKDROP_BLEED,
              left: -BACKDROP_BLEED,
            }}
            contentFit="cover"
            blurRadius={24}
            alt=""
            accessible={false}
            onError={() => setFailedUri(imageUrl)}
          />
          {/* Pulls the blur toward the page colour, so it reads in both appearances. */}
          <View
            className="bg-canvas"
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              opacity: 0.45,
            }}
          />
          <View
            pointerEvents="none"
            style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }, fade]}
          />
        </>
      )}
      <View
        className="overflow-hidden rounded-md"
        style={{ width: COVER, maxWidth: '88%', aspectRatio: 1 }}
      >
        <Thumbnail uri={imageUrl} aspectRatio={1} icon="mic-outline" />
      </View>
    </View>
  );
}

/**
 * Play or pause this episode, share it, queue it.
 *
 * "Save" keeps the episode in `savedEpisodes`, a list of its own: the article bookmarks are
 * keyed by address and open in the reader, so an episode saved there would be a row the
 * reader cannot open. A saved episode opens this page again.
 * "Share" appears only for an episode whose feed gave it a page of its own.
 *
 * The queue button follows the two pills because the design has none, and a page about
 * one episode is where somebody decides to line it up; it is the same round control the
 * show blocks use, so it carries no new look.
 */
function Actions({ series, episode }: { series: PodcastSeries; episode: PodcastEpisode }) {
  const intl = useIntl();
  const colors = useColors();
  const status = useEpisodeStatus(episode.id);
  const playing = status === 'playing';
  const link = episode.link;
  const actions = useCoreActions();
  const saved = useIsEpisodeSaved(series.id, episode.id);

  return (
    <View className="flex-row items-center" style={{ gap: 8 }}>
      <Pressable
        // An episode already loaded is play/pause, not a restart.
        onPress={() =>
          status === 'off' ? void playEpisode(listedTrack(series, episode)) : togglePlay()
        }
        accessibilityRole="button"
        className="flex-row items-center justify-center rounded-full bg-on-surface active:opacity-80"
        style={{ minHeight: sizes.tapTarget, gap: 6, paddingHorizontal: 16 }}
      >
        <Ionicons name={playing ? 'pause' : 'play'} size={16} color={colors.surface} />
        <Typo variant="body-m" weight="semibold" color="surface">
          {intl.formatMessage(playing ? COPY.pause : COPY.play)}
        </Typo>
      </Pressable>
      {link != null && (
        <Pressable
          onPress={() => shareArticle(link, episode.title)}
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage(COPY.shareEpisode, { title: episode.title })}
          className="flex-row items-center justify-center rounded-full bg-surface active:opacity-80"
          style={{ minHeight: sizes.tapTarget, gap: 6, paddingHorizontal: 16 }}
        >
          <Ionicons name="share-outline" size={16} color={colors['on-canvas']} />
          <Typo variant="body-m" weight="semibold">
            {intl.formatMessage(COPY.share)}
          </Typo>
        </Pressable>
      )}
      <Pressable
        onPress={() =>
          actions.savedEpisodes.toggle({
            seriesId: series.id,
            episodeId: episode.id,
            title: episode.title,
            seriesTitle: series.title,
            savedAt: new Date().toISOString(),
          })
        }
        accessibilityRole="button"
        accessibilityLabel={intl.formatMessage(saved ? COPY.removeSaved : COPY.saveEpisode, {
          title: episode.title,
        })}
        accessibilityState={{ selected: saved }}
        className="flex-row items-center justify-center rounded-full bg-surface active:opacity-80"
        style={{ minHeight: sizes.tapTarget, gap: 6, paddingHorizontal: 16 }}
      >
        <Ionicons
          name={saved ? 'bookmark' : 'bookmark-outline'}
          size={16}
          color={colors['on-canvas']}
        />
        <Typo variant="body-m" weight="semibold">
          {intl.formatMessage(saved ? COPY.saved : COPY.save)}
        </Typo>
      </Pressable>
      <QueueButton
        episodeId={episode.id}
        title={episode.title}
        track={listedTrack(series, episode)}
      />
    </View>
  );
}

/** Another episode of the show as an image-less teaser that opens its own page. */
function Teaser({ series, episode }: { series: PodcastSeries; episode: PodcastEpisode }) {
  const intl = useIntl();
  const locale = useLocale();

  return (
    <Pressable
      onPress={() => openEpisode(series.id, episode.id)}
      accessibilityRole="link"
      accessibilityLabel={intl.formatMessage(OPEN_EPISODE_COPY.open, { title: episode.title })}
      className="active:opacity-70"
      style={{ gap: 6 }}
    >
      <Typo variant="body-m" color="accent">
        {series.title}
      </Typo>
      <Typo variant="headline-xs">{episode.title}</Typo>
      <Typo variant="body-s" color="on-canvas-muted">
        {`${formatDateNumeric(episode.date, locale)} · ${episode.durationLabel}`}
      </Typo>
    </Pressable>
  );
}
