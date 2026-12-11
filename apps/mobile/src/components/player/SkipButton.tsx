import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { Typo } from '@/components/ui';
import { sizes } from '@/lib/theme';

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
  size = 44,
  box = sizes.skipButton,
}: {
  direction: 'back' | 'forward';
  seconds: number;
  label: string;
  onPress: () => void;
  color: string;
  /** The glyph's size; the number inside it scales with it. */
  size?: number;
  /** The touch box's edge, a floor and not a height. */
  box?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="items-center justify-center active:opacity-70"
      style={{ minWidth: box, minHeight: box }}
    >
      <Ionicons
        name="reload-outline"
        size={size}
        color={color}
        style={{ transform: [{ scaleX: direction === 'back' ? -1 : 1 }] }}
      />
      <Typo
        variant="caption"
        weight="bold"
        importantForAccessibility="no"
        style={[
          { position: 'absolute', color },
          size < 40 ? { fontSize: 9, lineHeight: 12 } : null,
        ]}
      >
        {seconds}
      </Typo>
    </Pressable>
  );
}
