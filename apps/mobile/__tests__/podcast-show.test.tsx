import type { PodcastSeries } from '@correctiv/app-core/data/podcasts';

import { PodcastShow } from '@/components/media/PodcastShow';

import { findPressable, press, render, renderedText } from './support/rendering';

/**
 * The episode button in a podcast block shows the length and not a verb, so its
 * accessible name has to start with that length: voice control finds a button by the
 * words on it, and "8 Min." must reach the same button a screen reader calls "play".
 */

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

let mockStatus: 'off' | 'playing' | 'paused' = 'off';
jest.mock('@/lib/audio/player', () => ({
  togglePlay: jest.fn(),
  addToQueue: jest.fn(),
  removeFromQueue: jest.fn(),
}));
jest.mock('@/lib/audio/useAudio', () => ({
  useEpisodeStatus: () => mockStatus,
  useIsQueued: () => false,
}));

const SERIES: PodcastSeries = {
  id: 'pausenbrot',
  title: 'Pausenbrot',
  publisher: 'Salon5',
  description: 'Der Nachrichten-Snack.',
  imageUrl: null,
  episodes: [
    {
      id: 'e1',
      title: 'Erste Folge',
      date: '2026-06-11T06:00:00.000Z',
      durationLabel: '8 Min.',
      audio: 'https://example.org/1.mp3',
    },
  ],
};

const show = (onPlay = jest.fn()) =>
  render(<PodcastShow series={SERIES} onPlay={onPlay} onOpen={jest.fn()} />);

describe('the episode button in a podcast block', () => {
  afterEach(() => {
    mockStatus = 'off';
    jest.clearAllMocks();
  });

  it('starts its accessible name with the length it shows', () => {
    const onPlay = jest.fn();
    const tree = show(onPlay);
    expect(renderedText(tree)).toContain('8 Min.');
    press(tree, '8 Min., Erste Folge abspielen');
    expect(onPlay).toHaveBeenCalledWith(SERIES, SERIES.episodes[0]);
  });

  it('carries the visible word while the episode plays', () => {
    mockStatus = 'playing';
    const tree = show();
    expect(renderedText(tree)).toContain('Pausieren');
    expect(findPressable(tree, 'Erste Folge pausieren')).toBeTruthy();
  });
});
