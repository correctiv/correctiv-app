import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Thumbnail, Typo } from '@/components/ui';
import { togglePlay } from '@/lib/audio/player';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { colors, sizes } from '@/lib/theme';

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

/**
 * A compact listening card for a rail: the cover, a white play pill on it at the
 * bottom left, and the title in two lines under it.
 *
 * The pill sits on a photograph, so it is `always-light` with `always-dark` marks: no
 * appearance setting changes what is under it. The card itself follows the scheme.
 * The design's pill carries a second button, for a queue; the app has no queue, so the
 * pill holds the play button alone.
 */
export function ListenCard({
  episodeId,
  title,
  imageUrl,
  onPlay,
}: {
  episodeId: string;
  title: string;
  imageUrl?: string | null;
  onPlay: () => void;
}) {
  const intl = useIntl();
  const status = useEpisodeStatus(episodeId);
  const playing = status === 'playing';

  return (
    <View className="overflow-hidden rounded-lg bg-surface" style={{ width: sizes.railListen }}>
      <View>
        <Thumbnail uri={imageUrl} aspectRatio={224 / 126} icon="mic-outline" />
        <View className="absolute rounded-full bg-always-light" style={{ left: 8, bottom: 8 }}>
          <Pressable
            // An episode already loaded is play/pause, not a restart.
            onPress={status === 'off' ? onPlay : togglePlay}
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(playing ? COPY.pause : COPY.play, { title })}
            className="items-center justify-center active:opacity-70"
            style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={22} color={colors['always-dark']} />
          </Pressable>
        </View>
      </View>
      <View style={{ height: TEXT_HEIGHT, paddingTop: 8, paddingHorizontal: 10 }}>
        <Typo variant="body-s" weight="bold" numberOfLines={2}>
          {title}
        </Typo>
      </View>
    </View>
  );
}
