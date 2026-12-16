import { act } from 'react-test-renderer';
import { Text } from 'react-native';

/**
 * A tab has no back stack of its own, so whether it offers a way back depends on how it
 * was entered: through a link on another screen yes, from the tab bar no. The link says
 * so on the way out, and the tab layout forgets it once the address changes.
 */

let mockPathname = '/';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn() },
  usePathname: () => mockPathname,
}));

import { router } from 'expo-router';

import { tabSlots } from '@correctiv/app-core/lib/navigation';

import { render, renderedText } from './support/rendering';

import {
  enteredByLink,
  forgetLinkEntriesAwayFrom,
  openScreen,
  useEnteredByLink,
  useForgetLinkEntriesOnLeave,
} from '@/lib/navigation/linkEntry';
import { resetStartDecision, startDecision } from '@/lib/navigation/tabBar';

function Probe({ id }: { id: string }) {
  useForgetLinkEntriesOnLeave();
  return <Text>{useEnteredByLink(id) ? 'back' : 'none'}</Text>;
}

/** A tab other than the first, as a screen id and the address it lives at. */
function aTab(): { screen: string; path: string } {
  const slot = tabSlots(startDecision().bar).find(
    (s) => typeof s.screen === 'string' && s.route !== 'index',
  );
  if (typeof slot?.screen !== 'string') throw new Error('the bundled bar has no second tab');
  return { screen: slot.screen, path: `/${slot.route}` };
}

beforeEach(() => {
  resetStartDecision();
  forgetLinkEntriesAwayFrom('');
  mockPathname = '/';
  jest.clearAllMocks();
});

describe('entering a tab by a link', () => {
  it('marks the tab and navigates to its place in the bar', () => {
    const tab = aTab();
    openScreen(tab.screen);
    expect(enteredByLink(tab.screen)).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(tab.path);
  });

  it('leaves a screen outside the bar unmarked, the stack has its own way back', () => {
    openScreen('no-such-tab', 'push');
    expect(enteredByLink('no-such-tab')).toBe(false);
    expect(router.push).toHaveBeenCalledWith('/screen/no-such-tab');
  });

  it('offers the way back while the reader stays, and forgets it on leaving', () => {
    const tab = aTab();
    const tree = render(<Probe id={tab.screen} />);
    expect(renderedText(tree).trim()).toBe('none');

    act(() => openScreen(tab.screen));
    mockPathname = tab.path;
    tree.update(<Probe id={tab.screen} />);
    expect(renderedText(tree).trim()).toBe('back');

    mockPathname = '/';
    act(() => tree.update(<Probe id={tab.screen} />));
    expect(renderedText(tree).trim()).toBe('none');
    expect(enteredByLink(tab.screen)).toBe(false);
  });
});
