import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';

import { useColors } from '@/lib/theme';

import { GLASS_BUTTON_SIZE } from './GlassButton';
import { useGlass } from './glass';

type Half = {
  icon: ComponentProps<typeof Ionicons>['name'];
  /** What a screen reader says: a half has no visible text. */
  label: string;
  onPress: () => void;
};

export type GlassPillProps = {
  start: Half;
  end: Half;
};

/**
 * Two round-glass controls in one shared pill, as the design draws back and search above
 * the video tab. Each half is its own button with its own name; the glass is the tab bar's.
 */
export function GlassPill({ start, end }: GlassPillProps) {
  const colors = useColors();
  const glass = useGlass();
  return (
    <View
      className="flex-row items-center overflow-hidden rounded-full border"
      style={[{ height: GLASS_BUTTON_SIZE }, glass]}
    >
      {[start, end].map((half) => (
        <Pressable
          key={half.label}
          onPress={half.onPress}
          accessibilityRole="button"
          accessibilityLabel={half.label}
          className="items-center justify-center active:opacity-60"
          style={{ width: GLASS_BUTTON_SIZE, height: GLASS_BUTTON_SIZE }}
        >
          <Ionicons name={half.icon} size={20} color={colors['on-canvas']} />
        </Pressable>
      ))}
    </View>
  );
}
