import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, ScrollView, View } from 'react-native';

import { Hairline, SplitRow, Typo } from '@/components/ui';
import { clearQueue, moveInQueue, removeFromQueue } from '@/lib/audio/player';
import { useQueue } from '@/lib/audio/useAudio';
import { sizes, useColors } from '@/lib/theme';

const COPY = defineMessages({
  title: { id: 'player.upNext', defaultMessage: 'Up next' },
  empty: {
    id: 'player.upNextEmpty',
    defaultMessage: 'The queue is empty. Add episodes with the plus on a listening card.',
  },
  clear: {
    id: 'player.upNextClear',
    defaultMessage: 'Clear',
    description: 'The label of the button that empties the listening queue.',
  },
  clearLabel: { id: 'player.upNextClearLabel', defaultMessage: 'Clear the queue' },
  moveUp: {
    id: 'player.upNextMoveUp',
    defaultMessage: 'Move {title} up',
    description:
      "The accessible name of the button that moves a queued episode one place towards the front. {title} is the episode's title.",
  },
  moveDown: {
    id: 'player.upNextMoveDown',
    defaultMessage: 'Move {title} down',
    description:
      "The accessible name of the button that moves a queued episode one place towards the back. {title} is the episode's title.",
  },
  remove: {
    id: 'player.upNextRemove',
    defaultMessage: 'Remove {title} from the queue',
    description:
      "The accessible name of the button that takes a queued episode out of the queue, on the player. {title} is the episode's title. Same words as `mediathek.listenQueueRemove`, which names the button on a listening card.",
  },
});

/** The list scrolls beyond this height, three rows' worth. */
const LIST_MAX_HEIGHT = sizes.tapTarget * 3;

/**
 * What plays after the current track, as a list with buttons to remove an episode or move it one
 * place. Buttons and not dragging, so it works with a screen reader and with a keyboard.
 *
 * Shown when the queue has episodes; with none, only while something is playing, where a line
 * says how to fill it. `hintWhenEmpty` is that second case.
 */
export function UpNext({ hintWhenEmpty }: { hintWhenEmpty: boolean }) {
  const intl = useIntl();
  const colors = useColors();
  const items = useQueue();
  if (items.length === 0 && !hintWhenEmpty) return null;

  return (
    <View className="mt-m">
      <SplitRow>
        <Typo variant="headline-xs">{intl.formatMessage(COPY.title)}</Typo>
        {items.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.clearLabel)}
            onPress={clearQueue}
            className="items-center justify-center active:opacity-70"
            style={{ minHeight: sizes.tapTarget }}
          >
            <Typo variant="body-s" weight="semibold" color="on-canvas-muted">
              {intl.formatMessage(COPY.clear)}
            </Typo>
          </Pressable>
        )}
      </SplitRow>
      {items.length === 0 ? (
        <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
          {intl.formatMessage(COPY.empty)}
        </Typo>
      ) : (
        <ScrollView style={{ maxHeight: LIST_MAX_HEIGHT }}>
          {items.map((track, index) => {
            const id = track.episodeId ?? track.url;
            const title = track.title;
            const first = index === 0;
            const last = index === items.length - 1;
            return (
              <View key={id}>
                {!first && <Hairline />}
                <View className="flex-row items-center" style={{ minHeight: sizes.tapTarget }}>
                  <Typo
                    variant="body-s"
                    weight="semibold"
                    leading="snug"
                    numberOfLines={1}
                    className="flex-1"
                  >
                    {title}
                  </Typo>
                  <QueueButton
                    icon="chevron-up"
                    label={intl.formatMessage(COPY.moveUp, { title })}
                    disabled={first}
                    onPress={() => moveInQueue(id, 'up')}
                    color={colors['on-canvas']}
                  />
                  <QueueButton
                    icon="chevron-down"
                    label={intl.formatMessage(COPY.moveDown, { title })}
                    disabled={last}
                    onPress={() => moveInQueue(id, 'down')}
                    color={colors['on-canvas']}
                  />
                  <QueueButton
                    icon="close"
                    label={intl.formatMessage(COPY.remove, { title })}
                    onPress={() => removeFromQueue(id)}
                    color={colors['on-canvas']}
                  />
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

function QueueButton({
  icon,
  label,
  onPress,
  color,
  disabled = false,
}: {
  icon: 'chevron-up' | 'chevron-down' | 'close';
  label: string;
  onPress: () => void;
  color: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="items-center justify-center active:opacity-70"
      style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget, opacity: disabled ? 0.3 : 1 }}
    >
      <Ionicons name={icon} size={22} color={color} />
    </Pressable>
  );
}
