import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { View } from 'react-native';

import { Teaser } from '@/components/teaser/Teaser';
import { Typo } from '@/components/ui';
import { formatDateShort, formatTimeHm } from '@correctiv/app-core/lib/format';
import type { Video } from '@correctiv/app-core/types/models';
import { useLocale } from '@/lib/store/core';
import { colors, sizes } from '@/lib/theme';

/**
 * The card's spoken name, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/video.ts` (ADR 0026 §6). The title is interpolated, so
 * this is one message and not a word glued to a headline.
 */
const COPY = defineMessages({
  label: {
    id: 'video.cardLabel',
    defaultMessage: 'Video: {title}',
    description:
      "The accessible name of a video card, read aloud and never seen. {title} is the video's title.",
  },
});

/**
 * Video tile in a media rail: a video as a rail teaser, 16:9, with a play mark and
 * the duration on the preview. The duration only ever comes from PeerTube — the
 * YouTube Atom feed does not carry it, so it is optional rather than a bogus "0 Min.".
 *
 * Everything inside the preview is `always-*`: it sits on a photograph, which no
 * appearance setting lightens.
 */
export function MediaCard({
  video,
  onPress,
  clip = false,
  tile = false,
}: {
  video: Video;
  onPress: (video: Video) => void;
  /**
   * Drawn as a portrait clip: the `clip` teaser, wider, in the video's own shape and
   * without the play mark, which the design leaves off a rail of clips.
   */
  clip?: boolean;
  /**
   * Drawn as a tile on a card of its own, with the source on the picture beside the
   * duration, as the design's rail of new videos is.
   */
  tile?: boolean;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const duration = video.durationSec ? formatTimeHm(video.durationSec) : null;

  return (
    <Teaser
      layout={clip ? 'clip' : tile ? 'tile' : 'rail'}
      title={video.title}
      date={formatDateShort(video.publishedAt, locale)}
      imageUrl={video.thumbnailUrl}
      imageIcon="videocam-outline"
      imageAspectRatio={clip ? video.aspectRatio : undefined}
      width={clip ? sizes.railClip : tile ? sizes.railVideoTile : sizes.railCardMedia}
      // Prefixed, and not the bare title. For a screen reader it says what the card
      // is before it says what it is about, which a rail of images otherwise leaves
      // to guesswork. For the screenshot tour it is the only stable handle on a video
      // card: the tour used to tap one by name, and the name scrolled out of the rail
      // the next time FunFacts published, which is a MISS and a shot of the wrong
      // screen.
      accessibilityLabel={intl.formatMessage(COPY.label, { title: video.title })}
      imageOverlay={
        <>
          {tile ? (
            <View className="absolute bottom-2xs left-2xs flex-row items-center gap-3xs rounded-sm bg-always-dark px-3xs">
              {duration ? (
                <Typo variant="caption" weight="semibold" color="always-light">
                  {`${duration} ·`}
                </Typo>
              ) : null}
              {video.source === 'youtube' ? (
                <>
                  <Ionicons name="logo-youtube" size={12} color={colors['always-light']} />
                  <Typo variant="caption" weight="semibold" color="always-light">
                    YouTube
                  </Typo>
                </>
              ) : null}
            </View>
          ) : null}
          {clip || tile ? null : (
            <View
              className="items-center justify-center rounded-full bg-always-dark/70"
              style={{ width: sizes.playOverlay, height: sizes.playOverlay }}
            >
              <Ionicons name="play" size={22} color={colors['always-light']} />
            </View>
          )}
          {duration && !tile ? (
            <View className="absolute bottom-2xs right-2xs rounded-sm bg-always-dark/80 px-3xs">
              <Typo variant="body-s" color="always-light" style={{ fontSize: 11 }}>
                {duration}
              </Typo>
            </View>
          ) : null}
        </>
      }
      onPress={() => onPress(video)}
    />
  );
}
