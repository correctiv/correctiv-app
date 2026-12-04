import { useEffect, useState } from 'react';

import { loadDossierPosts, loadDossierStacks } from '@correctiv/app-core/lib/dossiers';
import type { DossierStack, FeedItem } from '@correctiv/app-core/types/models';

/**
 * The dossier teasers: `undefined` while the first answer is on its way, then the list the
 * cascade (cache, WordPress, bundled floor) settled on.
 */
export function useDossierStacks(): readonly DossierStack[] | undefined {
  const [stacks, setStacks] = useState<DossierStack[] | undefined>(undefined);

  useEffect(() => {
    let live = true;
    void (async () => {
      const got = await loadDossierStacks();
      if (live) setStacks(got.stacks);
    })();
    return () => {
      live = false;
    };
  }, []);

  return stacks;
}

/**
 * One dossier's newest articles: `undefined` while they load, `null` when there are none
 * to show (offline with nothing cached, or an id that is no dossier).
 */
export function useDossierPosts(id: string): readonly FeedItem[] | null | undefined {
  const [held, setHeld] = useState<{ id: string; items: FeedItem[] | null } | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      const items = await loadDossierPosts(id);
      if (live) setHeld({ id, items });
    })();
    return () => {
      live = false;
    };
  }, [id]);

  return held?.id === id ? held.items : undefined;
}
