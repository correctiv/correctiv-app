import { createContext, useContext, useEffect, type RefObject } from 'react';
import type { View } from 'react-native';

/**
 * What a screen's scroller tells the blocks inside it: THAT it moved, and where the visible
 * part of the screen is. Never how far, because a number that changes on every frame would
 * re-render every block; a block that needs to know measures itself when told.
 *
 * A listener is a plain callback and not state, so the scroll costs the screen nothing when
 * nobody listens, and the one block that does (the clip feed) decides how often to look.
 */
export type ScrollTicks = {
  /** The box the scroller shows its content in, for a block to measure itself against. */
  readonly viewport: RefObject<View | null>;
  readonly subscribe: (listener: () => void) => () => void;
  readonly emit: () => void;
};

export function createScrollTicks(viewport: RefObject<View | null>): ScrollTicks {
  const listeners = new Set<() => void>();
  return {
    viewport,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emit: () => {
      for (const listener of listeners) listener();
    },
  };
}

/** `null` outside a scrolling screen: the gallery, a test, a fixed screen. */
export const ScrollTicksContext = createContext<ScrollTicks | null>(null);

/** The height the scroller shows, 0 until it has been laid out and outside a scrolling screen. */
export const ViewportHeightContext = createContext(0);

export function useScrollTicks(): ScrollTicks | null {
  return useContext(ScrollTicksContext);
}

export function useViewportHeight(): number {
  return useContext(ViewportHeightContext);
}

/** Calls `listener` whenever the enclosing screen scrolls. */
export function useOnScroll(listener: () => void): void {
  const ticks = useScrollTicks();
  useEffect(() => ticks?.subscribe(listener), [ticks, listener]);
}
