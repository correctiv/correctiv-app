import { createContext, useContext, useEffect, type RefObject } from 'react';
import { Platform, type View, type ViewStyle } from 'react-native';

/**
 * What a screen's scroller tells the blocks inside it: THAT it moved, and where the visible
 * part of the screen is. Never how far, because a number that changes on every frame would
 * re-render every block; a block that needs to know measures itself when told.
 *
 * A listener is a plain callback and not state, so the scroll costs the screen nothing when
 * nobody listens, and the one block that does (the clip feed) decides how often to look.
 *
 * The other direction is where the scroller may come to rest: a block names offsets in the
 * scroller's content, and the screen snaps to them. That one is state, but it changes only
 * when the block's place in the content does, not while the screen scrolls.
 */
export type ScrollTicks = {
  /** The box the scroller shows its content in, for a block to measure itself against. */
  readonly viewport: RefObject<View | null>;
  /**
   * The box the content is laid out in, for a block to measure its offset in the content.
   * Only on a device: the web scroller does not hand it out, and snaps without offsets.
   */
  readonly content: RefObject<View | null>;
  readonly subscribe: (listener: () => void) => () => void;
  readonly emit: () => void;
  /**
   * The offsets `owner` wants the scroller to rest at, or `null` to take its offsets back.
   * The screen is told only when the offsets of all owners together change.
   */
  readonly snapTo: (owner: symbol, points: readonly number[] | null) => void;
};

export function createScrollTicks(
  viewport: RefObject<View | null>,
  content: RefObject<View | null> = { current: null },
  onSnapPoints: (points: readonly number[]) => void = () => {},
): ScrollTicks {
  const listeners = new Set<() => void>();
  const owners = new Map<symbol, readonly number[]>();
  let merged: readonly number[] = [];
  return {
    viewport,
    content,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emit: () => {
      for (const listener of listeners) listener();
    },
    snapTo: (owner, points) => {
      if (points === null || points.length === 0) owners.delete(owner);
      else owners.set(owner, points);
      const next = [...owners.values()].flat().sort((a, b) => a - b);
      if (next.length === merged.length && next.every((point, i) => point === merged[i])) return;
      merged = next;
      onSnapPoints(merged);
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

/**
 * In a browser the scroller snaps the CSS way, to every box below it that asks to be
 * snapped to (`SNAP_ALIGN`), and only when it comes to rest near one: `proximity`, so a
 * page without such a box, or the part of one above and below it, scrolls as before.
 * `react-native-web` passes neither property through `snapToOffsets`, which it ignores.
 */
export const SNAP_SCROLLER: ViewStyle | undefined =
  Platform.OS === 'web' ? ({ scrollSnapType: 'y proximity' } as ViewStyle) : undefined;

/** A box the browser's scroller may rest with at its top. On a device, see `snapTo`. */
export const SNAP_ALIGN: ViewStyle | undefined =
  Platform.OS === 'web' ? ({ scrollSnapAlign: 'start' } as ViewStyle) : undefined;
