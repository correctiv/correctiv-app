import { useEffect, useState } from 'react';

import { loadNewsItems } from '@correctiv/app-core/lib/news-stage';
import type { FeedItem } from '@correctiv/app-core/types/models';

/**
 * The news stage's items for a tag: `undefined` while the first answer is on its way,
 * an empty list when the cascade (cache, WordPress, bundled floor) has nothing.
 */
export function useNewsStage(tagId: number | null): readonly FeedItem[] | undefined {
  const [held, setHeld] = useState<{ tagId: number | null; items: FeedItem[] } | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      const got = await loadNewsItems(tagId);
      if (live) setHeld({ tagId, items: got?.items ?? [] });
    })();
    return () => {
      live = false;
    };
  }, [tagId]);

  return held?.tagId === tagId ? held.items : undefined;
}
