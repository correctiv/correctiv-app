import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

import { sizes, useColors } from '@/lib/theme';

/**
 * A jump of `seconds` back or forward, drawn as a circular arrow with the number in it.
 * `label` is the accessible name; the glyph has no words of its own.
 */
export function SkipButton({
  direction,
  seconds,
  label,
  onPress,
  color,
}: {
  direction: 'back' | 'forward';
  seconds: number;
  label: string;
  onPress: () => void;
  color: string;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="items-center justify-center active:opacity-70"
      style={{ width: sizes.skipButton, height: sizes.skipButton }}
    >
      <Ionicons
        name="reload-outline"
        size={44}
        color={color}
        style={{ transform: [{ scaleX: direction === 'back' ? -1 : 1 }] }}
      />
      <Text
        importantForAccessibility="no"
        style={{
          position: 'absolute',
          color: color ?? colors['on-canvas'],
          fontSize: 13,
          fontWeight: '700',
        }}
      >
        {seconds}
      </Text>
    </Pressable>
  );
}
