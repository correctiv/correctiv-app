import { beforeEach, describe, expect, it, vi } from 'vitest';

import { configurePlatform, createMemoryPlatform, resetPlatform } from '../src/ports';
import { persist, persisted } from '../src/stores/persist';
import {
  PERSISTED_KEYS,
  READ_LIMIT,
  countNew,
  isNew,
  isRead,
  markRead,
  readingActions,
  selectNewArticleCount,
  visitStarted,
  type ReadingState,
} from '../src/stores/reading';
import { createAppStore, type AppStore } from '../src/stores/store';

let store: AppStore;
const reading = () => store.getState().reading;

beforeEach(() => {
  store = createAppStore();
  resetPlatform();
});

describe('reading slice', () => {
  it('marks an address read once, most recent first', () => {
    store.dispatch(markRead('https://correctiv.org/a/'));
    store.dispatch(markRead('https://correctiv.org/b/'));
    store.dispatch(markRead('https://correctiv.org/a/'));
    expect(reading().read).toEqual(['https://correctiv.org/a/', 'https://correctiv.org/b/']);
    expect(isRead(reading(), 'https://correctiv.org/b/')).toBe(true);
    expect(isRead(reading(), 'https://correctiv.org/c/')).toBe(false);
  });

  it('ignores an empty address', () => {
    store.dispatch(markRead(''));
    expect(reading().read).toEqual([]);
  });

  it('keeps at most READ_LIMIT addresses and drops the oldest', () => {
    for (let i = 0; i <= READ_LIMIT; i++) store.dispatch(markRead(`https://correctiv.org/${i}/`));
    expect(reading().read).toHaveLength(READ_LIMIT);
    expect(isRead(reading(), 'https://correctiv.org/0/')).toBe(false);
    expect(reading().read[0]).toBe(`https://correctiv.org/${READ_LIMIT}/`);
  });
});

describe('what is new', () => {
  it('nothing is new on the very first visit', () => {
    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    expect(isNew(reading(), '2026-11-24T05:59:00.000Z')).toBe(false);
    expect(isNew(reading(), '2026-11-24T06:30:00.000Z')).toBe(false);
  });

  it('is what was published after the last visit began', () => {
    store.dispatch(visitStarted('2026-11-23T18:00:00.000Z'));
    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    expect(reading().since).toBe('2026-11-23T18:00:00.000Z');
    expect(isNew(reading(), '2026-11-23T17:00:00.000Z')).toBe(false);
    expect(isNew(reading(), '2026-11-24T05:00:00.000Z')).toBe(true);
  });

  it('compares instants, not spellings', () => {
    store.dispatch(visitStarted('2026-11-24T05:00:00.000Z'));
    store.dispatch(visitStarted('2026-11-24T08:00:00.000Z'));
    // 06:30 in Berlin is 05:30 UTC: after the baseline, though the string sorts before it.
    expect(isNew(reading(), '2026-11-24T06:30:00+01:00')).toBe(true);
    expect(isNew(reading(), '2026-11-24T05:30:00+01:00')).toBe(false);
  });

  it('is never a missing or unreadable date', () => {
    store.dispatch(visitStarted('2026-11-23T18:00:00.000Z'));
    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    expect(isNew(reading(), null)).toBe(false);
    expect(isNew(reading(), undefined)).toBe(false);
    expect(isNew(reading(), 'gestern')).toBe(false);
  });

  it('counts new and unread items once each', () => {
    store.dispatch(visitStarted('2026-11-23T18:00:00.000Z'));
    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    const items = [
      {
        url: 'https://correctiv.org/a/',
        publishedAt: '2026-11-24T05:00:00.000Z',
      },
      {
        url: 'https://correctiv.org/a/',
        publishedAt: '2026-11-24T05:00:00.000Z',
      },
      {
        url: 'https://correctiv.org/b/',
        publishedAt: '2026-11-24T04:00:00.000Z',
      },
      {
        url: 'https://correctiv.org/c/',
        publishedAt: '2026-11-22T04:00:00.000Z',
      },
      { url: 'https://correctiv.org/d/', publishedAt: null },
    ];
    expect(countNew(reading(), items)).toBe(2);
    store.dispatch(markRead('https://correctiv.org/b/'));
    expect(countNew(reading(), items)).toBe(1);
  });
});

describe('the count at the top of Home', () => {
  it('counts every loaded feed, each article once', () => {
    store.dispatch(visitStarted('2026-11-23T18:00:00.000Z'));
    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    const state = store.getState();
    const item = (url: string, publishedAt: string) =>
      ({ ...state.feeds.byKey.recherchen, items: [{ url, publishedAt }] }) as never;
    const withFeeds = {
      ...state,
      feeds: {
        byKey: {
          ...state.feeds.byKey,
          recherchen: item('https://correctiv.org/a/', '2026-11-24T05:00:00.000Z'),
          faktencheck: item('https://correctiv.org/a/', '2026-11-24T05:00:00.000Z'),
        },
      },
    };
    expect(selectNewArticleCount(state)).toBe(0);
    expect(selectNewArticleCount(withFeeds)).toBe(1);
  });
});

describe('reading persistence', () => {
  it('writes what was read and when the visit began, never the baseline', async () => {
    vi.useFakeTimers();
    const platform = createMemoryPlatform();
    configurePlatform(platform);
    await persist(store, [
      persisted<ReadingState>('reading', PERSISTED_KEYS, readingActions.hydrate),
    ]);

    store.dispatch(visitStarted('2026-11-23T18:00:00.000Z'));
    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    store.dispatch(markRead('https://correctiv.org/a/'));
    await vi.advanceTimersByTimeAsync(300);

    const written = JSON.parse((await platform.keyValue.getString('store.reading')) ?? '{}');
    expect(written).toEqual({
      read: ['https://correctiv.org/a/'],
      visitedAt: '2026-11-24T06:00:00.000Z',
    });
    vi.useRealTimers();
  });

  it('a restart makes the last visit the baseline', async () => {
    const platform = createMemoryPlatform();
    await platform.keyValue.setString(
      'store.reading',
      JSON.stringify({ read: [], visitedAt: '2026-11-23T18:00:00.000Z' }),
    );
    configurePlatform(platform);
    await persist(store, [
      persisted<ReadingState>('reading', PERSISTED_KEYS, readingActions.hydrate),
    ]);

    store.dispatch(visitStarted('2026-11-24T06:00:00.000Z'));
    expect(reading().since).toBe('2026-11-23T18:00:00.000Z');
  });
});
