import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { PlayerCover } from '@/components/player/PlayerCover';
import { ProgressBar } from '@/components/player/ProgressBar';
import { SkipButton } from '@/components/player/SkipButton';
import { SpeedMenu } from '@/components/player/SpeedMenu';
import { UpNext } from '@/components/player/UpNext';
import { ContentColumn, SafeAreaView, SplitRow, Typo } from '@/components/ui';
import { AUDIO_ERROR_LABELS } from '@correctiv/app-core/stores/audio';
import { formatTimeHm, formatTimeRemaining } from '@correctiv/app-core/lib/format';
import { seekTo, setSpeed, skipBy, togglePlay } from '@/lib/audio/player';
import { shareArticle } from '@/lib/shareArticle';
import { useAudio } from '@/lib/audio/useAudio';
import { goBack } from '@/lib/navigation/goBack';
import { useDocumentTitle } from '@/lib/navigation/documentTitle';
import { sizes, useColors } from '@/lib/theme';

const SKIP_SECONDS = 15;

/** White at the strength the player's round buttons use over artwork. */
const WHITE_FILL = 'rgba(255,255,255,0.14)';

/**
 * Everything the full player says, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/player.ts` (ADR 0026 §6).
 *
 * `pause` and `play` are declared here AND in `components/player/MiniPlayer.tsx`
 * under the same ids, and `liveSubtitle` AND in `lib/audio/tracks.ts`, which is
 * where the stream's track takes it from: the surfaces are one player, so the
 * button and the live line are spoken with one word. Declared twice rather than
 * imported so each file reads on its own, and it cannot drift — `npm run
 * i18n:extract` runs with `--throws` and fails on one id carrying two different
 * defaults.
 */
const COPY = defineMessages({
  screenTitle: { id: 'player.documentTitle', defaultMessage: 'Player' },
  close: { id: 'player.close', defaultMessage: 'Close the player' },
  nothingPlaying: { id: 'player.nothingPlaying', defaultMessage: 'Nothing is playing.' },
  liveSubtitle: { id: 'player.liveSubtitle', defaultMessage: '● LIVE · 24/7 from Bottrop' },
  liveNote: {
    id: 'player.liveNote',
    defaultMessage: 'Live stream. Salon5 is on air around the clock.',
  },
  skipBack: {
    id: 'player.skipBack',
    defaultMessage: 'Back 15 seconds',
    description: 'The accessible name of the player button that jumps 15 seconds back.',
  },
  skipForward: {
    id: 'player.skipForward',
    defaultMessage: 'Forward 15 seconds',
    description: 'The accessible name of the player button that jumps 15 seconds forward.',
  },
  changeSpeed: { id: 'player.changeSpeed', defaultMessage: 'Change the speed' },
  share: { id: 'player.share', defaultMessage: 'Share this episode' },
  openQueue: { id: 'player.openQueue', defaultMessage: 'Show the queue' },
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
});

/**
 * The full player, as a modal. It shows the same singleton as the mini bar — there
 * is no second state and no second instance; the modal is only a larger view of it.
 *
 * With artwork the screen is the cover blurred behind a dark scrim, and everything on it
 * is white in both appearances: the picture decides the colours, not the setting. Without
 * artwork it is the plain canvas and the scheme's own tokens.
 */
