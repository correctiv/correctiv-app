import { NEWS_FLOOR } from '../data/news-floor';
import { getCached, getStale, setCached } from '../services/cache.service';
import { fetchWpFeed } from '../services/wp.service';
import type { Locale } from '../stores/settings';
import type { FeedItem } from '../types/models';
import { berlinCalendarDate, berlinWallClock, type Instant } from './berlin-time';
import { formatDateShort } from './format';

/**
 * The news stage: CORRECTIV's newest short posts, one at a time.
 *
 * "Short" is an editorial label and not a length: the newsroom files them under the
 * WordPress tag „Nachrichten“, about one or two a week. `tags=2316` is read live (the
 * REST API answers a browser's `Origin`), and the category feed `kurzmeldungen` it
 * replaces ended in 2024.
 */

/** The tag „Nachrichten“ (slug `nachrichten`, read off `wp/v2/tags` on 2026-12-03). */
export const NEWS_TAG_ID = 2316;

/** How long one item stays, and the most the stage cycles through. */
export const STAGE_MS = 5000;
export const STAGE_MAX_ITEMS = 5;

const CACHE_NS = 'news';
const TTL_MS = 15 * 60 * 1000;

/**
 * The Berlin time of day a post came out, `HH:MM`, or an empty string when the date cannot
 * be read, so a row without a usable timestamp shows no time rather than a made-up one.
 */
export function timeOfDay(publishedAt: string): string {
  const at = Date.parse(publishedAt);
  if (Number.isNaN(at)) return '';
  const { minute } = berlinWallClock(at);
  const hh = String(Math.floor(minute / 60)).padStart(2, '0');
  const mm = String(minute % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * The time of day when the post came out today in Berlin, the short date otherwise.
 *
 * "Today" is Berlin's day, which is the newsroom's and not the device's: a reader east of
 * Berlin would otherwise see a post as yesterday's while it is still the evening there.
 */
export function datelineOf(publishedAt: string, now: Instant, locale: Locale): string {
  const at = Date.parse(publishedAt);
  if (Number.isNaN(at)) return '';
  if (berlinWallClock(at).date === berlinWallClock(now).date) return timeOfDay(publishedAt);
  return formatDateShort(berlinCalendarDate(at), locale);
}

/** The item after `index`, wrapping round. */
export function nextStageIndex(index: number, count: number): number {
  return count <= 0 ? 0 : (index + 1) % count;
}

/** The item a horizontal offset rests on, clamped to the items there are. */
export function settledStageIndex(offsetX: number, width: number, count: number): number {
  if (count <= 0 || width <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(offsetX / width)));
}

/**
 * Whether the clock runs: more than one item to move to, the document and the reader both
 * allow motion, and the stage is on screen in the foreground.
 */
export function stageRuns(state: {
  readonly count: number;
  readonly autoPlay: boolean;
  readonly reduceMotion: boolean;
  readonly focused: boolean;
  readonly foreground: boolean;
}): boolean {
  return (
    state.count > 1 && state.autoPlay && !state.reduceMotion && state.focused && state.foreground
  );
}

/** The items the stage draws: the newest `STAGE_MAX_ITEMS`. */
export function stageItems(items: readonly FeedItem[]): FeedItem[] {
  return items.slice(0, STAGE_MAX_ITEMS);
}

export interface NewsStageItems {
  readonly items: FeedItem[];
  readonly source: 'live' | 'cache' | 'floor';
}

/**
 * The stage's items for a tag: fresh cache, then WordPress, then whatever the cache still
 * holds, then the bundled floor, which only exists for the default tag.
 *
 * `null` when none of them has anything, so the section draws nothing rather than a hole.
 * Never throws: a broken cache or an offline phone is a floor, not an error screen.
 */
export async function loadNewsItems(tagId: number | null): Promise<NewsStageItems | null> {
  const key = tagId === null ? 'all' : `tag-${tagId}`;
  const keep = (items: FeedItem[] | null | undefined) =>
    Array.isArray(items) && items.length > 0 ? stageItems(items) : null;
  try {
    const cached = keep(await getCached<FeedItem[]>(CACHE_NS, key, TTL_MS));
    if (cached) return { items: cached, source: 'cache' };
  } catch {
    // a cache that cannot be read is a miss
  }
  try {
    const { items } = await fetchWpFeed('recherchen', {
      ...(tagId === null ? {} : { tagId }),
      perPage: STAGE_MAX_ITEMS,
    });
    const live = keep(items);
    if (live) {
      await setCached(CACHE_NS, key, live).catch(() => undefined);
      return { items: live, source: 'live' };
    }
  } catch {
    // offline, or WordPress is down: fall through
  }
  try {
    const stale = keep(await getStale<FeedItem[]>(CACHE_NS, key));
    if (stale) return { items: stale, source: 'cache' };
  } catch {
    // as above
  }
  return tagId === NEWS_TAG_ID ? { items: stageItems(NEWS_FLOOR), source: 'floor' } : null;
}
