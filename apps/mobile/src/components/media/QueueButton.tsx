import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import type { AudioTrack } from '@correctiv/app-core/types/models';

import { addToQueue, removeFromQueue } from '@/lib/audio/player';
import { useIsQueued } from '@/lib/audio/useAudio';
import { sizes, useColors } from '@/lib/theme';

const COPY = defineMessages({
  queueAdd: {
    id: 'mediathek.listenQueueAdd',
    defaultMessage: 'Add {title} to the queue',
    description:
      "The accessible name of the queue button on an episode while it is not queued, read aloud and never seen. {title} is the episode's title.",
  },
  queueRemove: {
    id: 'mediathek.listenQueueRemove',
    defaultMessage: 'Remove {title} from the queue',
    description:
      "The accessible name of the queue button on an episode while it is queued, read aloud and never seen. {title} is the episode's title.",
  },
});

/** The drawn size of the round button; the touch box around it is `sizes.tapTarget`. */
const ROUND = 40;

/**
 * The button that lines an episode up in the listening queue and, once queued, shows a
 * check and takes it out again.
 *
 * `onCover` is the half of the white pill on a cover: it fills the half it is given, has
 * no fill of its own, and its glyph stays dark in both schemes because the pill under it
 * does not follow the scheme. Otherwise it is a round button in the scheme's strong
 * colour, drawn 40 wide inside a touch box of 44.
 */
export function QueueButton({
  episodeId,
  title,
  track,
  onCover = false,
}: {
  episodeId: string;
  title: string;
  /** The finished track to queue, with the same fields the play button starts. */
  track: Omit<AudioTrack, 'kind'>;
  onCover?: boolean;
}) {
  const intl = useIntl();
  const colors = useColors();
  const queued = useIsQueued(episodeId);
  const name = intl.formatMessage(queued ? COPY.queueRemove : COPY.queueAdd, { title });
  const onPress = () => (queued ? removeFromQueue(episodeId) : addToQueue(track));
  const icon = queued ? 'checkmark' : 'add';

  if (onCover) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityState={{ selected: queued }}
        className="flex-1 items-center justify-center active:opacity-70"
        style={{ minHeight: sizes.tapTarget }}
      >
        <Ionicons name={icon} size={22} color={colors['always-dark']} />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected: queued }}
      className="items-center justify-center active:opacity-70"
      style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
    >
      <View
        className="items-center justify-center rounded-full bg-on-surface"
        style={{ width: ROUND, height: ROUND }}
      >
        <Ionicons name={icon} size={24} color={colors.surface} />
      </View>
    </Pressable>
  );
}
