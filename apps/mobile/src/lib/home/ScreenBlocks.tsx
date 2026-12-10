import { useMemo } from 'react';

import { readerOf } from '@correctiv/app-core/lib/home-audience';
import { sectionsAtInstant, type HomeLayout } from '@correctiv/app-core/lib/home-layout';

import { MODULE_FEATURES } from '@/lib/features';
import { useHomeInstant } from '@/lib/home/clock';
import { FlushTop, HOME_MODULES } from '@/lib/home/modules';
import { useReachable, useSession } from '@/lib/store/core';

/**
 * The loop every configurable screen is: fold the document up to this instant for this
 * reader, leave out what this build cannot reach, and draw what is left.
 *
 * It was the body of `app/(tabs)/index.tsx`. A screen that is a document is this and
 * nothing else (ADR 0071 §1), so it lives once; the screen decides WHICH document, since
 * a screen's can be replaced while it is on screen
 * (`useScreenLayout`), and wraps the result in its `Screen`.
 *
 * `reachable` drops a block of a feature this build cannot reach without a trace: the
 * document stays valid, so the same file is right in the preview (ADR 0072 §5).
 *
 * The screen's words go down with the places because they came up together: `screen-header`
 * prints the title out of the same parsed document the sections are in (ADR 0075 §5, §6),
 * so a document that arrives while a screen is open changes both at once or neither.
 */
export function ScreenBlocks({ screen, layout }: { screen: string; layout: HomeLayout }) {
  const { entitlement } = useSession();
  const reader = useMemo(() => readerOf(entitlement), [entitlement]);
  const instant = useHomeInstant(layout);
  const reachable = useReachable();
  const sections = sectionsAtInstant(layout, instant, reader).filter((section) => {
    const gate = MODULE_FEATURES[section.module];
    return gate === undefined || reachable(gate.feature);
  });

  const first = sections[0];
  const flush = first !== undefined && first.module !== 'screen-header' ? first.id : null;

  return (
    <FlushTop.Provider value={flush}>
      {sections.map((section) => {
        const Module = HOME_MODULES[section.module];
        return Module ? (
          <Module
            key={section.id}
            section={section}
            instant={instant}
            screen={screen}
            words={layout.words}
          />
        ) : null;
      })}
    </FlushTop.Provider>
  );
}
