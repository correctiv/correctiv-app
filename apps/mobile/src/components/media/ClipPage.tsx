import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, StyleSheet, View } from 'react-native';

import { VideoFrame } from '@/components/media/VideoFrame';
import { Typo } from '@/components/ui';
import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import type { Video } from '@correctiv/app-core/types/models';
import { useFloatingBarInset } from '@/lib/navigation/floatingBar';
import { useLocale } from '@/lib/store/core';
import { colors, linearGradient, sizes, spacingPx } from '@/lib/theme';

/**
 * What a clip page says, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/video.ts` (ADR 0026 §6). The three action labels are drawn
 * and read aloud; the rest is read aloud only.
 */
const COPY = defineMessages({
  fullscreen: {
    id: 'video.clipFullscreen',
    defaultMessage: 'Full screen',
    description:
      'The label under the round button that opens a clip on the video screen, and its accessible name.',
  },
  sound: {
    id: 'video.clipSound',
    defaultMessage: 'Sound',
    description:
      'The label under the round button that switches the sound of the clips on and off. Read aloud with the state of the switch, so it names the thing and not the action.',
  },
  share: {
    id: 'video.clipShare',
    defaultMessage: 'Share',
    description:
      'The label under the round button that hands a clip to the system share sheet, and its accessible name.',
  },
  hint: {
    id: 'video.clipHint',
    defaultMessage: 'Scroll for more clips',
    description:
      'The hint on the first clip of the feed, beside a downward arrow, that there are more clips below.',
  },
  article: {
    id: 'video.clipArticle',
    defaultMessage: 'Read the article',
    description:
      'The pill over a clip in the feed that opens the clip’s own page with the article it was cut from.',
  },
  play: {
    id: 'video.clipPlay',
    defaultMessage: 'Play clip: {title}',
    description:
      "The accessible name of the play mark over a clip that has not started, which appears instead of autoplay when the reader asked for less motion. {title} is the clip's title.",
  },
});

