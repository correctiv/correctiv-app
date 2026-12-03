/**
 * The `demo` layout as it stood when the design team's prototype replaced it (ADR 0088).
 *
 * The grammar's tests and the app's screen suites were written against these documents, and
 * what they hold is the point of them: an evening callout at 11:00, an early-access card
 * for paying members, a Mitmachen screen with an intro. `demo` now follows the prototype
 * and changes whenever the design does, so the suites read this copy, which changes only
 * when a test needs it to. `check-screen-layouts.test.ts` still holds `demo` itself to the
 * grammar, like every layout in the registry.
 */
import entdecken from './screens/entdecken.json';
import home from './screens/home.json';
import mediathek from './screens/mediathek.json';
import mitmachen from './screens/mitmachen.json';
import profil from './screens/profil.json';
import navigation from './navigation.json';

export const BASELINE_SCREENS = { home, entdecken, mediathek, mitmachen, profil };

export const BASELINE_NAVIGATION: unknown = navigation;
