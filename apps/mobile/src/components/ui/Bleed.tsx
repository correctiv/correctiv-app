import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useFrameInset } from './SectionFrame';
import { spacingPx } from '@/lib/theme';

/**
 * Escapes the screen's horizontal padding, for images that run edge to edge.
 *
 * Same reasoning as `Rail`: the number is the screen's own `px-m`, so it comes
 * from the token rather than being typed as a bare 24 at each call site, and a
 * change to the screen padding cannot leave a hero behind. Inside a `SectionFrame` the
 * edge is the frame's, and the frame says how far that is.
 */
export function Bleed({ children }: { children: ReactNode }) {
  const inset = useFrameInset() ?? spacingPx.m;
  return <View style={{ marginHorizontal: -inset }}>{children}</View>;
}
