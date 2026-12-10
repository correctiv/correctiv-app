import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/wp.service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/services/wp.service')>()),
  fetchWpTermPosts: vi.fn(),
  fetchWpFeed: vi.fn(),
}));

import { dossiers, resolveDossier } from '../src/data/dossiers';
import { DOSSIERS_FLOOR } from '../src/data/dossiers-floor';
import {
  FEATURED_POSTS,
  MAX_SHEETS,
  dossierShareUrl,
  followedStacks,
  kindOfPost,
  kindsOf,
  postsOfKind,
  splitFeatured,
  loadDossierPosts,
  loadDossierStacks,
  stackOf,
} from '../src/lib/dossiers';
import { configurePlatform, createMemoryPlatform } from '../src/ports';
import { clearMemoryCache } from '../src/services/cache.service';
import { fetchWpFeed, fetchWpTermPosts } from '../src/services/wp.service';
import type { FeedItem } from '../src/types/models';

const post = (n: number, extra: Partial<FeedItem> = {}): FeedItem => ({
  id: `wp-${n}`,
  feed: 'recherchen',
  title: `Beitrag ${n}`,
  url: `https://correctiv.org/${n}/`,
  teaser: '',
  publishedAt: `2026-11-${String(30 - n).padStart(2, '0')}T08:00:00.000Z`,
  categories: [],
  imageUrl: `https://correctiv.org/img/${n}.jpg`,
  ...extra,
});

const posts = (count: number) => Array.from({ length: count }, (_, i) => post(i));
const [first] = dossiers;

describe('the definitions', () => {
  it('have unique ids and one term each', () => {
    expect(new Set(dossiers.map((d) => d.id)).size).toBe(dossiers.length);
    expect(new Set(dossiers.map((d) => `${d.term.taxonomy}:${d.term.id}`)).size).toBe(
      dossiers.length,
    );
  });

  it('resolve by id', () => {
    expect(resolveDossier(first.id)).toBe(first);
    expect(resolveDossier('nope')).toBeUndefined();
  });
});

describe('the stack of one dossier', () => {
  it('takes the cover from the newest post and the sheets from the next five', () => {
    const stack = stackOf(first, posts(6), 20);
    expect(stack?.cover).toBe('https://correctiv.org/img/0.jpg');
    expect(stack?.sheets).toEqual([1, 2, 3, 4, 5].map((n) => `https://correctiv.org/img/${n}.jpg`));
    expect(stack?.updatedAt).toBe('2026-11-30T08:00:00.000Z');
    expect(stack?.count).toBe(20);
  });

  it('draws fewer sheets for a dossier with fewer posts', () => {
    expect(stackOf(first, posts(1), 1)?.sheets).toEqual([]);
    expect(stackOf(first, posts(3), 3)?.sheets).toHaveLength(2);
    expect(stackOf(first, posts(9), 9)?.sheets).toHaveLength(MAX_SHEETS);
  });

  it('skips a post with no picture instead of drawing an empty sheet', () => {
    const items = [post(0), post(1, { imageUrl: null }), post(2), post(3, { imageUrl: undefined })];
    expect(stackOf(first, items, 4)?.sheets).toEqual(['https://correctiv.org/img/2.jpg']);
  });

  it('has no cover when the newest post has no picture', () => {
    expect(stackOf(first, [post(0, { imageUrl: null }), post(1)], 2)?.cover).toBeNull();
  });

  it('counts at least the posts it read when the total is missing', () => {
    expect(stackOf(first, posts(3), null)?.count).toBe(3);
  });

  it('is nothing for a dossier without a post', () => {
    expect(stackOf(first, [], 0)).toBeNull();
  });
});

describe('the kinds', () => {
  it('are research for any post, and nothing for none', () => {
    expect(kindsOf(posts(2))).toEqual(['research']);
    expect(kindsOf([])).toEqual([]);
  });

  it('add the fact check only for a post in that feed', () => {
    expect(kindsOf([post(0), post(1, { feed: 'faktencheck' })])).toEqual(['research', 'factcheck']);
    expect(kindsOf([post(0, { feed: 'klima' })])).toEqual(['research']);
  });
});

