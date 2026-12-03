import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { useColors } from '@/lib/theme';

import { useGlass } from './glass';

/** The button's side; the design draws it at 44, which is also the smallest target iOS asks for. */
export const GLASS_BUTTON_SIZE = 44;

export type GlassButtonProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  /** What a screen reader says: the button has no visible text. */
  label: string;
  onPress: () => void;
};

/**
 * A round glass button with one glyph: the search and the account above the tabs. The same
 * glass as the tab bar, so the two read as one set of controls floating over the page.
 */
export function GlassButton({ icon, label, onPress }: GlassButtonProps) {
  const colors = useColors();
  const glass = useGlass();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="items-center justify-center rounded-full border"
      style={[{ width: GLASS_BUTTON_SIZE, height: GLASS_BUTTON_SIZE }, glass]}
    >
      <Ionicons name={icon} size={20} color={colors['on-canvas']} />
    </Pressable>
  );
}
