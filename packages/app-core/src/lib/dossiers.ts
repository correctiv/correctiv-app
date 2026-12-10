import { dossiers, resolveDossier, type DossierDefinition } from '../data/dossiers';
import { DOSSIERS_FLOOR } from '../data/dossiers-floor';
import { getCached, getStale, setCached } from '../services/cache.service';
import { fetchWpFeed, fetchWpTermPosts } from '../services/wp.service';
import type { DossierKind, DossierStack, FeedItem } from '../types/models';

/**
 * The dossier stack: one teaser per dossier, built from the newest posts under its term.
 *
 * The cover is the newest post's picture and the sheets behind it are the pictures of the
 * next ones, so the stack shows how much a dossier holds without a word.
 */

/** The sheets the design stacks behind the cover, at most, and the posts read to fill them. */
export const MAX_SHEETS = 5;
export const STACK_SAMPLE = MAX_SHEETS + 1;

/** How many posts the dossier's own screen asks for. */
export const DOSSIER_PAGE = 20;

const STACK_NS = 'dossiers';
const POSTS_NS = 'dossier-posts';
const TTL_MS = 15 * 60 * 1000;

/**
 * What one post says it is: a fact check when it is filed under the `faktencheck` category
 * or lives under that path on correctiv.org, research otherwise.
 */
export function kindOfPost(item: Pick<FeedItem, 'feed' | 'url'>): DossierKind {
  return item.feed === 'faktencheck' || item.url.includes('/faktencheck/')
    ? 'factcheck'
    : 'research';
}

/**
 * What the posts say they are, and nothing the data does not say.
 *
 * Every dossier is research. A fact check is a post `kindOfPost` calls one; podcast, reel
 * and infographic have no marker on a post (every post reads `format: standard`), so no
 * dossier claims them.
 */
export function kindsOf(items: readonly FeedItem[]): DossierKind[] {
  if (items.length === 0) return [];
  return items.some((item) => kindOfPost(item) === 'factcheck')
    ? ['research', 'factcheck']
    : ['research'];
}

/** The posts of one kind, in their order. */
export function postsOfKind(items: readonly FeedItem[], kind: DossierKind): FeedItem[] {
  return items.filter((item) => kindOfPost(item) === kind);
}

/** How many posts the bento on a dossier page shows before the list takes over. */
export const FEATURED_POSTS = 3;

/** The newest posts for the bento and the rest for the list, in the order given. */
export function splitFeatured(items: readonly FeedItem[]): {
  featured: FeedItem[];
  rest: FeedItem[];
} {
  return { featured: items.slice(0, FEATURED_POSTS), rest: items.slice(FEATURED_POSTS) };
}

/** The stacks of the dossiers that are followed, the one followed last first. */
export function followedStacks(
  stacks: readonly DossierStack[],
  followed: readonly string[],
): DossierStack[] {
  return followed
    .map((id) => stacks.find((stack) => stack.id === id))
    .filter((stack): stack is DossierStack => stack !== undefined);
}

/**
 * The address a dossier is shared under. correctiv.org has no page per dossier yet, so this
 * is the app's own link, which opens the dossier where the app is installed.
 */
export function dossierShareUrl(id: string): string {
  return `correctiv://dossier/${id}`;
}

/**
 * The stack for one dossier from its newest posts, newest first. `null` without a post:
 * a dossier with nothing in it has no teaser.
 */
export function stackOf(
  definition: DossierDefinition,
  items: readonly FeedItem[],
  total: number | null,
): DossierStack | null {
  const [newest, ...rest] = items;
  if (!newest) return null;
  return {
    id: definition.id,
    title: definition.title,
    kicker: definition.kicker,
    cover: newest.imageUrl ?? null,
    sheets: rest
      .map((item) => item.imageUrl)
      .filter((url): url is string => typeof url === 'string' && url !== '')
      .slice(0, MAX_SHEETS),
    updatedAt: newest.publishedAt,
    count: Math.max(total ?? 0, items.length),
    kinds: kindsOf(items),
  };
}

export interface DossierStacks {
  readonly stacks: DossierStack[];
  readonly source: 'live' | 'cache' | 'floor';
}

const floorOf = (id: string) => DOSSIERS_FLOOR.find((stack) => stack.id === id);

const usable = <T>(items: T[] | null | undefined) =>
  Array.isArray(items) && items.length > 0 ? items : null;

const keep = (stacks: DossierStack[] | null | undefined) => usable(stacks);

/**
 * The stacks: fresh cache, then WordPress, then whatever the cache still holds, then the
 * bundled floor. A dossier WordPress could not answer for takes its floor entry, so one
 * failing term does not empty the tab.
 *
 * Never empty and never throws: an offline phone gets the floor, not an error screen.
 */
export async function loadDossierStacks(): Promise<DossierStacks> {
  try {
    const cached = keep(await getCached<DossierStack[]>(STACK_NS, 'all', TTL_MS));
    if (cached) return { stacks: cached, source: 'cache' };
  } catch {
    // a cache that cannot be read is a miss
  }
  const answers = await Promise.all(
    dossiers.map(async (definition) => {
      try {
        const { items, total } = await fetchWpTermPosts(definition.term, STACK_SAMPLE);
        return stackOf(definition, items, total);
      } catch {
        return null;
      }
    }),
  );
  if (answers.every((stack) => stack !== null)) {
    const live = answers as DossierStack[];
    await setCached(STACK_NS, 'all', live).catch(() => undefined);
    return { stacks: live, source: 'live' };
  }
  if (answers.some((stack) => stack !== null)) {
    const mixed = dossiers
      .map((definition, i) => answers[i] ?? floorOf(definition.id))
      .filter((stack): stack is DossierStack => stack !== undefined);
    return { stacks: mixed, source: 'live' };
  }
  try {
    const stale = keep(await getStale<DossierStack[]>(STACK_NS, 'all'));
    if (stale) return { stacks: stale, source: 'cache' };
  } catch {
    // as above
  }
  return { stacks: [...DOSSIERS_FLOOR], source: 'floor' };
}

/**
 * The newest posts of one dossier, for its own screen: fresh cache, WordPress, stale
 * cache. `null` for an unknown dossier or when none of them has anything.
 */
export async function loadDossierPosts(id: string): Promise<FeedItem[] | null> {
  const definition = resolveDossier(id);
  if (!definition) return null;
  try {
    const cached = usable(await getCached<FeedItem[]>(POSTS_NS, id, TTL_MS));
    if (cached) return cached;
  } catch {
    // a miss
  }
  try {
    const { taxonomy, id: termId } = definition.term;
    const { items } = await fetchWpFeed('recherchen', {
      ...(taxonomy === 'tags' ? { tagId: termId } : { categoryId: termId }),
      perPage: DOSSIER_PAGE,
    });
    const live = usable(items);
    if (live) {
      await setCached(POSTS_NS, id, live).catch(() => undefined);
      return live;
    }
  } catch {
    // offline: fall through
  }
  try {
    return usable(await getStale<FeedItem[]>(POSTS_NS, id));
  } catch {
    return null;
  }
}
