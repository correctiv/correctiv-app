import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Modal, Pressable, View } from 'react-native';

import { Typo } from '@/components/ui';
import { PLAYBACK_SPEEDS } from '@correctiv/app-core/stores/audio';
import { sizes } from '@/lib/theme';

const COPY = defineMessages({
  title: { id: 'player.speedTitle', defaultMessage: 'Playback speed' },
  dismiss: { id: 'player.speedDismiss', defaultMessage: 'Close the speed menu' },
});

/** Glass-dark panel and its text; fixed, because the menu sits over the picture in both schemes. */
const PANEL = 'rgba(28,28,33,0.92)';
const WHITE = '#ffffff';

/**
 * The playback speeds as a menu with a check on the current one. It opens over the player's
 * bottom row, on the left where its button is. Each step is a radio of one group, so a screen
 * reader says which one is chosen.
 */
export function SpeedMenu({
  visible,
  speed,
  onSelect,
  onClose,
}: {
  visible: boolean;
  speed: number;
  onSelect: (rate: number) => void;
  onClose: () => void;
}) {
  const intl = useIntl();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={intl.formatMessage(COPY.dismiss)}
        onPress={onClose}
        className="flex-1 justify-end"
        style={{ paddingHorizontal: 24, paddingBottom: 120 }}
      >
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={intl.formatMessage(COPY.title)}
          className="self-start rounded-2xl"
          style={{ width: 230, backgroundColor: PANEL, paddingTop: 10, paddingBottom: 8 }}
        >
          <Typo
            variant="caption"
            weight="semibold"
            style={{ color: WHITE, opacity: 0.6, paddingHorizontal: 16, paddingBottom: 6 }}
          >
            {intl.formatMessage(COPY.title)}
          </Typo>
          {PLAYBACK_SPEEDS.map((step) => {
            const selected = step === speed;
            const label = `${intl.formatNumber(step)}×`;
            return (
              <Pressable
                key={step}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ checked: selected }}
                onPress={() => {
                  onSelect(step);
                  onClose();
                }}
                className="flex-row items-center active:opacity-70"
                style={{ minHeight: sizes.tapTarget, paddingLeft: 12, gap: 8 }}
              >
                <View style={{ width: 20 }}>
                  {selected && <Ionicons name="checkmark" size={20} color={WHITE} />}
                </View>
                <Typo variant="headline-xs" weight="normal" style={{ color: WHITE }}>
                  {label}
                </Typo>
              </Pressable>
            );
          })}
        </View>
      </Pressable>
    </Modal>
  );
}
