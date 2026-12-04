/**
 * The `p42` layout, for the workbench and the tests (ADR 0078 §3): the tab structure of the
 * design team's current exploration, built from the blocks the app has today.
 *
 * The app bundles `ship` and nothing else, so nothing under `src/` or in `apps/mobile` may
 * import this file: `test/layouts.test.ts` fails when one does.
 */
import aktuell from './screens/aktuell.json';
import dossiers from './screens/dossiers.json';
import entdecken from './screens/entdecken.json';
import mediathek from './screens/mediathek.json';
import mitmachen from './screens/mitmachen.json';
import profil from './screens/profil.json';
import video from './screens/video.json';
import navigation from './navigation.json';

export const P42_SCREENS = { aktuell, dossiers, entdecken, mediathek, mitmachen, profil, video };

export const P42_NAVIGATION: unknown = navigation;
