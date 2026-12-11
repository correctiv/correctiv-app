import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Thumbnail, Typo } from '@/components/ui';
import { QueueButton } from '@/components/media/QueueButton';
import type { AudioTrack } from '@correctiv/app-core/types/models';

import { togglePlay } from '@/lib/audio/player';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { sizes, useColors } from '@/lib/theme';

const COPY = defineMessages({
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
});

/** The text area's height, fixed so cards of one and two title lines stand level in a rail. */
const TEXT_HEIGHT = 58;

/** The white pill on the cover: two 40 px halves and a 1 px divider. */
const PILL_WIDTH = 81;
const PILL_HEIGHT = 40;
const PILL_INSET = 6;

/**
 * A compact listening card for a rail: the cover, a white pill on it at the bottom
 * right, and the title in two lines under it.
 *
 * The pill holds the play button and, behind a thin divider, the queue button. It sits
 * on a photograph, so it keeps its white and its dark glyphs in both schemes. Without
 * `queueTrack` the queue half is left out and the pill shrinks to the play half.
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

  return (
    <View className="overflow-hidden rounded-lg bg-surface" style={{ width: sizes.railListen }}>
      <View>
        <Thumbnail uri={imageUrl} aspectRatio={224 / 126} icon="mic-outline" />
        <View
          className="absolute flex-row items-center rounded-full bg-always-light"
          style={{
            right: PILL_INSET,
            bottom: PILL_INSET,
            height: PILL_HEIGHT,
            width: queueTrack ? PILL_WIDTH : PILL_HEIGHT,
          }}
        >
          <Pressable
            // An episode already loaded is play/pause, not a restart.
            onPress={status === 'off' ? onPlay : togglePlay}
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(playing ? COPY.pause : COPY.play, { title })}
            className="flex-1 items-center justify-center active:opacity-70"
            style={{ minHeight: sizes.tapTarget }}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={22} color={colors['always-dark']} />
          </Pressable>
          {queueTrack && (
            <>
              <View className="bg-stroke" style={{ width: 1, height: 20 }} />
              <QueueButton episodeId={episodeId} title={title} track={queueTrack} onCover />
            </>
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
