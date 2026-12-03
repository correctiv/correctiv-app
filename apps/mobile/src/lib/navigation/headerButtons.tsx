import { router } from 'expo-router';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

import type { ScreenIcon } from '@/lib/screenIcons';

import { screenHref } from './screenHref';
import type { Tabs } from './tabWords';

/** One round button above the tabs: the screen it opens, named and drawn by that screen. */
export interface HeaderButton {
  readonly screen: string;
  readonly label: string;
  readonly icon: ScreenIcon;
  readonly onPress: () => void;
}

export interface HeaderButtonPair {
  readonly start: HeaderButton | null;
  readonly end: HeaderButton | null;
}

export const NO_HEADER_BUTTON_PAIR: HeaderButtonPair = { start: null, end: null };

const HeaderButtons = createContext<HeaderButtonPair>(NO_HEADER_BUTTON_PAIR);

/**
 * The buttons the navigation names for the bar above the tabs
 * ([ADR 0089](../../../../../adr/0089-the-navigation-names-the-header-buttons.md)). The tab
 * shell provides them, so a screen pushed from one of them, which sits outside the shell,
 * draws none; `Screen` reads them.
 */
export function useHeaderButtons(): HeaderButtonPair {
  return useContext(HeaderButtons);
}

function buttonOf(screen: string | null, tabs: Tabs): HeaderButton | null {
  if (screen === null) return null;
  const word = tabs.words[screen];
  if (word === undefined) return null;
  return {
    screen,
    label: word.label,
    icon: word.icon,
    onPress: () => router.push(screenHref(screen) as never),
  };
}

export function HeaderButtonsProvider({
  tabs,
  off = false,
  children,
}: {
  readonly tabs: Tabs;
  /** Provide none, for a page inside the shell that is not a tab. */
  readonly off?: boolean;
  readonly children: ReactNode;
}) {
  const { start, end } = tabs.bar.header;
  const pair = useMemo(
    () =>
      off || (start === null && end === null)
        ? NO_HEADER_BUTTON_PAIR
        : { start: buttonOf(start, tabs), end: buttonOf(end, tabs) },
    [off, start, end, tabs],
  );
  return <HeaderButtons.Provider value={pair}>{children}</HeaderButtons.Provider>;
}
