import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/wp.service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/services/wp.service')>()),
  fetchWpFeed: vi.fn(),
}));

import { NEWS_FLOOR } from '../src/data/news-floor';
import {
  NEWS_TAG_ID,
  STAGE_MAX_ITEMS,
  datelineOf,
  loadNewsItems,
  nextStageIndex,
  settledStageIndex,
  stageItems,
  stageRuns,
} from '../src/lib/news-stage';
import { formatClockTime } from '../src/lib/format';
import { configurePlatform, createMemoryPlatform } from '../src/ports';
import { clearMemoryCache } from '../src/services/cache.service';
import { fetchWpFeed } from '../src/services/wp.service';
import type { FeedItem } from '../src/types/models';

const item = (n: number): FeedItem => ({
  id: `wp-${n}`,
  feed: 'recherchen',
  title: `Meldung ${n}`,
  url: `https://correctiv.org/${n}/`,
  teaser: '',
  publishedAt: '2026-11-26T14:05:57.000Z',
  categories: [],
});

describe('the dateline', () => {
  // 2026-11-26 is winter time: Berlin is UTC+1.
  const now = Date.parse('2026-11-26T18:00:00.000Z');

  it('is the Berlin time of day for a post from today', () => {
    expect(datelineOf('2026-11-26T06:40:00.000Z', now, 'de')).toBe('07:40');
    expect(datelineOf('2026-11-26T16:19:40.000Z', now, 'de')).toBe('17:19');
  });

  it('is the short date for an earlier day', () => {
    expect(datelineOf('2026-11-23T16:12:59.000Z', now, 'de')).toBe('23. November');
  });

  it('goes by the Berlin day and not the UTC one', () => {
    // 23:30 UTC on the 25th is already 00:30 on the 26th in Berlin.
    expect(datelineOf('2026-11-25T23:30:00.000Z', now, 'de')).toBe('00:30');
    // and 23:30 UTC on the 26th is the 27th there, so a post at 18:00 UTC is yesterday's.
    const late = Date.parse('2026-11-26T23:30:00.000Z');
    expect(datelineOf('2026-11-26T18:00:00.000Z', late, 'de')).toBe('26. November');
  });

  it('is empty for a date nobody can read', () => {
    expect(datelineOf('nope', now, 'de')).toBe('');
  });
});

describe('the time of day', () => {
  it('is the Berlin wall clock time, whatever day it was', () => {
    expect(formatClockTime('2026-11-26T06:40:00.000Z')).toBe('07:40');
    expect(formatClockTime('2026-07-01T06:40:00.000Z')).toBe('08:40');
    expect(formatClockTime('2026-11-25T23:30:00.000Z')).toBe('00:30');
  });

  it('is empty when the item carries no readable time', () => {
    expect(formatClockTime('')).toBe('');
    expect(formatClockTime('nope')).toBe('');
  });
});

describe('the stage index', () => {
  it('wraps round at the end', () => {
    expect(nextStageIndex(0, 3)).toBe(1);
    expect(nextStageIndex(2, 3)).toBe(0);
    expect(nextStageIndex(0, 0)).toBe(0);
  });

  it('reads the item a swipe came to rest on, clamped', () => {
    expect(settledStageIndex(0, 300, 4)).toBe(0);
    expect(settledStageIndex(310, 300, 4)).toBe(1);
    expect(settledStageIndex(5000, 300, 4)).toBe(3);
    expect(settledStageIndex(-40, 300, 4)).toBe(0);
    expect(settledStageIndex(100, 0, 4)).toBe(0);
  });

  it('shows at most the newest five', () => {
    const many = Array.from({ length: 9 }, (_, i) => item(i));
    expect(stageItems(many)).toHaveLength(STAGE_MAX_ITEMS);
    expect(stageItems(many)[0].id).toBe('wp-0');
  });
});

describe('when the clock runs', () => {
  const on = { count: 3, autoPlay: true, reduceMotion: false, focused: true, foreground: true };

  it('runs with several items, motion allowed, on screen', () => {
    expect(stageRuns(on)).toBe(true);
  });

  it.each([
    ['one item', { count: 1 }],
    ['auto-play off', { autoPlay: false }],
    ['Reduce Motion', { reduceMotion: true }],
    ['the screen not focused', { focused: false }],
    ['the app in the background', { foreground: false }],
  ])('stops for %s', (_, change) => {
    expect(stageRuns({ ...on, ...change })).toBe(false);
  });
});

describe('loading the stage', () => {
  beforeEach(() => {
    clearMemoryCache();
    configurePlatform(createMemoryPlatform());
    vi.mocked(fetchWpFeed).mockReset();
  });

  it('asks WordPress for the tag and keeps five', async () => {
    vi.mocked(fetchWpFeed).mockResolvedValueOnce({
      items: Array.from({ length: 7 }, (_, i) => item(i)),
      hasMore: true,
    });
    const got = await loadNewsItems(NEWS_TAG_ID);
    expect(got?.source).toBe('live');
    expect(got?.items).toHaveLength(5);
    expect(vi.mocked(fetchWpFeed)).toHaveBeenCalledWith('recherchen', {
      tagId: NEWS_TAG_ID,
      perPage: 5,
    });
  });

  it('answers the second call from the cache', async () => {
    vi.mocked(fetchWpFeed).mockResolvedValueOnce({ items: [item(1)], hasMore: false });
    await loadNewsItems(NEWS_TAG_ID);
    const again = await loadNewsItems(NEWS_TAG_ID);
    expect(again?.source).toBe('cache');
    expect(vi.mocked(fetchWpFeed)).toHaveBeenCalledTimes(1);
  });

  it('falls to the bundled floor offline, for the default tag only', async () => {
    vi.mocked(fetchWpFeed).mockRejectedValue(new Error('offline'));
    const floor = await loadNewsItems(NEWS_TAG_ID);
    expect(floor?.source).toBe('floor');
    expect(floor?.items.map((i) => i.url)).toEqual(NEWS_FLOOR.map((i) => i.url));
    expect(await loadNewsItems(12345)).toBeNull();
  });

  it('treats an empty answer as nothing', async () => {
    vi.mocked(fetchWpFeed).mockResolvedValue({ items: [], hasMore: false });
    expect(await loadNewsItems(12345)).toBeNull();
  });
});
