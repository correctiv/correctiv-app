import { describe, expect, it } from 'vitest';

import {
  PODCAST_CHANNELS,
  PODCAST_COLOURS,
  PODCAST_FALLBACK_COLOURS,
  podcastColours,
} from '../src/data/feeds.config';

function channel(hex: string, at: number): number {
  const v = parseInt(hex.slice(1), 16);
  const c = ((v >> (16 - 8 * at)) & 255) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
}

/** WCAG contrast of white text on `hex`. */
function whiteOn(hex: string): number {
  return 1.05 / (luminance(hex) + 0.05);
}

describe('podcast colours', () => {
  it('has a pair for every channel', () => {
    for (const handle of PODCAST_CHANNELS) {
      expect(PODCAST_COLOURS[handle]).toHaveLength(2);
    }
  });

  it('falls back to the neutral pair for an unknown show', () => {
    expect(podcastColours('nobody')).toBe(PODCAST_FALLBACK_COLOURS);
  });

  // The title is large text and the episode count small, so both are held to 4.5.
  it('keeps white text at WCAG AA on both ends of every pair, the fallback included', () => {
    const pairs = [...Object.entries(PODCAST_COLOURS), ['fallback', PODCAST_FALLBACK_COLOURS]] as [
      string,
      readonly [string, string],
    ][];
    const failing = pairs.flatMap(([name, [top, bottom]]) => [
      ...(whiteOn(top) < 4.5 ? [`${name} top ${top}`] : []),
      ...(whiteOn(bottom) < 4.5 ? [`${name} bottom ${bottom}`] : []),
    ]);
    expect(failing).toEqual([]);
  });
});
