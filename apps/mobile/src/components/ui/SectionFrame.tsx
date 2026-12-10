import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

import { sizes, spacingPx } from '@/lib/theme';

/**
 * How far the nearest frame's edge is from the content inside it, or `null` outside one.
 *
 * `Bleed` and `Rail` run their content out to an edge, and outside a frame that edge is
 * the window's. Inside one it is the frame's: a rail that kept reaching for the window
 * would stick out of its card on both sides, so they ask here first.
 */
const FrameInset = createContext<number | null>(null);

export function useFrameInset(): number | null {
  return useContext(FrameInset);
}

/** The frame's own inner padding, which is also what a bleed inside it escapes. */
const INSET = spacingPx.sm;
/** The page that stays visible beside the frame. */
const MARGIN = spacingPx['3xs'];

export type SectionFrameProps = {
  className?: string;
  children: ReactNode;
};

/**
 * One section of a screen as a surface of its own: `canvas` on the page's `background`,
 * a few pixels of page left and right, the screen's padding inside.
 *
 * The frame steps out of the screen's margin (`sizes.pageGutter`) to the page's edge less `MARGIN`, so the
 * screen keeps one padding for everything that is not framed, the header and the stage,
 * and the frame does not have to know what that padding is beyond the token.
 *
 * Not `SectionCard`, which is a label over a rounded `Card` on a settings page. This is
 * a block on a document screen, square, and the page shows between two of them; the
 * screen draws it on `background` for that reason (`Screen`'s `tone`).
 */
export function SectionFrame({ className, children }: SectionFrameProps) {
  return (
    <View
      className={['bg-canvas', className ?? ''].join(' ')}
      style={{ marginHorizontal: MARGIN - sizes.pageGutter, padding: INSET }}
    >
      <FrameInset.Provider value={INSET}>{children}</FrameInset.Provider>
    </View>
  );
}
