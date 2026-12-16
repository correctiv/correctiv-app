import { describe, expect, it } from 'vitest';

import { RATING_LABELS } from '../src/articles/rating';
import { clipArticleFor, clipArticles } from '../src/data/clip-articles';

describe('the articles behind clips', () => {
  it('finds an entry by video id and none for an unknown one', () => {
    expect(clipArticleFor(clipArticles[0].videoId)).toBe(clipArticles[0]);
    expect(clipArticleFor('no-such-clip')).toBeUndefined();
  });

  it('names each clip once and carries a known verdict and an address', () => {
    const ids = clipArticles.map((entry) => entry.videoId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of clipArticles) {
      expect(entry.rating in RATING_LABELS).toBe(true);
      expect(entry.url).toMatch(/^https:\/\//);
    }
  });
});
