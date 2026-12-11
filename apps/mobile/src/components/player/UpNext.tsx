import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { defineMessages, useIntl } from 'react-intl';
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { Hairline, SafeAreaView, SplitRow, Typo } from '@/components/ui';
import { clearQueue, moveInQueue, removeFromQueue } from '@/lib/audio/player';
import { useAudio, useQueue } from '@/lib/audio/useAudio';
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
  closeQueue: { id: 'player.upNextClose', defaultMessage: 'Close the queue' },
  nowPlaying: {
    id: 'player.nowPlaying',
    defaultMessage: 'Now playing',
    description:
      'The label that marks the episode that is playing right now, at the top of the queue.',
  },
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

/** Space kept between the sheet and the screen's edges. */
const SHEET_INSET = 8;

/**
 * The queue as a sheet over the player: the episode that is playing, marked, and what follows
 * it. Buttons and not dragging, so it works with a screen reader and with a keyboard.
 *
 * Its text follows the scheme, so the sheet keeps its own `canvas` surface even over a cover.
 */
export function UpNext({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const intl = useIntl();
  const colors = useColors();
  const { height } = useWindowDimensions();
  const items = useQueue();
  const { track } = useAudio();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage(COPY.closeQueue)}
          onPress={onClose}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <SafeAreaView edges={['bottom']} pointerEvents="box-none">
          <View
            className="rounded-2xl bg-canvas px-sm pb-s"
            style={{ margin: SHEET_INSET, maxHeight: height * 0.7 }}
          >
            <View
              className="self-center rounded-full bg-stroke"
              style={{ width: 36, height: 5, marginTop: 6 }}
            />
            <SplitRow>
              <Typo variant="headline-l">{intl.formatMessage(COPY.title)}</Typo>
              <View className="flex-row items-center">
                {items.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={intl.formatMessage(COPY.clearLabel)}
                    onPress={clearQueue}
                    className="items-center justify-center px-xs active:opacity-70"
                    style={{ minHeight: sizes.tapTarget }}
                  >
                    <Typo variant="body-s" weight="semibold" color="on-canvas-muted">
                      {intl.formatMessage(COPY.clear)}
                    </Typo>
                  </Pressable>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={intl.formatMessage(COPY.closeQueue)}
                  onPress={onClose}
                  className="items-center justify-center active:opacity-70"
                  style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
                >
                  <View
                    className="items-center justify-center rounded-full bg-surface"
                    style={{ width: 36, height: 36 }}
                  >
                    <Ionicons name="close" size={20} color={colors['on-canvas']} />
                  </View>
                </Pressable>
              </View>
            </SplitRow>
            <ScrollView showsVerticalScrollIndicator={false}>
              {track && track.kind !== 'radio' && (
                <Row
                  title={track.title}
                  subtitle={track.subtitle}
                  artworkUrl={track.artworkUrl}
                  accessibilityLabel={`${intl.formatMessage(COPY.nowPlaying)}: ${track.title}`}
                  trailing={
                    <View className="flex-row items-center" style={{ gap: 4 }}>
                      <Ionicons name="volume-medium" size={20} color={colors.accent} />
                      <Typo variant="caption" weight="bold" color="accent">
                        {intl.formatMessage(COPY.nowPlaying)}
                      </Typo>
                    </View>
                  }
                />
              )}
              {items.length === 0 && (
                <Typo variant="body-s" color="on-canvas-muted" className="py-s">
                  {intl.formatMessage(COPY.empty)}
                </Typo>
              )}
              {items.map((queued, index) => {
                const id = queued.episodeId ?? queued.url;
                const title = queued.title;
                return (
                  <Row
                    key={id}
                    divider={index > 0 || (track != null && track.kind !== 'radio')}
                    title={title}
                    subtitle={queued.subtitle}
                    artworkUrl={queued.artworkUrl}
                    trailing={
                      <View className="flex-row items-center">
                        <QueueButton
                          icon="chevron-up"
                          label={intl.formatMessage(COPY.moveUp, { title })}
                          disabled={index === 0}
                          onPress={() => moveInQueue(id, 'up')}
                          color={colors['on-canvas']}
                        />
                        <QueueButton
                          icon="chevron-down"
                          label={intl.formatMessage(COPY.moveDown, { title })}
                          disabled={index === items.length - 1}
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
                    }
                  />
                );
              })}
            </ScrollView>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function Row({
  title,
  subtitle,
  artworkUrl,
  trailing,
  divider = false,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  artworkUrl?: string;
  trailing: React.ReactNode;
  divider?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <View accessible={accessibilityLabel != null} accessibilityLabel={accessibilityLabel}>
      {divider && <Hairline />}
      <View className="flex-row items-center" style={{ minHeight: 72, gap: 12 }}>
        <View className="overflow-hidden rounded-md bg-surface" style={{ width: 52, height: 52 }}>
          {artworkUrl != null && (
            <Image
              source={{ uri: artworkUrl }}
              style={{ width: 52, height: 52 }}
              contentFit="cover"
              alt=""
              accessible={false}
            />
          )}
        </View>
        <View className="flex-1">
          <Typo variant="body-s" weight="bold" leading="snug" numberOfLines={2}>
            {title}
          </Typo>
          {subtitle != null && (
            <Typo variant="body-s" color="on-canvas-muted" numberOfLines={1} className="mt-4xs">
              {subtitle}
            </Typo>
          )}
        </View>
        {trailing}
      </View>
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
