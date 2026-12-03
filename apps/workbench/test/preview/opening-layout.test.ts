import { describe, expect, it } from 'vitest';

import { EXAMPLE_LAYOUT } from '@correctiv/app-core/data/layouts/registry';
import { SHIPPED_LAYOUT } from '@correctiv/app-core/lib/screen-layout';

import { activeLayout } from '../../src/preview/home/active';
import { OPENING_LAYOUT, openingLayoutOf } from '../../src/preview/home/opening-layout';
import { repositoryScreenIds } from '../../src/preview/home/screens';
import { fromAddress, INITIAL, toAddress, type PreviewState } from '../../src/preview/state';
import { parseAddress, writeAddress } from '../../src/shell/address';
import { VIEWS } from '../../src/shell/views';

/**
 * ADR 0086: the workbench opens on `ship` once it carries a screen and on `demo` until then,
 * because an empty `ship` showed the published preview as "Bald verfügbar" and nothing else.
 */
describe('the layout the workbench opens on', () => {
  it('is ship with a screen and demo without one', () => {
    expect(openingLayoutOf(0)).toBe(EXAMPLE_LAYOUT);
    expect(openingLayoutOf(1)).toBe(SHIPPED_LAYOUT);
  });

  it("counts ship's screens the way the repository does", () => {
    // The leaf globs `ship/screens` with the name as a literal; this is what holds that
    // literal to the folder the picker reads.
    expect(OPENING_LAYOUT).toBe(openingLayoutOf(repositoryScreenIds(SHIPPED_LAYOUT).length));
  });

  it('is what an address without `ly` opens, and what the tool starts on', () => {
    expect(INITIAL.layout).toBe(OPENING_LAYOUT);
    expect(activeLayout()).toBe(OPENING_LAYOUT);
    expect(fromAddress(parseAddress('', VIEWS.preview)).layout).toBe(OPENING_LAYOUT);
  });

  it('writes `ly` for every other layout, ship included while it is not the default', () => {
    const write = (state: PreviewState): string => {
      const { head, rest } = toAddress(state);
      return writeAddress({ head, rest, tool: null, full: false }, VIEWS.preview);
    };
    const read = (hash: string): PreviewState => fromAddress(parseAddress(hash, VIEWS.preview));
    expect(write(INITIAL)).not.toContain('ly=');
    for (const layout of [SHIPPED_LAYOUT, EXAMPLE_LAYOUT]) {
      const state: PreviewState = { ...INITIAL, layout };
      expect(write(state).includes(`ly=${layout}`)).toBe(layout !== OPENING_LAYOUT);
      expect(read(write(state)).layout).toBe(layout);
    }
  });
});
