jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

import { legalLinks, moreLinks } from '@correctiv/app-core/data/more-links';

import { press, render, renderedText } from './support/rendering';

import { LinkList } from '@/components/discover/LinkList';

/**
 * The "More from CORRECTIV" list: every row leads out, the footer is its own three
 * links, and the addresses are the website's, not a path inside the app.
 */
describe('the list of links to correctiv.org', () => {
  it('draws every row and every footer link', () => {
    const tree = render(<LinkList items={moreLinks} footer={legalLinks} onOpen={() => {}} />);
    const text = renderedText(tree);
    for (const link of [...moreLinks, ...legalLinks]) expect(text).toContain(link.title);
    expect(legalLinks).toHaveLength(3);
  });

  it('hands the tapped row, with its address, to whoever opens it', () => {
    const onOpen = jest.fn();
    const tree = render(<LinkList items={moreLinks} footer={legalLinks} onOpen={onOpen} />);
    press(tree, moreLinks[0].title);
    press(tree, legalLinks[0].title);
    expect(onOpen).toHaveBeenNthCalledWith(1, moreLinks[0]);
    expect(onOpen).toHaveBeenNthCalledWith(2, legalLinks[0]);
  });

  it('draws no description line for a row without one', () => {
    const tree = render(
      <LinkList
        items={[{ id: 'x', title: 'Nur Titel', url: 'https://correctiv.org/' }]}
        onOpen={() => {}}
      />,
    );
    expect(renderedText(tree)).not.toContain('Wer wir sind');
    expect(renderedText(tree)).toContain('Nur Titel');
  });

  it('points every link at a correctiv.org address over https', () => {
    for (const link of [...moreLinks, ...legalLinks]) {
      expect(new URL(link.url).protocol).toBe('https:');
      expect(new URL(link.url).hostname).toMatch(/(^|\.)correctiv\.org$/);
    }
  });
});
