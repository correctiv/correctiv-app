jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) },
}));

import { router } from 'expo-router';

import { findPressable, press, render } from './support/rendering';

import { ScreenHeaderBar } from '@/components/ui/ScreenHeaderBar';

/** The search's way out: a round glass button with its own name, doing what back does. */
describe('the close button of the search bar', () => {
  it('is a button named by the close label, and draws no back control', () => {
    const tree = render(<ScreenHeaderBar closeLabel="Suche schließen" />);
    expect(findPressable(tree, 'Suche schließen').props.accessibilityRole).toBe('button');
    expect(tree.root.findAll((node) => node.props.accessibilityLabel === 'Zurück')).toHaveLength(0);
  });

  it('goes back when pressed', () => {
    const tree = render(<ScreenHeaderBar closeLabel="Suche schließen" />);
    press(tree, 'Suche schließen');
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('leaves the plain back control alone without a close label', () => {
    const tree = render(<ScreenHeaderBar />);
    expect(findPressable(tree, 'Zurück')).toBeTruthy();
  });
});
