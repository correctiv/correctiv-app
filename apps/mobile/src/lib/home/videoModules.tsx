import { router } from 'expo-router';
import { defineMessages, useIntl } from 'react-intl';

import type { HomeSection } from '@correctiv/app-core/lib/home-layout';
import { youtubePage } from '@correctiv/app-core/data/feeds.config';
import type { YoutubeKey } from '@correctiv/app-core/stores/media';
import type { Video } from '@correctiv/app-core/types/models';

import { MediaCard } from '@/components/media/MediaCard';
import { Rail, SectionHeader, Typo, type SectionHeaderProps } from '@/components/ui';
import { Place, type HomeModule } from '@/lib/home/place';
import { ClipFeed } from '@/lib/home/ClipFeed';
import { openClipArticle } from '@/lib/navigation/openClip';
import { useScreenLink } from '@/lib/navigation/screenLink';
import { SCREEN_ROLES } from '@/lib/navigation/screenRoles';
import { openExternal } from '@/lib/openExternal';
import { shareArticle } from '@/lib/shareArticle';
import { COPY as HOME_COPY } from '@/lib/home/modules';
import { useCoreActions, useVideoChannel } from '@/lib/store/core';

/*
 * Mediathek's video blocks, the other half of the move recorded at the top of
 * `audioModules.tsx`: each section of the one screen function is a place now, and the
 * margin each one carried moved from the element to its `Place`.
 */

/**
 * The words the Mediathek's video blocks add around the feeds, in ENGLISH; the German
 * ships in `packages/catalogue/src/de/home.ts` (ADR 0026 §6). Everything else on a card
 * belongs to the card, and each card carries its own.
 */
const COPY = defineMessages({
  clips: {
    id: 'home.clips',
    defaultMessage: 'Clips',
    description: "The heading over the rail of CORRECTIV's short portrait videos.",
  },
  newOnYoutube: {
    id: 'home.newOnYoutube',
    defaultMessage: 'New on',
    description:
      "The heading over the rail of CORRECTIV's newest long videos. The YouTube logo and the name YouTube follow it, so the whole heading reads 'New on YouTube'.",
  },
  openOnYoutube: {
    id: 'home.openOnYoutube',
    defaultMessage: 'Opens the playlist on YouTube',
    description:
      'What tapping the heading "New on YouTube" does: it leaves the app for the YouTube page of the playlist the rail shows.',
  },
  videosUnavailable: {
    id: 'mediathek.videosUnavailable',
    defaultMessage: 'Videos cannot be reached at the moment.',
  },
});

/**
 * More marks, for the Mediathek screen: the two video channels. A catalogue entry mapping
 * FunFacts to FunFacts is a line for a translator to wonder about.
 *
 * `CHANNEL_GESPRAECH` is the one string `__tests__/localisation-seam.test.ts` excuses by
 * name: a name gets no id, and it carries an umlaut.
 */
const CHANNEL_GESPRAECH = 'CORRECTIV im Gespräch';
const CHANNEL_FUNFACTS = 'FunFacts';

/** The platform's mark and name, which no locale translates. */
const YOUTUBE_BRAND = { icon: 'logo-youtube', name: 'YouTube' } as const;

function VideoRail({
  section,
  title,
  channel,
  clip = false,
  tile = false,
  brand,
  onTitle,
  titleHint,
}: {
  section: HomeSection;
  title: string;
  /** A platform's logo and name after the title. */
  brand?: SectionHeaderProps['brand'];
  channel: YoutubeKey;
  clip?: boolean;
  tile?: boolean;
  /** Where the heading leads, when it leads anywhere. */
  onTitle?: () => void;
  /**
   * What following the heading does, when it leaves the app. Given, the arrow points
   * out; without it the heading leads to another screen and says "See everything".
   */
  titleHint?: string;
}) {
  const intl = useIntl();
  const { videos, status } = useVideoChannel(channel);
  const actions = useCoreActions();

  const openVideo = (video: Video) => {
    // The core store owns the HLS resolution; the route reads it.
    void actions.video.play(video);
    router.push('/video');
  };

  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader
        title={title}
        brand={brand}
        external={titleHint !== undefined}
        className="mb-s"
        actionLabel={
          onTitle ? (titleHint ?? intl.formatMessage(HOME_COPY.viewEverything)) : undefined
        }
        onAction={onTitle}
      />
      {status === 'error' && videos.length === 0 ? (
        <Typo variant="body-s" color="on-canvas-muted">
          {intl.formatMessage(COPY.videosUnavailable)}
        </Typo>
      ) : (
        <Rail gap={tile ? 'xs' : undefined}>
          {videos.slice(0, 6).map((video) => (
            <MediaCard key={video.id} video={video} onPress={openVideo} clip={clip} tile={tile} />
          ))}
        </Rail>
      )}
    </Place>
  );
}

export const GespraechRailModule: HomeModule = ({ section }) => (
  <VideoRail section={section} title={CHANNEL_GESPRAECH} channel="gespraech" />
);

export const FunfactsRailModule: HomeModule = ({ section }) => (
  <VideoRail section={section} title={CHANNEL_FUNFACTS} channel="funfacts" />
);

/**
 * CORRECTIV's Shorts, upright, in a rail of their own. The heading leads to the
 * media screen, as the one over the Mediathek row does, and to nothing when the
 * reader is on it or the layout has none.
 */
export const ClipRailModule: HomeModule = ({ section, screen }) => {
  const intl = useIntl();
  const media = useScreenLink('media');
  const link = screen === SCREEN_ROLES.media ? null : media;
  return (
    <VideoRail
      section={section}
      title={intl.formatMessage(COPY.clips)}
      channel="clips"
      clip
      onTitle={link === null ? undefined : () => router.push(link as never)}
    />
  );
};

/**
 * The newest long videos, the interviews, as tiles. The heading leads to the media
 * screen, as the Clips one does, and to nothing on it or where the layout has none.
 */
export const YoutubeRailModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <VideoRail
      section={section}
      title={intl.formatMessage(COPY.newOnYoutube)}
      brand={YOUTUBE_BRAND}
      channel="gespraech"
      tile
      onTitle={() => openExternal(youtubePage('gespraech'))}
      titleHint={intl.formatMessage(COPY.openOnYoutube)}
    />
  );
};

/**
 * The clips as a full-screen feed, one page after another under the rest of the screen.
 * The player, the sound and the page height are `ClipFeed`'s; this is the channel and what
 * a page's two buttons lead to: the video screen, and the system share sheet.
 */
export const ClipFeedModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const { videos, status } = useVideoChannel('clips');
  const actions = useCoreActions();

  const openVideo = (video: Video) => {
    void actions.video.play(video);
    router.push('/video');
  };

  return (
    <Place section={section} className="mt-l">
      {videos.length > 0 ? (
        <ClipFeed
          videos={videos.slice(0, 10)}
          onFullscreen={openVideo}
          onShare={(video) => shareArticle(video.url, video.title)}
          onArticle={(video) => openClipArticle(video.id)}
        />
      ) : status === 'error' ? (
        <Typo variant="body-s" color="on-canvas-muted">
          {intl.formatMessage(COPY.videosUnavailable)}
        </Typo>
      ) : null}
    </Place>
  );
};
