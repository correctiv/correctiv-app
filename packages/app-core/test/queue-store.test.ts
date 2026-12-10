import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetExclusiveMedia } from '../src/media/exclusive-playback';
import {
  configurePlatform,
  createMemoryPlatform,
  resetPlatform,
  type AudioBackend,
  type PlaybackStatus,
} from '../src/ports';
import { playEpisode, resetAudioController, stop } from '../src/stores/audio';
import { persist, persisted } from '../src/stores/persist';
import {
  PERSISTED_KEYS,
  added,
  cleared,
  isQueued,
  movedDown,
  movedUp,
  nextQueued,
  queueActions,
  removed,
  type QueueState,
} from '../src/stores/queue';
import { createAppStore, type AppStore } from '../src/stores/store';
import type { AudioTrack } from '../src/types/models';

let store: AppStore;
const queue = () => store.getState().queue;
const ids = () => queue().items.map((t) => t.episodeId);

const track = (id: string): AudioTrack => ({
  kind: 'episode',
  title: `Folge ${id}`,
  url: `https://example.org/${id}.mp3`,
  episodeId: id,
});

beforeEach(() => {
  store = createAppStore();
  resetPlatform();
});

describe('queue slice', () => {
  it('starts empty', () => {
    expect(queue().items).toEqual([]);
    expect(nextQueued(queue())).toBeNull();
    expect(isQueued(queue(), 'a')).toBe(false);
  });

  it('appends in order and does not add an episode twice', () => {
    store.dispatch(added(track('a')));
    store.dispatch(added(track('b')));
    store.dispatch(added(track('a')));
    expect(ids()).toEqual(['a', 'b']);
    expect(isQueued(queue(), 'a')).toBe(true);
    expect(nextQueued(queue())?.episodeId).toBe('a');
  });

  it('never queues live radio or a track without an id', () => {
    store.dispatch(added({ kind: 'radio', title: 'Radio', url: 'https://example.org/live' }));
    store.dispatch(added({ kind: 'episode', title: 'No id', url: 'https://example.org/x.mp3' }));
    expect(queue().items).toEqual([]);
  });

  it('removes one episode and ignores an unknown one', () => {
    store.dispatch(added(track('a')));
    store.dispatch(added(track('b')));
    store.dispatch(removed('a'));
    store.dispatch(removed('zzz'));
    expect(ids()).toEqual(['b']);
  });

  it('moves up and down, and leaves the ends where they are', () => {
    for (const id of ['a', 'b', 'c']) store.dispatch(added(track(id)));
    store.dispatch(movedUp('a'));
    expect(ids()).toEqual(['a', 'b', 'c']);
    store.dispatch(movedDown('c'));
    expect(ids()).toEqual(['a', 'b', 'c']);
    store.dispatch(movedUp('c'));
    expect(ids()).toEqual(['a', 'c', 'b']);
    store.dispatch(movedDown('a'));
    expect(ids()).toEqual(['c', 'a', 'b']);
    store.dispatch(movedUp('zzz'));
    expect(ids()).toEqual(['c', 'a', 'b']);
  });

  it('clears', () => {
    store.dispatch(added(track('a')));
    store.dispatch(cleared());
    expect(queue().items).toEqual([]);
  });

  it('drops duplicates, radio and malformed entries from a stored payload', () => {
    store.dispatch(
      queueActions.hydrate({
        items: [
          track('a'),
          track('a'),
          { kind: 'radio', title: 'Radio', url: 'https://example.org/live' },
          { kind: 'episode', title: 'No id', url: 'https://example.org/x.mp3' },
          track('b'),
        ],
      }),
    );
    expect(ids()).toEqual(['a', 'b']);
  });

  it('keeps its state when the payload has no items', () => {
    store.dispatch(added(track('a')));
    store.dispatch(queueActions.hydrate({}));
    expect(ids()).toEqual(['a']);
  });
});

describe('queue persistence', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes the queue and restores the same shape', async () => {
    vi.useFakeTimers();
    const platform = createMemoryPlatform();
    configurePlatform(platform);
    await persist(store, [persisted<QueueState>('queue', PERSISTED_KEYS, queueActions.hydrate)]);
    store.dispatch(added(track('a')));
    store.dispatch(added(track('b')));
    await vi.advanceTimersByTimeAsync(300);

    const again = createAppStore();
    await persist(again, [persisted<QueueState>('queue', PERSISTED_KEYS, queueActions.hydrate)]);
    expect(again.getState().queue.items).toEqual([track('a'), track('b')]);
  });
});

describe('advancing on finish', () => {
  let loaded: string[];
  let emit: (partial: Partial<PlaybackStatus>) => void;

  beforeEach(() => {
    loaded = [];
    resetExclusiveMedia();
    resetAudioController();
    let listener: ((status: PlaybackStatus) => void) | null = null;
    const base: PlaybackStatus = {
      playing: false,
      loaded: true,
      buffering: false,
      positionSec: 0,
      durationSec: 100,
      finished: false,
      live: false,
      error: null,
    };
    emit = (partial) => listener?.({ ...base, ...partial });
    const backend: AudioBackend = {
      load: (url) => {
        loaded.push(url);
        return Promise.resolve();
      },
      play: () => {},
      pause: () => {},
      seekTo: () => Promise.resolve(),
      setRate: () => {},
      release: () => {},
      onStatus: (next) => {
        listener = next;
      },
    };
    configurePlatform({ ...createMemoryPlatform(), audio: backend });
  });

  afterEach(() => {
    store.dispatch(stop());
    resetAudioController();
  });

  it('starts the next queued track, which then leaves the queue', async () => {
    await store.dispatch(playEpisode(track('a')));
    store.dispatch(added(track('b')));
    store.dispatch(added(track('c')));
    emit({ finished: true });
    await vi.waitFor(() => expect(loaded).toHaveLength(2));
    expect(store.getState().audio.track?.episodeId).toBe('b');
    expect(ids()).toEqual(['c']);
  });

  it('keeps today’s behaviour with an empty queue', async () => {
    await store.dispatch(playEpisode(track('a')));
    emit({ finished: true });
    expect(loaded).toHaveLength(1);
    expect(store.getState().audio).toMatchObject({ status: 'paused', positionSec: 0 });
    expect(store.getState().audio.track?.episodeId).toBe('a');
  });
});
