import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchWpTermPosts } from '../src/services/wp.service';

const body = [
  {
    id: 1,
    date_gmt: '2026-11-27T09:00:00',
    link: 'https://correctiv.org/a/',
    title: { rendered: 'A' },
    cvui_featured_image: { list: { url: 'https://correctiv.org/a.jpg' } },
    cvui_categories: [{ slug: 'faktencheck', name: 'Faktencheck' }],
  },
  { id: 2, date_gmt: '2026-11-26T09:00:00', title: { rendered: 'no link' } },
];

function answer(payload: unknown, total: string | null) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      text: async () => JSON.stringify(payload),
      headers: new Headers(total === null ? {} : { 'X-WP-Total': total }),
    })),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('the posts under one term', () => {
  it('reads the total from the header and buckets each post into its feed', async () => {
    answer(body, '27');
    const got = await fetchWpTermPosts({ taxonomy: 'categories', id: 796 }, 6);
    expect(got.total).toBe(27);
    expect(got.items).toHaveLength(1);
    expect(got.items[0].feed).toBe('faktencheck');
    expect(got.items[0].imageUrl).toBe('https://correctiv.org/a.jpg');
    const url = String(vi.mocked(fetch).mock.calls[0][0]);
    expect(url).toContain('categories=796');
    expect(url).toContain('per_page=6');
  });

  it('asks a tag by `tags`', async () => {
    answer(body, null);
    const got = await fetchWpTermPosts({ taxonomy: 'tags', id: 1871 }, 6);
    expect(got.total).toBeNull();
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toContain('tags=1871');
  });

  it('is empty for an error object', async () => {
    answer({ code: 'rest_invalid_param' }, null);
    expect(await fetchWpTermPosts({ taxonomy: 'tags', id: 1 }, 6)).toEqual({
      items: [],
      total: null,
    });
  });
});
