import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

import type { Instant } from '@correctiv/app-core/lib/berlin-time';
import type { HomeSection } from '@correctiv/app-core/lib/home-layout';
import { flagSet } from '@correctiv/app-core/lib/home-settings';
import type { ScreenWords } from '@correctiv/app-core/lib/screen-layout';

import { SectionFrame } from '@/components/ui';
import { SECTION_FRAME } from '@/lib/home/settings';

/** The address a section gets in the rendered tree, for tests and for the workbench. */
export const placeTestID = (id: string): string => `home-section-${id}`;

export interface HomeModuleProps {
  readonly section: HomeSection;
  /**
   * The screen this placement is on. Most blocks draw the same everywhere; a block that
   * is on two screens reads this where the second one differs (ADR 0071 §3), and the
   * fact-check rail's "see all" is the case: it leads to Entdecken, so on Entdecken it
   * would lead to itself.
   */
  readonly screen: string;
  /**
   * The instant the fold drew this render at — the screen's `useHomeInstant(layout)`,
   * passed down rather than re-read, so that a module reading the time agrees with the
   * one that decided whether it appears at all (#254). Most modules have no use for it;
   * `ScreenHeaderModule` is the one that does.
   */
  readonly instant: Instant;
  /**
   * What the screen this placement is on is called, out of the same parsed document the
   * placement came from (ADR 0075 §5) — `null` when that document's title was refused.
   *
   * A parameter rather than a second read of the layout for the reason `instant` is one:
   * a block that fetched the words itself could draw a heading belonging to a document
   * other than the one that put it there. `ScreenHeaderModule` is the only module that
   * reads it, and it is on every module's props because the props are the seam and not a
   * list of who happens to use what.
   */
  readonly words: ScreenWords | null;
}

/** A renderer for one place. Returns null when it has nothing to show. */
export type HomeModule = (props: HomeModuleProps) => ReactNode;

/**
 * The id of the place that sits flush under the page's top: the first block of a screen
 * that opens without `screen-header`. The nav band already puts the gap under the round
 * buttons there, so the block's own spacing above would be a second one.
 */
export const FlushTop = createContext<string | null>(null);
const ZERO_TOP = { marginTop: 0 } as const;

/**
 * One place's root element, carrying the section's id and the spacing above it.
 *
 * The spacing is the renderer's rather than the document's, because a margin is not
 * something the newsroom edits (ADR 0036 §1) and because this wrapper is the `<View
 * className="mt-l">` the screen already had around most of these blocks — the same node,
 * now with a name.
 *
 * **`frameable` is a section**: a block that opens with a `SectionHeader` and has a list or
 * a rail under it. Whether it is framed is the document's `frame` setting (`SECTION_FRAME`);
 * framed, it is drawn on a surface of its own, and its distance to the block above is the
 * gap between two frames rather than `className`, because the page showing between them
 * now does the separating. The header and the stage are not sections and stay on the page.
 */
export function Place({
  section,
  className,
  frameable = false,
  children,
}: {
  section: HomeSection;
  className?: string;
  frameable?: boolean;
  children: ReactNode;
}) {
  const flush = useContext(FlushTop) === section.id;
  const top = flush ? ZERO_TOP : undefined;
  return frameable && flagSet(section.settings, SECTION_FRAME) ? (
    <View testID={placeTestID(section.id)} className="mt-s" style={top}>
      <SectionFrame>{children}</SectionFrame>
    </View>
  ) : (
    <View testID={placeTestID(section.id)} className={className} style={top}>
      {children}
    </View>
  );
}
