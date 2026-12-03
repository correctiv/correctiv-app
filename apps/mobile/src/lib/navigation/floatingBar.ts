import { createContext, useContext } from 'react';

/**
 * How far up from the bottom edge the tab bar covers the screen.
 *
 * The bar floats over the page rather than sitting under it, as the design draft has it, so
 * a page scrolls beneath the bar and has to end above it: `Screen` pads its last row by this
 * much. The shell that draws the bar provides it; everywhere else it is 0, which is also
 * right on iOS, where the system's bar sets the scroll insets itself.
 */
export const FloatingBarInset = createContext(0);

export function useFloatingBarInset(): number {
  return useContext(FloatingBarInset);
}
