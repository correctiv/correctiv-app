import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { SkipButton } from '@/components/player/SkipButton';
import { Thumbnail, Typo } from '@/components/ui';
import { useGlass } from '@/components/ui/glass';
import { AUDIO_ERROR_LABELS } from '@correctiv/app-core/stores/audio';
import { formatTimeLeft } from '@correctiv/app-core/lib/format';
import { skipBy, stop, togglePlay } from '@/lib/audio/player';
import { useAudio } from '@/lib/audio/useAudio';
import { sizes, spacingPx, useColors } from '@/lib/theme';

/**
 * The card's words, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/player.ts` (ADR 0026 §6).
 *
 * `pause`, `play` and `skipForward` are the same ids `app/player.tsx` declares, because the
 * mini player and the full player are one player and a button is spoken with one word. See
 * that file for why the declaration is repeated rather than imported.
 *
 * What went wrong is NOT declared here: the audio store carries a code and the core owns the
 * sentence for each one (`AUDIO_ERROR_LABELS`). `error` below is the fallback for the state
 * that should not occur, `status: 'error'` with no code.
 */
const COPY = defineMessages({
  loading: {
    id: 'player.loading',
    defaultMessage: 'Loading …',
    description:
      "The mini player's state line while a track is loading. video.loading is the same word on the video screen.",
  },
  error: { id: 'player.error', defaultMessage: 'Error' },
  live: { id: 'player.live', defaultMessage: '● LIVE' },
  remaining: {
    id: 'player.remaining',
    defaultMessage: '{time} left',
    description:
      "The line under the title in the mini player: how much of the track is left. {time} is minutes and seconds as m:ss, for example 7:10, so the line reads like '7:10 left'.",
  },
  pause: {
    id: 'player.pause',
    defaultMessage: 'Pause',
    description:
      "The label of the control that pauses playback, shown on the player's own button and on an episode's button in a podcast block. Same words as `player.play` but the opposite action.",
  },
  play: {
    id: 'player.play',
    defaultMessage: 'Play',
    description:
      "The label of the control that starts playback, shown on the player's own button and on an episode's button in a podcast block. Same words as `player.pause` but the opposite action.",
  },
  skipForward: {
    id: 'player.skipForward',
    defaultMessage: 'Forward 15 seconds',
    description: 'The accessible name of the player button that jumps 15 seconds forward.',
  },
  open: { id: 'player.open', defaultMessage: 'Open the player' },
  stop: { id: 'player.stop', defaultMessage: 'Stop playback' },
});

const SKIP_SECONDS = 15;

/** The card's own height, a floor so that a larger text size can still grow it. */
export const MINI_PLAYER_HEIGHT = 52;

/** The cover's edge. */
const COVER = 36;

/**
 * What the card needs of the screen: its height, so a shell that draws it over the page can
 * keep the last row clear of it.
 */
export const MINI_PLAYER_SPACE = MINI_PLAYER_HEIGHT + spacingPx.xs;

/**
 * The floating card above the tab bar, for as long as audio is loaded: cover, title, what is
 * left, pause and 15 seconds on. The same glass as the tab bar, a pill. Tapping the card opens
 * the full player.
 *
 * There is no stop button. Pause is the control the card draws; a screen reader still gets
 * "Stop playback" as a custom action on the card, which is what ends the session now.
 *
 * `compact` is for the tablet rail, which is 88 wide: a pill standing upright with the cover over the pause button.
 *
 * Subscribes to the whole audio state because it shows the position: two renders a second,
 * but only for this one card.
 */
export function MiniPlayer({ compact = false }: { compact?: boolean }) {
  const intl = useIntl();
  const colors = useColors();
  const glass = useGlass();
  const { track, status, positionSec, durationSec, error } = useAudio();
  if (!track) return null;

  const live = track.kind === 'radio';
  const playing = status === 'playing';

  const meta = () => {
    if (status === 'loading') return intl.formatMessage(COPY.loading);
    if (status === 'error')
      return intl.formatMessage(error ? AUDIO_ERROR_LABELS[error] : COPY.error);
    if (live) return track.subtitle ?? intl.formatMessage(COPY.live);
    if (durationSec <= 0) return track.subtitle ?? '';
    const left = intl.formatMessage(COPY.remaining, {
      time: formatTimeLeft(positionSec, durationSec),
    });
    return track.subtitle ? `${track.subtitle} · ${left}` : left;
  };

  return (
    <View
      className={
        compact ? 'items-center rounded-full border' : 'flex-row items-center rounded-full border'
      }
      style={[
        {
          minHeight: MINI_PLAYER_HEIGHT,
          paddingLeft: spacingPx.xs,
          paddingRight: compact ? spacingPx.xs : spacingPx['2xs'],
          paddingVertical: compact ? spacingPx.xs : 0,
        },
        glass,
      ]}
      accessibilityActions={[{ name: 'stop', label: intl.formatMessage(COPY.stop) }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'stop') void stop();
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={intl.formatMessage(COPY.open)}
        onPress={() => router.push('/player')}
        className={compact ? 'active:opacity-70' : 'flex-1 flex-row items-center active:opacity-70'}
        style={{ gap: spacingPx.s }}
      >
        <View className="overflow-hidden rounded-md" style={{ width: COVER, height: COVER }}>
          <Thumbnail
            uri={track.artworkUrl}
            aspectRatio={1}
            icon={live ? 'radio-outline' : 'mic-outline'}
          />
        </View>
        {compact ? null : (
          <View className="flex-1">
            <Typo variant="body-s" weight="bold" leading="snug" numberOfLines={1}>
              {track.title}
            </Typo>
            <Typo
              variant="body-s"
              color={status === 'error' || live ? 'accent' : 'on-canvas-muted'}
              numberOfLines={1}
            >
              {meta()}
            </Typo>
          </View>
        )}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={intl.formatMessage(playing ? COPY.pause : COPY.play)}
        onPress={togglePlay}
        className="items-center justify-center active:opacity-70"
        style={{ minWidth: sizes.iconButton, minHeight: sizes.iconButton }}
      >
        {status === 'loading' ? (
          <ActivityIndicator color={colors['on-canvas']} />
        ) : (
          <Ionicons name={playing ? 'pause' : 'play'} size={26} color={colors['on-canvas']} />
        )}
      </Pressable>

      {live || compact ? null : (
        <SkipButton
          direction="forward"
          seconds={SKIP_SECONDS}
          label={intl.formatMessage(COPY.skipForward)}
          onPress={() => void skipBy(SKIP_SECONDS)}
          color={colors['on-canvas']}
          size={30}
          box={sizes.iconButton}
        />
      )}
    </View>
  );
}
