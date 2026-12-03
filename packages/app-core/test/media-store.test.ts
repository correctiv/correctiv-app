import { beforeEach, describe, expect, it, vi } from 'vitest';

// The store's only network call for a YouTube channel. Mocked so the cascade can be
// driven per test.
vi.mock('../src/services/rss.service', () => ({ fetchYoutubeFeed: vi.fn() }));

import {
  configurePlatform,
  createEmptyContentBundle,
  createMemoryPlatform,
  resetPlatform,
} from '../src/ports';
import { clearMemoryCache } from '../src/services/cache.service';
import { fetchYoutubeFeed } from '../src/services/rss.service';
import { fetchChannel } from '../src/stores/media';
import { createAppStore, type AppStore } from '../src/stores/store';
import type { Video } from '../src/types/models';

/**
 * A channel's list: fresh cache, network, stale cache, then the host's bundle. The
 * last rung is the one the web target lives on, because a browser cannot read the
 * YouTube feeds at all, and it is invisible in every run that has a network.
 */
const fetchMock = vi.mocked(fetchYoutubeFeed);
let store: AppStore;

function short(id: string): Video {
  return {
    id,
    title: `Clip ${id}`,
    url: `https://www.youtube.com/watch?v=${id}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/oardefault.jpg`,
    publishedAt: '2026-10-15T10:00:00.000Z',
    channel: 'clips',
    source: 'youtube',
    aspectRatio: 9 / 16,
  };
}

function bundling(videos: Partial<Record<string, Video[]>>) {
  configurePlatform({
    ...createMemoryPlatform(),
    content: { ...createEmptyContentBundle(), videos: (channel) => videos[channel] ?? null },
  });
}

beforeEach(() => {
  store = createAppStore();
  fetchMock.mockReset();
  clearMemoryCache();
  resetPlatform();
});

describe('media store', () => {
  it('takes the live list when the feed answers', async () => {
    fetchMock.mockResolvedValue([short('live')]);

    await store.dispatch(fetchChannel('clips'));

    expect(store.getState().media.byKey.clips).toEqual({
      videos: [short('live')],
      status: 'ready',
    });
  });

  it('falls back to the bundled list when the feed fails and nothing is cached', async () => {
    bundling({ clips: [short('bundled')] });
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await store.dispatch(fetchChannel('clips'));

    expect(store.getState().media.byKey.clips).toEqual({
      videos: [short('bundled')],
      status: 'ready',
    });
  });

  it('reports an error when neither the feed, the cache nor the bundle has a list', async () => {
    bundling({ clips: [] });
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await store.dispatch(fetchChannel('clips'));

    expect(store.getState().media.byKey.clips.status).toBe('error');
  });
});
