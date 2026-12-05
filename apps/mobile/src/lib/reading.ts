import { useEffect, useState } from 'react';

import { useIsNew, useIsRead } from '@/lib/store/core';

/**
 * The addresses whose teaser has already lit up on this run of the app.
 *
 * In memory and nowhere else, because "new" only lights up once: a teaser that scrolls
 * out of a list and back, or a screen left and opened again, mounts a second time and
 * must look like any other then. The next start is a new visit with its own baseline, so
 * forgetting this with the process is right.
 */
const shown = new Set<string>();

/**
 * Whether a teaser for `item` is drawn as read, and whether it lights up as new.
 *
 * `fresh` is decided on the first render and kept, and the address is only remembered
 * after that render was committed, so React rendering a component twice before it
 * mounts does not decide differently the second time.
 */
export function useTeaserReading(item: { url: string; publishedAt?: string | null }): {
  read: boolean;
  fresh: boolean;
} {
  const read = useIsRead(item.url);
  const isNew = useIsNew(item.publishedAt);
  const [fresh] = useState(() => isNew && !read && !shown.has(item.url));
  useEffect(() => {
    if (fresh) shown.add(item.url);
  }, [fresh, item.url]);
  return { read, fresh };
}
