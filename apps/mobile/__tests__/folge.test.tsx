import { act } from 'react-test-renderer';

import type { PodcastSeries } from '@correctiv/app-core/data/podcasts';

/**
 * The episode page: what it prints, what it leaves out, and what it says for an
 * address no episode answers.
 */

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
  Stack: { Screen: () => null },
}));
jest.mock('@/lib/audio/player', () => ({
  playEpisode: jest.fn(() => Promise.resolve()),
  togglePlay: jest.fn(),
  addToQueue: jest.fn(),
  removeFromQueue: jest.fn(),
}));
jest.mock('@/lib/audio/useAudio', () => ({
  useEpisodeStatus: () => 'off',
  useIsQueued: () => false,
}));

import { router, useLocalSearchParams } from 'expo-router';

import { loaded } from '@correctiv/app-core/stores/podcasts';
import { resetStore } from '@correctiv/app-core/stores/store';

import FolgeScreen from '@/app/folge';
import { coreStore } from '@/lib/store/core';

import { findPressable, press, render, renderedText } from './support/rendering';

const paramsMock = useLocalSearchParams as unknown as jest.Mock;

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
      durationLabel: '9 Min.',
      audio: 'https://example.org/1.mp3',
      link: 'https://example.org/1',
    },
    {
      id: 'e2',
      title: 'Zweite Folge',
      date: '2026-06-10T06:00:00.000Z',
      durationLabel: '8 Min.',
      audio: 'https://example.org/2.mp3',
    },
    {
      id: 'e3',
      title: 'Dritte Folge',
      date: '2026-06-09T06:00:00.000Z',
      durationLabel: '7 Min.',
      audio: 'https://example.org/3.mp3',
    },
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
  paramsMock.mockReturnValue({ series: 'pausenbrot', episode: 'e1' });
  act(() => {
    coreStore.dispatch(resetStore());
    coreStore.dispatch(loaded({ series: [SERIES], status: 'ready' }));
  });
});

describe('the episode page', () => {
  it('prints the kicker, the title and the date with the length', () => {
    const text = renderedText(render(<FolgeScreen />));
    expect(text).toContain('Pausenbrot');
    expect(text).toContain('Erste Folge');
    expect(text).toContain('11.06.2026 · 9 Min.');
    expect(text).toContain('Abspielen');
  });

  it('offers sharing only for an episode with a link', () => {
    expect(renderedText(render(<FolgeScreen />))).toContain('Teilen');
    paramsMock.mockReturnValue({ series: 'pausenbrot', episode: 'e2' });
    expect(renderedText(render(<FolgeScreen />))).not.toContain('Teilen');
  });

  it('lists the other episodes under "Mehr in Audio" and not the current one', () => {
    const tree = render(<FolgeScreen />);
    const text = renderedText(tree);
    expect(text).toContain('Mehr in Audio');
    expect(text).toContain('Zweite Folge');
    expect(text).toContain('Dritte Folge');
    expect(text.match(/Erste Folge/g)).toHaveLength(1);
    press(tree, 'Folge Zweite Folge öffnen');
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/folge',
      params: { series: 'pausenbrot', episode: 'e2' },
    });
  });

  it('answers an unknown episode in place', () => {
    paramsMock.mockReturnValue({ series: 'pausenbrot', episode: 'nope' });
    const text = renderedText(render(<FolgeScreen />));
    expect(text).toContain('Diese Folge gibt es nicht');
    expect(text).toContain('Unbekannte Kennung „nope“.');
  });

  it('answers an address with no parameters', () => {
    paramsMock.mockReturnValue({});
    expect(renderedText(render(<FolgeScreen />))).toContain('Es wurde keine Kennung übergeben.');
  });

  it('has the queue button beside the play button', () => {
    const tree = render(<FolgeScreen />);
    expect(findPressable(tree, 'Erste Folge zur Warteschlange hinzufügen')).toBeTruthy();
  });
});

describe('follow and save', () => {
  it('follows the show from the episode page and shows the state', () => {
    const tree = render(<FolgeScreen />);
    press(tree, 'Pausenbrot folgen');
    expect(coreStore.getState().following.shows).toEqual(['pausenbrot']);
    expect(renderedText(tree)).toContain('Gefolgt');
  });

  it('saves the episode and takes it out again', () => {
    const tree = render(<FolgeScreen />);
    press(tree, 'Erste Folge merken');
    expect(coreStore.getState().savedEpisodes.items).toMatchObject([
      { seriesId: 'pausenbrot', episodeId: 'e1', title: 'Erste Folge' },
    ]);
    press(tree, 'Erste Folge aus dem Merkzettel entfernen');
    expect(coreStore.getState().savedEpisodes.items).toEqual([]);
  });
});
