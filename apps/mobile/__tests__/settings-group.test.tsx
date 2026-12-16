jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
}));

import { router } from 'expo-router';
import { act } from 'react-test-renderer';

import { accountGroups, ACCOUNT_GROUP_IDS } from '@correctiv/app-core/data/account-groups';
import { parseHomeLayout } from '@correctiv/app-core/lib/home-layout';
import { loaded } from '@correctiv/app-core/stores/podcasts';
import { resetStore } from '@correctiv/app-core/stores/store';

import { press, render, renderedText, walkHostNodes } from './support/rendering';

import { GROUP_ID } from '@/lib/home/settings';
import { ScreenBlocks } from '@/lib/home/ScreenBlocks';
import { HOME_MODULES } from '@/lib/home/modules';
import { coreActions, coreStore } from '@/lib/store/core';

const layoutOf = (...groups: string[]) =>
  parseHomeLayout(
    {
      version: 4,
      title: { de: 'Konto' },
      sections: groups.map((group) => ({
        id: group,
        module: 'settings-group',
        settings: { group },
      })),
      moments: [],
    },
    new Set(Object.keys(HOME_MODULES)),
  );

const draw = (...groups: string[]) => {
  const parse = layoutOf(...groups);
  expect(parse.problems).toEqual([]);
  return render(<ScreenBlocks screen="profil" layout={parse.layout!} />);
};

const ARTICLE = {
  url: 'https://correctiv.org/x/2026/06/12/eine-recherche/',
  title: 'Eine Recherche',
  kicker: 'Recherche',
  rating: null,
  savedAt: '2026-06-12T10:00:00.000Z',
};

beforeEach(() => {
  jest.clearAllMocks();
  act(() => {
    coreStore.dispatch(resetStore());
  });
});

describe('the block that draws one group of the account screen', () => {
  it('names the same groups as the data holds', () => {
    expect([...GROUP_ID.options]).toEqual([...ACCOUNT_GROUP_IDS]);
  });

  it('draws the heading and the rows of a group from the data', () => {
    const text = renderedText(draw('following'));
    expect(text).toContain('Gefolgt');
    expect(text).toContain('Themen');
    // The dossiers row points at a screen this build's bundle does not carry, so it is left
    // out rather than drawn as a dead end.
    expect(text).not.toContain('Dossiers');
  });

  it('draws the hint under the first list, which has no heading', () => {
    const text = renderedText(draw('account'));
    expect(text).toContain('Persönliche Daten');
    expect(text).toContain('Mitgliedschaft');
    expect(text).toContain('Daten und Mitgliedschaft verwalten Sie in Ihrem Konto');
  });

  it('shows how many articles are saved and opens the saved list', () => {
    act(() => {
      coreActions.savedArticles.toggle(ARTICLE);
    });
    const tree = draw('saved');
    expect(renderedText(tree)).toContain('Gemerkt');
    expect(renderedText(tree)).toContain('Beiträge');
    expect(renderedText(tree)).toContain('1');
    press(tree, 'Beiträge');
    expect(router.push).toHaveBeenCalledWith('/gespeichert');
  });

  it('counts saved episodes under Gemerkt', () => {
    act(() => {
      coreActions.savedEpisodes.toggle({
        seriesId: 'pausenbrot',
        episodeId: 'e1',
        title: 'Erste Folge',
        seriesTitle: 'Pausenbrot',
        savedAt: '2026-12-16T10:00:00.000Z',
      });
    });
    const tree = draw('saved');
    expect(renderedText(tree)).toContain('Folgen');
    press(tree, 'Folgen');
    expect(router.push).toHaveBeenCalledWith('/gespeichert');
  });

  it('lists followed shows under Gefolgt', () => {
    act(() => {
      coreStore.dispatch(
        loaded({
          series: [
            {
              id: 'pausenbrot',
              title: 'Pausenbrot',
              publisher: 'Salon5',
              description: '',
              imageUrl: null,
              episodes: [],
            },
          ],
          status: 'ready',
        }),
      );
      coreActions.following.toggleShow('pausenbrot');
    });
    const tree = draw('following');
    expect(renderedText(tree)).toContain('Podcasts');
    expect(renderedText(tree)).toContain('Pausenbrot');
    press(tree, 'Pausenbrot');
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/serie/[id]',
      params: { id: 'pausenbrot' },
    });
  });

  it('turns a switch on and off in the settings store', () => {
    const tree = draw('notifications');
    expect(coreStore.getState().settings.notifications).toEqual({
      breaking: true,
      morning: false,
      noon: false,
      evening: false,
    });
    const [morning] = tree.root.findAll(
      (node) => node.props?.accessibilityLabel === 'Morgens' && !!node.props?.onValueChange,
    );
    act(() => {
      morning.props.onValueChange(true);
    });
    expect(coreStore.getState().settings.notifications.morning).toBe(true);
    expect(coreStore.getState().settings.notifications.breaking).toBe(true);
  });

  it('draws no sign-out row without an account', () => {
    expect(renderedText(draw('sign-out'))).not.toContain('Abmelden');
    const places: string[] = [];
    walkHostNodes(draw('sign-out'), { onEnter: (n) => places.push(String(n.props?.testID)) });
    expect(places.filter((id) => id.includes('sign-out'))).toEqual([]);
  });

  it('has a row with a target or a switch or an action, never an empty one', () => {
    for (const group of accountGroups) {
      for (const row of group.rows) {
        expect(Boolean(row.target) || Boolean(row.notification) || Boolean(row.action)).toBe(true);
      }
    }
  });
});
