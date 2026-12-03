import type { ViewStyle } from 'react-native';

import { useColors } from '@/lib/theme';

/** A token colour with an alpha, for surfaces the page shows through. */
export function seeThrough(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/**
 * The glass the design draws its floating controls in: the tab bar and the round buttons
 * above the tabs. Translucent `canvas`, a fine contour and a soft shadow; the blur behind it
 * is read by the web only.
 */
export function useGlass(): ViewStyle {
  const colors = useColors();
  return {
    backgroundColor: seeThrough(colors.canvas, 0.82),
    borderColor: seeThrough(colors['on-canvas'], 0.1),
    boxShadow: '0 8px 15px rgba(0, 0, 0, 0.06)',
    // The native style types do not know it.
    backdropFilter: 'blur(16px) saturate(1.6)',
  } as ViewStyle;
}
