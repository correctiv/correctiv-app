import { router } from 'expo-router';
import { useMemo } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { View } from 'react-native';

import type { PodcastEpisode, PodcastSeries } from '@correctiv/app-core/data/podcasts';
import { podcastColours } from '@correctiv/app-core/data/feeds.config';
import { bonusMedia, type BonusMedia } from '@correctiv/app-core/data/backstage';
import { newestEpisodes } from '@correctiv/app-core/stores/podcasts';
import { followedShowsFirst } from '@correctiv/app-core/stores/following';
import { resolveText, textOf } from '@correctiv/app-core/lib/home-settings';

import { EpisodeRow } from '@/components/media/EpisodeRow';
import { ListenCard } from '@/components/media/ListenCard';
import { LiveBanner } from '@/components/media/LiveBanner';
import { PodcastShow } from '@/components/media/PodcastShow';
import { SeriesTile } from '@/components/media/SeriesTile';
import { playEpisode, togglePlay } from '@/lib/audio/player';
import { listedTrack } from '@/lib/audio/tracks';
import { openEpisode } from '@/lib/navigation/openEpisode';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { Bleed, Rail, SectionHeader, Typo } from '@/components/ui';
import { LISTEN_TITLE } from '@/lib/home/settings';
import { Place, type HomeModule } from '@/lib/home/place';
import { useFollowedShows, useLocale, usePodcastLibrary } from '@/lib/store/core';

/*
 * Mediathek's audio blocks. The screen was one function; each section of it is a place
 * now, and the margin each one carried moved from the element to its `Place`. The
 * `reachable(...)` test each section made is `MODULE_FEATURES` now, applied by
 * `ScreenBlocks`.
 */

/**
 * The words the Mediathek's audio blocks add around the feeds, in ENGLISH; the German
 * ships in `packages/catalogue/src/de/home.ts` (ADR 0026 §6). Everything else on a card
 * belongs to the card, and each card carries its own.
 */
const COPY = defineMessages({
  liveSubtitle: {
    id: 'mediathek.liveSubtitle',
    defaultMessage: '24/7 from Bottrop, by young people for young people',
  },
  podcasts: {
    id: 'mediathek.podcasts',
    defaultMessage: 'Podcasts',
    description:
      'The heading over the podcast shows on the audio screen. `profile.row.shows` is the same word on the account screen, where it counts the followed shows.',
  },
  offlineEpisodes: {
    id: 'mediathek.offlineEpisodes',
    defaultMessage: 'No connection. You are seeing sample episodes.',
  },
  listenTitle: {
    id: 'home.listenTitle',
    defaultMessage: 'New to listen to',
    description: 'The heading over the rail of the newest podcast episodes, as cards.',
  },
  fromBackstage: { id: 'mediathek.fromBackstage', defaultMessage: 'From Backstage' },
});

/** A mark, not a sentence: the shelf keeps its name in every language. */
const BONUS_SHELF = 'Backstage · Club';

export const LiveRadioBannerModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section}>
      <LiveBanner subtitle={intl.formatMessage(COPY.liveSubtitle)} />
    </Place>
  );
};

export const PodcastRailModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const podcasts = usePodcastLibrary();
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader title={intl.formatMessage(COPY.podcasts)} className="mb-s" />
      {podcasts.status === 'offline' && (
        <Typo variant="body-s" color="on-canvas-muted" className="mb-2xs">
          {intl.formatMessage(COPY.offlineEpisodes)}
        </Typo>
      )}
      <Rail>
        {podcasts.series.map((series) => (
          <SeriesTile key={series.id} series={series} onPress={openSeries} />
        ))}
      </Rail>
    </Place>
  );
};

/** How many cards the listening rail holds. */
const LISTEN_COUNT = 6;

function playListed(series: PodcastSeries, episode: PodcastEpisode): void {
  void playEpisode(listedTrack(series, episode));
}

/**
 * The newest podcast episodes as compact cards. The app has no audio version of an
 * article, so this is the one thing it can offer to listen to; the heading is the
 * newsroom's to set, and says so plainly when it is not.
 */
export const ListenRailModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const locale = useLocale();
  const { series } = usePodcastLibrary();
  const listed = useMemo(() => newestEpisodes({ series }, LISTEN_COUNT), [series]);
  if (listed.length === 0) return null;
  const words = textOf(section.settings, LISTEN_TITLE);
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader
        title={words === null ? intl.formatMessage(COPY.listenTitle) : resolveText(words, locale)}
        className="mb-s"
      />
      <Rail>
        {listed.map(({ series: show, episode }) => (
          <ListenCard
            key={episode.id}
            episodeId={episode.id}
            title={episode.title}
            imageUrl={show.imageUrl}
            onPlay={() => playListed(show, episode)}
            onOpen={() => openEpisode(show.id, episode.id)}
            queueTrack={listedTrack(show, episode)}
          />
        ))}
      </Rail>
    </Place>
  );
};

/**
 * Every podcast as a block of its own under one heading. The heading sits in the section
 * frame when the document asks for one; the blocks are outside it, because each runs on
 * its own colour from window edge to window edge and touches the next.
 */
export const PodcastShowsModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const podcasts = usePodcastLibrary();
  const followed = useFollowedShows();
  const shows = useMemo(
    () => followedShowsFirst(followed, podcasts.series),
    [followed, podcasts.series],
  );
  return (
    <>
      <Place section={section} className="mt-l" frameable>
        <SectionHeader title={intl.formatMessage(COPY.podcasts)} className="mb-s" />
        {podcasts.status === 'offline' && (
          <Typo variant="body-s" color="on-canvas-muted" className="mb-2xs">
            {intl.formatMessage(COPY.offlineEpisodes)}
          </Typo>
        )}
      </Place>
      <Bleed>
        {shows.map((show) => (
          <PodcastShow
            key={show.id}
            series={show}
            colours={podcastColours(show.id)}
            onPlay={playListed}
            onOpen={openSeries}
            onOpenEpisode={(owner, episode) => openEpisode(owner.id, episode.id)}
          />
        ))}
      </Bleed>
    </>
  );
};

export const BonusAudioListModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader title={intl.formatMessage(COPY.fromBackstage)} />
      {/* No club label here: every row already carries the yellow Club badge, and a
        coral one above them said the same word twice in the wrong colour — coral
        is the journalism CTA, yellow is the club (see ui/Button.tsx). */}
      <View className="mt-2xs">
        {bonusMedia.map((bonus) => (
          <BonusRow key={bonus.id} bonus={bonus} />
        ))}
      </View>
    </Place>
  );
};

/**
 * The club's bonus audio, played in full. The 60-second preview this comment used to
 * describe was dropped on 2026-08-06 (ADR 0006), and the note that named the
 * distinction went with ADR 0018, since behind the door there is nobody on the other
 * side of it. The CLUB badge stays as a label.
 */
function BonusRow({ bonus }: { bonus: BonusMedia }) {
  const status = useEpisodeStatus(bonus.id);

  const track = {
    title: bonus.title,
    subtitle: BONUS_SHELF,
    url: bonus.source,
    episodeId: bonus.id,
  };

  return (
    <EpisodeRow
      episodeId={bonus.id}
      title={bonus.title}
      meta={bonus.durationLabel}
      club={bonus.club}
      onPress={() => {
        // If this episode is already loaded, the tap is play/pause, not a restart.
        if (status !== 'off') {
          togglePlay();
          return;
        }
        void playEpisode(track);
      }}
    />
  );
}

function openSeries(series: PodcastSeries) {
  router.push({ pathname: '/serie/[id]', params: { id: series.id } });
}
