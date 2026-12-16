import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { MODULE_SETTINGS } from '@correctiv/app-core/lib/home-settings';

const LAYOUTS = resolve(__dirname, '../../../packages/app-core/src/data/layouts');

function sections(layout: string, screen: string): { module: string; settings?: unknown }[] {
  const file = resolve(LAYOUTS, layout, 'screens', `${screen}.json`);
  return JSON.parse(readFileSync(file, 'utf8')).sections;
}

describe('the dossier stage', () => {
  it('is a choice of the dossier block, one under the other by default', () => {
    const spec = MODULE_SETTINGS['dossier-stack']?.find((s) => s.key === 'layout');
    expect(spec).toMatchObject({ kind: 'choice', options: ['list', 'stage'], fallback: 'list' });
  });

  it.each([
    ['p42', 'aktuell'],
    ['demo', 'home'],
  ])('stands on the news screen of the %s layout', (layout, screen) => {
    const block = sections(layout, screen).find((s) => s.module === 'dossier-stack');
    expect(block?.settings).toEqual({ layout: 'stage' });
  });

  it('leaves the Dossiers tab as the list', () => {
    const block = sections('p42', 'dossiers').find((s) => s.module === 'dossier-stack');
    expect(block?.settings).toBeUndefined();
  });
});
