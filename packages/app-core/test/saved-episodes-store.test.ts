import { beforeEach, describe, expect, it, vi } from 'vitest';

import { configurePlatform, createMemoryPlatform, resetPlatform } from '../src/ports';
import { persist, persisted } from '../src/stores/persist';
import {
  PERSISTED_KEYS,
  isEpisodeSaved,
  savedEpisodesActions,
  type SavedEpisode,
  type SavedEpisodesState,
} from '../src/stores/savedEpisodes';
import {
  PERSISTED_KEYS as FOLLOWING_KEYS,
  followedShowsFirst,
  followingActions,
  isFollowingShow,
  toggleFollowingShow,
  type FollowingState,
} from '../src/stores/following';
import { savedArticlesActions, type SavedArticlesState } from '../src/stores/savedArticles';
import { createAppStore, type AppStore } from '../src/stores/store';

let store: AppStore;
const saved = () => store.getState().savedEpisodes;
const following = () => store.getState().following;

const EPISODE: SavedEpisode = {
  seriesId: 'pausenbrot',
  episodeId: 'e1',
  title: 'Erste Folge',
  seriesTitle: 'Pausenbrot',
  savedAt: '2026-12-16T10:00:00.000Z',
};

beforeEach(() => {
  store = createAppStore();
  resetPlatform();
});

describe('savedEpisodes slice', () => {
  it('saves, then unsaves on the second toggle', () => {
    store.dispatch(savedEpisodesActions.toggle(EPISODE));
    expect(isEpisodeSaved(saved(), 'pausenbrot', 'e1')).toBe(true);
    store.dispatch(savedEpisodesActions.toggle(EPISODE));
    expect(isEpisodeSaved(saved(), 'pausenbrot', 'e1')).toBe(false);
  });

  it('keys an episode by show and episode id', () => {
    store.dispatch(savedEpisodesActions.toggle(EPISODE));
    expect(isEpisodeSaved(saved(), 'other', 'e1')).toBe(false);
  });

  it('puts the newest first and removes only the named episode', () => {
    store.dispatch(savedEpisodesActions.toggle(EPISODE));
    store.dispatch(savedEpisodesActions.toggle({ ...EPISODE, episodeId: 'e2' }));
    expect(saved().items.map((e) => e.episodeId)).toEqual(['e2', 'e1']);
    store.dispatch(savedEpisodesActions.remove({ seriesId: 'pausenbrot', episodeId: 'e2' }));
    expect(saved().items.map((e) => e.episodeId)).toEqual(['e1']);
  });
});

describe('followed shows', () => {
  it('follows newest first and unfollows on the second toggle', () => {
    store.dispatch(toggleFollowingShow('pausenbrot'));
    store.dispatch(toggleFollowingShow('akte'));
    expect(following().shows).toEqual(['akte', 'pausenbrot']);
    expect(isFollowingShow(following(), 'akte')).toBe(true);
    store.dispatch(toggleFollowingShow('akte'));
    expect(following().shows).toEqual(['pausenbrot']);
  });

  it('puts followed shows first and keeps the library order inside both halves', () => {
    const shows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    expect(followedShowsFirst(following().shows, shows).map((s) => s.id)).toEqual([
      'a',
      'b',
      'c',
      'd',
    ]);
    store.dispatch(toggleFollowingShow('d'));
    store.dispatch(toggleFollowingShow('b'));
    expect(followedShowsFirst(following().shows, shows).map((s) => s.id)).toEqual([
      'b',
      'd',
      'a',
      'c',
    ]);
  });

  it('ignores an empty id and keeps dossiers apart', () => {
    store.dispatch(toggleFollowingShow(''));
    expect(following().shows).toEqual([]);
    store.dispatch(toggleFollowingShow('x'));
    expect(following().dossiers).toEqual([]);
  });
});

describe('persistence and migration', () => {
  it('loads a payload written before shows existed, keeping dossiers and an empty shows list', async () => {
    const platform = createMemoryPlatform();
    configurePlatform(platform);
    await platform.keyValue.setString('store.following', JSON.stringify({ dossiers: ['afd'] }));
    await persist(store, [
      persisted<FollowingState>('following', FOLLOWING_KEYS, followingActions.hydrate),
    ]);
    expect(following()).toEqual({ dossiers: ['afd'], shows: [] });
  });

  it('loads saved articles unchanged while savedEpisodes starts empty', async () => {
    const platform = createMemoryPlatform();
    configurePlatform(platform);
    const items = [
      { url: 'https://correctiv.org/a/', title: 'A', kicker: null, rating: null, savedAt: 'x' },
    ];
    await platform.keyValue.setString('store.savedArticles', JSON.stringify({ items }));
    await persist(store, [
      persisted<SavedArticlesState>('savedArticles', ['items'], savedArticlesActions.hydrate),
      persisted<SavedEpisodesState>('savedEpisodes', PERSISTED_KEYS, savedEpisodesActions.hydrate),
    ]);
    expect(store.getState().savedArticles.items).toEqual(items);
    expect(saved().items).toEqual([]);
  });

  it('writes shows and saved episodes and restores them', async () => {
    vi.useFakeTimers();
    configurePlatform(createMemoryPlatform());
    const slices = [
      persisted<FollowingState>('following', FOLLOWING_KEYS, followingActions.hydrate),
      persisted<SavedEpisodesState>('savedEpisodes', PERSISTED_KEYS, savedEpisodesActions.hydrate),
    ];
    await persist(store, slices);
    store.dispatch(toggleFollowingShow('pausenbrot'));
    store.dispatch(savedEpisodesActions.toggle(EPISODE));
    await vi.advanceTimersByTimeAsync(300);

    const again = createAppStore();
    await persist(again, slices);
    expect(again.getState().following.shows).toEqual(['pausenbrot']);
    expect(again.getState().savedEpisodes.items).toEqual([EPISODE]);
    vi.useRealTimers();
  });
});