describe('the floor', () => {
  it('has one entry per definition, in the same order', () => {
    expect(DOSSIERS_FLOOR.map((s) => s.id)).toEqual(dossiers.map((d) => d.id));
  });

  it('carries the definitions’ own words and no more sheets than the stack draws', () => {
    for (const stack of DOSSIERS_FLOOR) {
      const definition = resolveDossier(stack.id);
      expect(stack.title).toBe(definition?.title);
      expect(stack.kicker).toBe(definition?.kicker);
      expect(stack.sheets.length).toBeLessThanOrEqual(MAX_SHEETS);
      expect(stack.sheets.length).toBe(Math.min(stack.count - 1, MAX_SHEETS));
      expect(stack.cover).toMatch(/^https:\/\/correctiv\.org\//);
      expect(Number.isNaN(Date.parse(stack.updatedAt))).toBe(false);
      expect(stack.count).toBeGreaterThan(0);
    }
  });
});

describe('loading the stacks', () => {
  beforeEach(() => {
    clearMemoryCache();
    configurePlatform(createMemoryPlatform());
    vi.mocked(fetchWpTermPosts).mockReset();
    vi.mocked(fetchWpFeed).mockReset();
  });

  it('asks WordPress once per dossier for its term', async () => {
    vi.mocked(fetchWpTermPosts).mockResolvedValue({ items: posts(6), total: 12 });
    const got = await loadDossierStacks();
    expect(got.source).toBe('live');
    expect(got.stacks).toHaveLength(dossiers.length);
    expect(vi.mocked(fetchWpTermPosts)).toHaveBeenCalledTimes(dossiers.length);
    expect(vi.mocked(fetchWpTermPosts)).toHaveBeenCalledWith(first.term, 6);
  });

  it('answers the second call from the cache', async () => {
    vi.mocked(fetchWpTermPosts).mockResolvedValue({ items: posts(6), total: 12 });
    await loadDossierStacks();
    const again = await loadDossierStacks();
    expect(again.source).toBe('cache');
    expect(vi.mocked(fetchWpTermPosts)).toHaveBeenCalledTimes(dossiers.length);
  });

  it('falls to the floor offline', async () => {
    vi.mocked(fetchWpTermPosts).mockRejectedValue(new Error('offline'));
    const got = await loadDossierStacks();
    expect(got.source).toBe('floor');
    expect(got.stacks).toEqual(DOSSIERS_FLOOR);
  });

  it('fills one failing dossier from the floor and does not cache the mixture', async () => {
    vi.mocked(fetchWpTermPosts).mockImplementation(async (term) => {
      if (term.id === first.term.id) throw new Error('down');
      return { items: posts(2), total: 2 };
    });
    const got = await loadDossierStacks();
    expect(got.source).toBe('live');
    expect(got.stacks).toHaveLength(dossiers.length);
    expect(got.stacks[0]).toEqual(DOSSIERS_FLOOR[0]);
    expect(got.stacks[1].sheets).toHaveLength(1);
    vi.mocked(fetchWpTermPosts).mockRejectedValue(new Error('offline'));
    expect((await loadDossierStacks()).source).toBe('floor');
  });

  it('treats a dossier with no posts as missing, and floors it', async () => {
    vi.mocked(fetchWpTermPosts).mockResolvedValue({ items: [], total: 0 });
    expect((await loadDossierStacks()).source).toBe('floor');
  });
});

describe('loading one dossier’s posts', () => {
  beforeEach(() => {
    clearMemoryCache();
    configurePlatform(createMemoryPlatform());
    vi.mocked(fetchWpFeed).mockReset();
  });

  it('asks for the term’s own taxonomy', async () => {
    vi.mocked(fetchWpFeed).mockResolvedValue({ items: posts(3), hasMore: false });
    await loadDossierPosts('afd-verbot');
    await loadDossierPosts('kampf-um-wasser');
    expect(vi.mocked(fetchWpFeed)).toHaveBeenNthCalledWith(1, 'recherchen', {
      tagId: 1871,
      perPage: 20,
    });
    expect(vi.mocked(fetchWpFeed)).toHaveBeenNthCalledWith(2, 'recherchen', {
      categoryId: 796,
      perPage: 20,
    });
  });

  it('is null for an unknown dossier and for an offline one with no cache', async () => {
    expect(await loadDossierPosts('nope')).toBeNull();
    vi.mocked(fetchWpFeed).mockRejectedValue(new Error('offline'));
    expect(await loadDossierPosts('afd-verbot')).toBeNull();
  });

  it('keeps the last answer for the offline case', async () => {
    vi.mocked(fetchWpFeed).mockResolvedValueOnce({ items: posts(2), hasMore: false });
    await loadDossierPosts('afd-verbot');
    vi.mocked(fetchWpFeed).mockRejectedValue(new Error('offline'));
    clearMemoryCache();
    expect(await loadDossierPosts('afd-verbot')).toHaveLength(2);
  });
});

describe('the dossier page helpers', () => {
  const check = post(1, { feed: 'faktencheck' });
  const byPath = post(2, { url: 'https://correctiv.org/faktencheck/2026/11/01/x/' });
  const research = post(3);

  it('reads a fact check off the feed or the path', () => {
    expect(kindOfPost(check)).toBe('factcheck');
    expect(kindOfPost(byPath)).toBe('factcheck');
    expect(kindOfPost(research)).toBe('research');
    expect(kindsOf([research, byPath])).toEqual(['research', 'factcheck']);
  });

  it('filters by kind and keeps the order', () => {
    const all = [research, check, byPath, post(4)];
    expect(postsOfKind(all, 'factcheck').map((p) => p.id)).toEqual([check.id, byPath.id]);
    expect(postsOfKind(all, 'research').map((p) => p.id)).toEqual([research.id, 'wp-4']);
    expect(postsOfKind([research], 'factcheck')).toEqual([]);
  });

  it('splits the newest for the bento from the rest', () => {
    const { featured, rest } = splitFeatured(posts(5));
    expect(featured).toHaveLength(FEATURED_POSTS);
    expect(rest.map((p) => p.id)).toEqual(['wp-3', 'wp-4']);
    expect(splitFeatured(posts(2))).toEqual({ featured: posts(2), rest: [] });
  });

  it('shares the app link of the dossier', () => {
    expect(dossierShareUrl('afd-verbot')).toBe('correctiv://dossier/afd-verbot');
  });

  it('gives every defined dossier a summary in this demo', () => {
    for (const d of dossiers) expect(d.summary?.length).toBeGreaterThan(20);
  });
});

describe('followedStacks', () => {
  const stack = (id: string) => ({ id }) as import('../src/types/models').DossierStack;
  const all = [stack('a'), stack('b'), stack('c')];

  it('keeps only followed dossiers, in the order they were followed', () => {
    expect(followedStacks(all, ['c', 'a']).map((s) => s.id)).toEqual(['c', 'a']);
  });

  it('skips ids no stack has and gives nothing when nothing is followed', () => {
    expect(followedStacks(all, ['x', 'b']).map((s) => s.id)).toEqual(['b']);
    expect(followedStacks(all, [])).toEqual([]);
  });
});
