import { router, usePathname } from 'expo-router';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { slotRoute } from '@correctiv/app-core/lib/navigation';

import { screenHref } from './screenHref';
import { startDecision } from './tabBar';

/**
 * Which tab screens were entered through a link on another screen rather than from
 * the tab bar, each with the address it was entered at.
 *
 * A tab has no back stack of its own, so the router cannot say whether there is a
 * place to return to: a tab-bar tap and a link land on the same route. The link is
 * the only party that knows, so it says so here just before it navigates, and the
 * tab layout forgets it the moment the address changes. Whatever brings the reader
 * back afterwards, the tab bar included, then finds nothing marked.
 */
const entered = new Map<string, string>();
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Where a tab screen lives in the bar, or null for a screen the stack opens. */
function tabPath(id: string): string | null {
  if (Platform.OS === 'web') return screenHref(id);
  const route = slotRoute(startDecision().bar, id);
  if (route === null) return null;
  return route === 'index' ? '/' : `/${route}`;
}

/**
 * Opens screen `id` from a link and, when it lands on a tab, marks it so the tab offers
 * a way back. A screen outside the bar opens on the stack, which has a back control of
 * its own. On the web every screen is drawn inside the tab area, so every one is marked.
 */
export function openScreen(id: string, how: 'navigate' | 'push' = 'navigate'): void {
  const path = tabPath(id);
  if (path !== null) {
    entered.set(id, path);
    notify();
  }
  const href = (path ?? screenHref(id)) as never;
  if (how === 'push') router.push(href);
  else router.navigate(href);
}

export function enteredByLink(id: string): boolean {
  return entered.has(id);
}

/** Drops every mark but the one for the address the reader is at now. */
export function forgetLinkEntriesAwayFrom(pathname: string): void {
  let changed = false;
  for (const [id, path] of entered) {
    if (path === pathname) continue;
    entered.delete(id);
    changed = true;
  }
  if (changed) notify();
}

/** For the tab layout: forgets a link entry as soon as the reader is somewhere else. */
export function useForgetLinkEntriesOnLeave(): void {
  const pathname = usePathname();
  useEffect(() => forgetLinkEntriesAwayFrom(pathname), [pathname]);
}

/** Whether screen `id` was entered by a link and the reader is still on it. */
export function useEnteredByLink(id: string | undefined): boolean {
  return useSyncExternalStore(
    subscribe,
    () => id !== undefined && entered.has(id),
    () => false,
  );
}