export default function PlayerScreen() {
  const intl = useIntl();
  // A modal over whatever it was opened from, and therefore a route with a tab of
  // its own on the web target. It has no `ScreenHeader` to name it (ADR 0030).
  useDocumentTitle(intl.formatMessage(COPY.screenTitle));
  const colors = useColors();
  const { track, status, positionSec, durationSec, speed, error } = useAudio();
  const live = track?.kind === 'radio';
  const playing = status === 'playing';
  const artwork = track?.artworkUrl;
  const [artFailed, setArtFailed] = useState<string | null>(null);
  const onArt = artwork != null && artFailed !== artwork;
  const [queueOpen, setQueueOpen] = useState(false);
  const [speedOpen, setSpeedOpen] = useState(false);
  const shareUrl = track?.shareUrl;

  const ink = onArt ? colors['always-light'] : colors['on-canvas'];
  const chip = onArt ? WHITE_FILL : colors.surface;

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      {onArt && (
        <View
          className="bg-always-dark"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Image
            source={{ uri: artwork }}
            style={{ position: 'absolute', top: -60, right: -60, bottom: -60, left: -60 }}
            contentFit="cover"
            blurRadius={90}
            alt=""
            accessible={false}
            onError={() => setArtFailed(artwork)}
          />
          {/* Dark enough that white text keeps AA contrast on a bright cover. */}
          <View
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: 'rgba(0,0,0,0.55)',
            }}
          />
        </View>
      )}

      <SplitRow className="px-sm py-2xs">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage(COPY.close)}
          onPress={goBack}
          className="items-center justify-center active:opacity-70"
          style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
        >
          <View
            className="items-center justify-center rounded-full"
            style={{ width: 36, height: 36, backgroundColor: chip }}
          >
            <Ionicons name="chevron-down" size={22} color={ink} />
          </View>
        </Pressable>
        {shareUrl != null && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.share)}
            onPress={() => shareArticle(shareUrl, track?.title)}
            className="items-center justify-center active:opacity-70"
            style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
          >
            <View
              className="items-center justify-center rounded-full"
              style={{ width: 36, height: 36, backgroundColor: chip }}
            >
              <Ionicons name="share-outline" size={20} color={ink} />
            </View>
          </Pressable>
        )}
      </SplitRow>

      {!track ? (
        <>
          <View className="flex-1 items-center justify-center px-sm">
            <Typo variant="body-m" color="on-canvas-muted">
              {intl.formatMessage(COPY.nothingPlaying)}
            </Typo>
          </View>
        </>
      ) : (
        <ScrollView contentContainerClassName="px-sm pb-m" showsVerticalScrollIndicator={false}>
          <ContentColumn className="px-xs">
            <PlayerCover uri={onArt ? artwork : undefined} playing={playing || live} live={live} />
            <Typo
              variant="headline-m"
              color={onArt ? 'always-light' : 'on-canvas'}
              className="mt-m"
            >
              {track.title}
            </Typo>
            <Typo
              variant="body-s"
              color={live ? 'accent' : onArt ? 'always-light' : 'on-canvas-muted'}
              className="mt-3xs"
              style={onArt && !live ? { opacity: 0.72 } : undefined}
            >
              {live ? intl.formatMessage(COPY.liveSubtitle) : (track.subtitle ?? '')}
            </Typo>
            {status === 'error' && error && (
              <Typo variant="body-s" color="accent" className="mt-s">
                {intl.formatMessage(AUDIO_ERROR_LABELS[error])}
              </Typo>
            )}

            {live ? (
              <Typo
                variant="body-s"
                color={onArt ? 'always-light' : 'on-canvas-muted'}
                className="mt-m"
                style={onArt ? { opacity: 0.72 } : undefined}
              >
                {intl.formatMessage(COPY.liveNote)}
              </Typo>
            ) : (
              <View className="mt-m">
                <ProgressBar
                  positionSec={positionSec}
                  durationSec={durationSec}
                  onSeek={(seconds) => void seekTo(seconds)}
                  onArt={onArt}
                />
                <SplitRow>
                  <Typo
                    variant="caption"
                    weight="semibold"
                    color={onArt ? 'always-light' : 'on-canvas-muted'}
                    style={onArt ? { opacity: 0.72 } : undefined}
                  >
                    {formatTimeHm(positionSec)}
                  </Typo>
                  <Typo
                    variant="caption"
                    weight="semibold"
                    color={onArt ? 'always-light' : 'on-canvas-muted'}
                    style={onArt ? { opacity: 0.72 } : undefined}
                  >
                    {formatTimeRemaining(positionSec, durationSec)}
                  </Typo>
                </SplitRow>
              </View>
            )}

            <View className="mt-s flex-row items-center justify-center" style={{ gap: 32 }}>
              {!live && (
                <SkipButton
                  direction="back"
                  seconds={SKIP_SECONDS}
                  label={intl.formatMessage(COPY.skipBack)}
                  onPress={() => void skipBy(-SKIP_SECONDS)}
                  color={ink}
                />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={intl.formatMessage(playing ? COPY.pause : COPY.play)}
                onPress={togglePlay}
                className={`items-center justify-center rounded-full active:opacity-80 ${onArt ? 'bg-always-light' : 'bg-accent'}`}
                style={{ minWidth: sizes.playButtonLarge, minHeight: sizes.playButtonLarge }}
              >
                {status === 'loading' ? (
                  <ActivityIndicator
                    color={onArt ? colors['always-dark'] : colors['always-light']}
                  />
                ) : (
                  <Ionicons
                    name={playing ? 'pause' : 'play'}
                    size={36}
                    color={onArt ? colors['always-dark'] : colors['always-light']}
                  />
                )}
              </Pressable>
              {!live && (
                <SkipButton
                  direction="forward"
                  seconds={SKIP_SECONDS}
                  label={intl.formatMessage(COPY.skipForward)}
                  onPress={() => void skipBy(SKIP_SECONDS)}
                  color={ink}
                />
              )}
            </View>

            {/* The live stream has no speed, but it can still have a queue. */}
            <SplitRow className="mt-s">
              {live ? (
                <View />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={intl.formatMessage(COPY.changeSpeed)}
                  accessibilityState={{ expanded: speedOpen }}
                  onPress={() => setSpeedOpen(true)}
                  className="items-center justify-center rounded-full active:opacity-70"
                  style={{
                    minWidth: sizes.tapTarget,
                    minHeight: sizes.tapTarget,
                    paddingHorizontal: 12,
                    backgroundColor: chip,
                  }}
                >
                  <Typo variant="body-m" weight="bold" style={{ color: ink }}>
                    {intl.formatNumber(speed)}×
                  </Typo>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={intl.formatMessage(COPY.openQueue)}
                accessibilityState={{ expanded: queueOpen }}
                onPress={() => setQueueOpen(true)}
                className="items-center justify-center active:opacity-70"
                style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
              >
                <Ionicons name="list" size={24} color={ink} />
              </Pressable>
            </SplitRow>
          </ContentColumn>
        </ScrollView>
      )}
      <SpeedMenu
        visible={speedOpen}
        speed={speed}
        onSelect={setSpeed}
        onClose={() => setSpeedOpen(false)}
      />
      <UpNext visible={queueOpen} onClose={() => setQueueOpen(false)} />
    </SafeAreaView>
  );
}
