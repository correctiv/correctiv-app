jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
}));

import { act } from 'react-test-renderer';

import { parseHomeLayout } from '@correctiv/app-core/lib/home-layout';
import { resetStore } from '@correctiv/app-core/stores/store';

import { render, renderedText } from './support/rendering';

import { HOME_MODULES } from '@/lib/home/modules';
import { ScreenBlocks } from '@/lib/home/ScreenBlocks';
import { coreStore } from '@/lib/store/core';

const draw = (settings?: Record<string, unknown>) => {
  const parse = parseHomeLayout(
    {
      version: 4,
      title: { de: 'Konto' },
      sections: [{ id: 'area', module: 'profile-area', ...(settings && { settings }) }],
      moments: [],
    },
    new Set(Object.keys(HOME_MODULES)),
  );
  expect(parse.problems).toEqual([]);
  return renderedText(render(<ScreenBlocks screen="profil" layout={parse.layout!} />));
};

beforeEach(() => {
  act(() => {
    coreStore.dispatch(resetStore());
  });
});

describe('the "Ihr Bereich" block', () => {
  it('lists the saved articles unless the document leaves them out', () => {
    expect(draw()).toContain('Gespeicherte Artikel');
    expect(draw({ hideSaved: false })).toContain('Gespeicherte Artikel');
  });

  it('leaves the saved row out and keeps the settings row when asked', () => {
    const text = draw({ hideSaved: true });
    expect(text).not.toContain('Gespeicherte Artikel');
    expect(text).toContain('App-Einstellungen');
  });
});
