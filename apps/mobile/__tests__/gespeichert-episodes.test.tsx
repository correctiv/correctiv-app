import { act } from 'react-test-renderer';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
  Stack: { Screen: () => null },
}));

import { router } from 'expo-router';

import { resetStore } from '@correctiv/app-core/stores/store';

import GespeichertScreen from '@/app/gespeichert';
import { coreActions, coreStore } from '@/lib/store/core';

import { press, render, renderedText } from './support/rendering';

beforeEach(() => {
  jest.clearAllMocks();
  act(() => {
    coreStore.dispatch(resetStore());
  });
});

describe('the saved list with episodes', () => {
  it('opens a saved episode on the episode page', () => {
    act(() => {
      coreActions.savedEpisodes.toggle({
        seriesId: 'pausenbrot',
        episodeId: 'e1',
        title: 'Erste Folge',
        seriesTitle: 'Pausenbrot',
        savedAt: '2026-12-16T10:00:00.000Z',
      });
    });
    const tree = render(<GespeichertScreen />);
    expect(renderedText(tree)).toContain('Erste Folge');
    press(tree, 'Erste Folge');
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/folge',
      params: { series: 'pausenbrot', episode: 'e1' },
    });
  });

  it('removes a saved episode', () => {
    act(() => {
      coreActions.savedEpisodes.toggle({
        seriesId: 'pausenbrot',
        episodeId: 'e1',
        title: 'Erste Folge',
        seriesTitle: 'Pausenbrot',
        savedAt: '2026-12-16T10:00:00.000Z',
      });
    });
    const tree = render(<GespeichertScreen />);
    press(tree, 'Erste Folge entfernen');
    expect(coreStore.getState().savedEpisodes.items).toEqual([]);
  });
});
