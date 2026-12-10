import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Thumbnail, Typo } from '@/components/ui';
import { useGlass } from '@/components/ui/glass';
import type { AudioTrack } from '@correctiv/app-core/types/models';

import { addToQueue, removeFromQueue, togglePlay } from '@/lib/audio/player';
import { useEpisodeStatus, useIsQueued } from '@/lib/audio/useAudio';
import { sizes, useColors } from '@/lib/theme';

const COPY = defineMessages({
  playLabel: {
    id: 'player.play',
    defaultMessage: 'Play',
    description:
      "The label of the control that starts playback, shown on the player's own button and on an episode's button in a podcast block. Same words as `player.pause` but the opposite action.",
  },
  pauseLabel: {
    id: 'player.pause',
    defaultMessage: 'Pause',
    description:
      "The label of the control that pauses playback, shown on the player's own button and on an episode's button in a podcast block. Same words as `player.play` but the opposite action.",
  },
  play: {
    id: 'mediathek.listenPlay',
    defaultMessage: 'Play {title}',
    description:
      "The accessible name of the play button on a listening card, read aloud and never seen. {title} is the episode's title. The words are the same as `mediathek.playEpisode`, which names a whole row instead of a button.",
  },
  pause: {
    id: 'mediathek.listenPause',
    defaultMessage: 'Pause {title}',
    description:
      "The accessible name of the play button on a listening card while that episode is playing, read aloud and never seen. {title} is the episode's title. The words are the same as `mediathek.pauseEpisode`, which names a whole row instead of a button.",
  },
  queueAdd: {
    id: 'mediathek.listenQueueAdd',
    defaultMessage: 'Add {title} to the queue',
    description:
      "The accessible name of the queue button on a listening card while the episode is not queued, read aloud and never seen. {title} is the episode's title.",
  },
  queueRemove: {
    id: 'mediathek.listenQueueRemove',
    defaultMessage: 'Remove {title} from the queue',
    description:
      "The accessible name of the queue button on a listening card while the episode is queued, read aloud and never seen. {title} is the episode's title.",
  },
});

/** The text area's height, fixed so cards of one and two title lines stand level in a rail. */
const TEXT_HEIGHT = 58;

/** The glass pill's size on the cover. */
const PILL_WIDTH = 106;
const PILL_HEIGHT = 40;

/** The round queue button beside it. */
const QUEUE_SIZE = 40;

/**
 * A compact listening card for a rail: the cover, a glass play pill on it at the bottom
 * left with the word beside the glyph, and the title in two lines under it.
 *
 * The pill is the glass of the app's floating controls, so it follows the scheme. The
 * cover's bottom-left corner is a row that a second 40 px glass button can join to the
 * right of the pill: it lines the episode up in the listening queue and, once queued, shows
 * a check and takes it out again. Without `queueTrack` the button is left out.
 */
export function ListenCard({
  episodeId,
  title,
  imageUrl,
  onPlay,
  queueTrack,
}: {
  episodeId: string;
  title: string;
  imageUrl?: string | null;
  onPlay: () => void;
  /** The finished track to queue, with the same fields `onPlay` starts. */
  queueTrack?: Omit<AudioTrack, 'kind'>;
}) {
  const intl = useIntl();
  const status = useEpisodeStatus(episodeId);
  const playing = status === 'playing';
  const colors = useColors();
  const glass = useGlass();
  const queued = useIsQueued(episodeId);

  return (
    <View className="overflow-hidden rounded-lg bg-surface" style={{ width: sizes.railListen }}>
      <View>
        <Thumbnail uri={imageUrl} aspectRatio={224 / 126} icon="mic-outline" />
        <View className="absolute flex-row items-center" style={{ left: 8, bottom: 8, gap: 8 }}>
          <Pressable
            // An episode already loaded is play/pause, not a restart.
            onPress={status === 'off' ? onPlay : togglePlay}
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(playing ? COPY.pause : COPY.play, { title })}
            className="flex-row items-center justify-center rounded-full border active:opacity-70"
            style={[{ width: PILL_WIDTH, height: PILL_HEIGHT, gap: 6 }, glass]}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors['on-canvas']} />
            <Typo variant="body-s" weight="bold">
              {intl.formatMessage(playing ? COPY.pauseLabel : COPY.playLabel)}
            </Typo>
          </Pressable>
          {queueTrack && (
            <Pressable
              onPress={() => (queued ? removeFromQueue(episodeId) : addToQueue(queueTrack))}
              accessibilityRole="button"
              accessibilityLabel={intl.formatMessage(queued ? COPY.queueRemove : COPY.queueAdd, {
                title,
              })}
              accessibilityState={{ selected: queued }}
              className="items-center justify-center rounded-full border active:opacity-70"
              style={[{ width: QUEUE_SIZE, height: QUEUE_SIZE }, glass]}
            >
              <Ionicons
                name={queued ? 'checkmark' : 'add'}
                size={22}
                color={queued ? colors.accent : colors['on-canvas']}
              />
            </Pressable>
          )}
        </View>
      </View>
      <View style={{ height: TEXT_HEIGHT, paddingTop: 8, paddingHorizontal: 10 }}>
        <Typo variant="body-s" weight="bold" leading="snug" numberOfLines={2}>
          {title}
        </Typo>
      </View>
    </View>
  );
}
