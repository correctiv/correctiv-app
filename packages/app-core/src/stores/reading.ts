import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { FeedsState } from './feeds';

/**
 * What the reader has read, and what is new to them since they last came.
 *
 * Two states the design gives every teaser: a read one is drawn at half strength, and a
 * new one lights up once and then looks like any other. Neither is a record of its own
 * that the newsroom keeps; both are this phone's memory, which is why they live in a
 * slice and not in a feed.
 */
export interface ReadingState {
  /** Addresses opened in the reader, the most recent first, at most `READ_LIMIT`. */
  read: string[];
  /** When the current visit began. Persisted, so the next start knows the last one. */
  visitedAt: string | null;
  /**
   * When the PREVIOUS visit began: what is newer than this is new. Not persisted, because
   * it is this visit's own baseline, and `null` until a visit has started or on the very
   * first one, where nothing is new because everything would be.
   */
  since: string | null;
}

/**
 * How many read addresses are kept. Enough for months of reading, and the oldest fall
 * off, because a teaser for an article read a year ago is not on any screen.
 */
export const READ_LIMIT = 500;

/** The keys `persist` writes. `since` is left out on purpose, see the field. */
export const PERSISTED_KEYS = ['read', 'visitedAt'] satisfies Array<keyof ReadingState>;

const initialState: ReadingState = { read: [], visitedAt: null, since: null };

/** Pure selector — see the note in stores/interests.ts for why not part of the slice. */
export function isRead(state: ReadingState, url: string): boolean {
  return state.read.includes(url);
}

/**
 * Whether something published at `publishedAt` is new on this visit.
 *
 * Compared as instants rather than as strings, because a feed writes its offset and the
 * slice writes UTC, and the two spell the same moment differently.
 */
export function isNew(state: ReadingState, publishedAt: string | null | undefined): boolean {
  if (state.since === null || !publishedAt) return false;
  const published = Date.parse(publishedAt);
  return Number.isFinite(published) && published > Date.parse(state.since);
}

/**
 * How many of `items` are new and still unread, each address counted once: the number
 * the top of Home prints. An item opened during the visit is no longer news to its
 * reader, so the count goes down as they read.
 */
export function countNew(
  state: ReadingState,
  items: readonly { url: string; publishedAt?: string | null }[],
): number {
  const counted = new Set<string>();
  for (const item of items) {
    if (isNew(state, item.publishedAt) && !isRead(state, item.url)) counted.add(item.url);
  }
  return counted.size;
}

/**
 * How many articles in any loaded feed are new and unread: the number under the date at
 * the top of Home. Every feed counts, so an article that appears in two of them is still
 * one article, and no feed is fetched for the count.
 *
 * Memoised on the two inputs, because the header subscribes to it and the store
 * dispatches far more often than a feed lands or an article is opened.
 */
export const selectNewArticleCount = createSelector(
  [
    (s: { reading: ReadingState; feeds: FeedsState }) => s.reading,
    (s: { reading: ReadingState; feeds: FeedsState }) => s.feeds.byKey,
  ],
  (reading, byKey) =>
    countNew(
      reading,
      Object.values(byKey).flatMap((feed) => feed.items),
    ),
);

const slice = createSlice({
  name: 'reading',
  initialState,
  reducers: {
    /** Moves the address to the front, so the limit drops the longest unread ones first. */
    markRead(state, action: PayloadAction<string>) {
      const url = action.payload;
      if (!url) return;
      state.read = [url, ...state.read.filter((u) => u !== url)].slice(0, READ_LIMIT);
    },

    /**
     * Begins a visit at `now`: the last visit's start becomes the baseline of what is new,
     * and `now` the start the next visit compares with. Called once, after hydration.
     */
    visitStarted(state, action: PayloadAction<string>) {
      state.since = state.visitedAt;
      state.visitedAt = action.payload;
    },

    /** Applied by persist() at startup — see stores/persist.ts. */
    hydrate(state, action: PayloadAction<Partial<ReadingState>>) {
      Object.assign(state, action.payload);
    },
  },
});

export const readingReducer = slice.reducer;
export const readingActions = slice.actions;
export const { markRead, visitStarted } = slice.actions;