/** Autoplay, muted, no controls, looping: what a clip in a feed is. */
export function clipEmbedUri(id: string, muted: boolean): string {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: muted ? '1' : '0',
    controls: '0',
    playsinline: '1',
    loop: '1',
    playlist: id,
    rel: '0',
    enablejsapi: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

/** The shade under the text: clear at the top, three quarters black at the bottom. */
const SHADE = linearGradient('linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.75))');

/**
 * One clip, as tall as the screen shows: the picture fills it, a shade under the text, the
 * title and date at the bottom left and the three actions at the right.
 *
 * Everything on it is `always-*`, because it sits on a picture and the page behind a clip is
 * black in both appearances. The picture is a thumbnail until `playing`, which is what keeps
 * the feed to one running player however many pages it has; the player sits under the
 * thumbnail's place and never takes a touch, so a drag over it still scrolls the screen.
 */
export function ClipPage({
  video,
  height,
  playing,
  muted,
  first = false,
  showPlay = false,
  onPlay,
  onToggleMute,
  onFullscreen,
  onShare,
  onArticle,
}: {
  video: Video;
  height: number;
  /** Mounts the player. Everything else is the thumbnail. */
  playing: boolean;
  muted: boolean;
  /** The first page of the feed carries the hint that there are more. */
  first?: boolean;
  /** A play mark over the thumbnail, for a page that does not start by itself. */
  showPlay?: boolean;
  onPlay?: () => void;
  onToggleMute: () => void;
  onFullscreen: () => void;
  onShare: () => void;
  /** Opens the page with the article behind the clip; absent for a clip with none. */
  onArticle?: () => void;
}) {
  const intl = useIntl();
  const locale = useLocale();
  // The page runs under the floating tab bar on web, so what sits at its foot moves above it.
  const barInset = useFloatingBarInset();

  return (
    <View className="w-full overflow-hidden bg-always-dark" style={{ height }}>
      <Image
        source={video.thumbnailUrl ? { uri: video.thumbnailUrl } : undefined}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        accessible={false}
      />
      {playing ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <ClipPlayer id={video.id} muted={muted} />
        </View>
      ) : null}
      {showPlay && !playing ? (
        <View className="absolute inset-0 items-center justify-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.play, { title: video.title })}
            onPress={onPlay}
            className="items-center justify-center rounded-full bg-always-dark/70"
            style={{ minWidth: sizes.playOverlay, minHeight: sizes.playOverlay }}
          >
            <Ionicons name="play" size={22} color={colors['always-light']} />
          </Pressable>
        </View>
      ) : null}

      <View
        pointerEvents="none"
        className="absolute inset-x-0 bottom-0"
        style={[{ height: Math.min(sizes.clipShade, height) }, SHADE]}
      />

      <View
        pointerEvents="box-none"
        className="absolute inset-x-0 flex-row items-end gap-s px-sm"
        style={{ bottom: barInset + (first ? spacingPx.xl : spacingPx.m) }}
      >
        {/* The outer view takes all the room the actions leave and the text stops at its
            maximum width inside it; with the limit on the flexing view itself, a wide
            window left the actions next to the text, mid-picture. */}
        <View className="flex-1" pointerEvents="box-none" testID="clip-text-room">
          <View className="gap-2xs" style={{ maxWidth: sizes.clipText }}>
            <Typo variant="headline-m" color="always-light" numberOfLines={4}>
              {video.title}
            </Typo>
            <Typo variant="body-m" color="always-light" style={{ letterSpacing: 0.2 }}>
              {formatDateNumeric(video.publishedAt, locale)}
            </Typo>
            {onArticle ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={intl.formatMessage(COPY.article)}
                onPress={onArticle}
                className="mt-2xs flex-row items-center gap-3xs self-start rounded-full bg-always-dark/50 py-3xs pl-xs pr-2xs"
              >
                <Typo variant="caption" weight="semibold" color="always-light">
                  {intl.formatMessage(COPY.article)}
                </Typo>
                <Ionicons name="chevron-forward" size={12} color={colors['always-light']} />
              </Pressable>
            ) : null}
          </View>
        </View>
        <View className="items-center gap-sm">
          <Action
            icon="expand-outline"
            label={intl.formatMessage(COPY.fullscreen)}
            onPress={onFullscreen}
          />
          <Action
            icon={muted ? 'volume-mute' : 'volume-high'}
            label={intl.formatMessage(COPY.sound)}
            onPress={onToggleMute}
            checked={!muted}
          />
          <Action icon="share-outline" label={intl.formatMessage(COPY.share)} onPress={onShare} />
        </View>
      </View>

      {first ? (
        <View
          pointerEvents="none"
          className="absolute inset-x-0 flex-row justify-center"
          style={{ top: spacingPx.s }}
          importantForAccessibility="no-hide-descendants"
        >
          <View className="flex-row items-center gap-3xs rounded-full bg-always-dark/50 py-3xs pl-xs pr-2xs">
            <Typo variant="caption" weight="semibold" color="always-light">
              {intl.formatMessage(COPY.hint)}
            </Typo>
            <Ionicons name="arrow-down" size={12} color={colors['always-light']} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

/**
 * A round action with its label under it. `checked` makes it a switch that reports its
 * state, which the sound button is; the others are buttons.
 */
function Action({
  icon,
  label,
  onPress,
  checked,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  checked?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={checked === undefined ? 'button' : 'switch'}
      accessibilityLabel={label}
      accessibilityState={checked === undefined ? undefined : { checked }}
      onPress={onPress}
      className="items-center gap-3xs"
      style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
    >
      <View
        className="items-center justify-center rounded-full bg-always-dark/50"
        style={{ width: sizes.clipAction, height: sizes.clipAction }}
      >
        <Ionicons name={icon} size={24} color={colors['always-light']} />
      </View>
      <Typo variant="caption" weight="semibold" color="always-light">
        {label}
      </Typo>
    </Pressable>
  );
}

/**
 * The player, started with the sound as it is when the page mounts and switched from then
 * on by command: a changed address would reload the frame, and the clip would start over
 * each time the reader touched the sound button.
 */
function ClipPlayer({ id, muted }: { id: string; muted: boolean }) {
  const [uri] = useState(() => clipEmbedUri(id, muted));
  return <VideoFrame uri={uri} muted={muted} passive />;
}
