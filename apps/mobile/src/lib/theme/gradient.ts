import { Platform, type ViewStyle } from 'react-native';

/**
 * A view style that paints `css`, a CSS `linear-gradient(…)`, as the view's background.
 *
 * React Native reads it as `experimental_backgroundImage`, which `react-native-web` drops
 * without a word: the shade under a clip's title rendered on devices and was missing in
 * every browser. On web it is the plain CSS property instead.
 */
export function linearGradient(css: string): ViewStyle {
  return (
    Platform.OS === 'web' ? { backgroundImage: css } : { experimental_backgroundImage: css }
  ) as ViewStyle;
}
