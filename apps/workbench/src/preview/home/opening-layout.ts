import { EXAMPLE_LAYOUT } from '@correctiv/app-core/data/layouts/registry';
import { SHIPPED_LAYOUT } from '@correctiv/app-core/lib/screen-layout';

/**
 * The layout the workbench opens on when the address names none (ADR 0086).
 *
 * `ship` once it carries a screen, because what is edited and submitted should by default be
 * what ships (ADR 0080 §1). Until then `demo`: an empty `ship` opened the published preview on
 * "Bald verfügbar" whatever else was chosen, and a first visitor took that for a broken site.
 * The switch back needs nobody: the first screen committed under `ship/screens/` makes it the
 * default again.
 */
export function openingLayoutOf(shippedScreens: number): string {
  return shippedScreens > 0 ? SHIPPED_LAYOUT : EXAMPLE_LAYOUT;
}

/*
 * Its own glob rather than `screens.ts`'s repository, which imports `active.ts`, which needs
 * this at load: reading the repository here would be a cycle. The path names `ship` as a
 * literal because a glob must be one; `test/preview/opening-layout.test.ts` holds it to the
 * repository's own count.
 */
const SHIPPED_SCREEN_FILES = import.meta.glob(
  '../../../../../packages/app-core/src/data/layouts/ship/screens/*.json',
);

export const OPENING_LAYOUT = openingLayoutOf(Object.keys(SHIPPED_SCREEN_FILES).length);
