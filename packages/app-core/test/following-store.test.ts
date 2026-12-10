import { beforeEach, describe, expect, it, vi } from 'vitest';

import { configurePlatform, createMemoryPlatform, resetPlatform } from '../src/ports';
import {
  PERSISTED_KEYS,
  followingActions,
  isFollowing,
  toggleFollowing,
  type FollowingState,
} from '../src/stores/following';
import { persist, persisted } from '../src/stores/persist';
import { createAppStore, type AppStore } from '../src/stores/store';

let store: AppStore;
const following = () => store.getState().following;

beforeEach(() => {
  store = createAppStore();
  resetPlatform();
});

describe('following slice', () => {
  it('starts with nothing followed', () => {
    expect(following().dossiers).toEqual([]);
    expect(isFollowing(following(), 'afd-verbot')).toBe(false);
  });

  it('follows, putting the newest follow first, and unfollows on the second toggle', () => {
    store.dispatch(toggleFollowing('afd-verbot'));
    store.dispatch(toggleFollowing('kampf-um-wasser'));
    expect(following().dossiers).toEqual(['kampf-um-wasser', 'afd-verbot']);
    expect(isFollowing(following(), 'afd-verbot')).toBe(true);
    store.dispatch(toggleFollowing('afd-verbot'));
    expect(following().dossiers).toEqual(['kampf-um-wasser']);
    expect(isFollowing(following(), 'afd-verbot')).toBe(false);
  });

  it('ignores an empty id', () => {
    store.dispatch(toggleFollowing(''));
    expect(following().dossiers).toEqual([]);
  });

  it('drops every copy of a duplicate from an older payload', () => {
    store.dispatch(followingActions.hydrate({ dossiers: ['a', 'b', 'a'] }));
    store.dispatch(toggleFollowing('a'));
    expect(following().dossiers).toEqual(['b']);
  });
});

describe('following persistence', () => {
  it('writes the followed ids and restores them', async () => {
    vi.useFakeTimers();
    const platform = createMemoryPlatform();
    configurePlatform(platform);
    await persist(store, [
      persisted<FollowingState>('following', PERSISTED_KEYS, followingActions.hydrate),
    ]);
    store.dispatch(toggleFollowing('afd-verbot'));
    await vi.advanceTimersByTimeAsync(300);

    const again = createAppStore();
    await persist(again, [
      persisted<FollowingState>('following', PERSISTED_KEYS, followingActions.hydrate),
    ]);
    expect(again.getState().following.dossiers).toEqual(['afd-verbot']);
    vi.useRealTimers();
  });
});
