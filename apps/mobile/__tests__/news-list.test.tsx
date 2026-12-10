jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }));

import type { FeedItem } from '@correctiv/app-core/types/models';

import { NewsStage } from '@/components/home/NewsStage';

import { findPressable, press, render, renderedText } from './support/rendering';

const item = (n: number, publishedAt: string): FeedItem => ({
  id: `wp-${n}`,
  feed: 'recherchen',
  title: `Meldung ${n}`,
  url: `https://correctiv.org/${n}/`,
  teaser: '',
  publishedAt,
  categories: [],
});

const ITEMS = [
  item(1, '2026-11-26T06:40:00.000Z'),
  item(2, '2026-11-26T16:19:00.000Z'),
  item(3, 'not a date'),
  item(4, '2026-11-26T17:00:00.000Z'),
];

describe('the news as a list', () => {
  it('draws the newest three with their Berlin time and no time for an unreadable date', () => {
    const tree = render(<NewsStage items={ITEMS} onOpen={() => undefined} layout="list" />);
    const text = renderedText(tree);
    expect(text).toContain('07:40');
    expect(text).toContain('17:19');
    expect(text).toContain('Meldung 3');
    expect(text).not.toContain('Meldung 4');
    expect(findPressable(tree, 'Meldung 3')).toBeDefined();
    expect(findPressable(tree, '07:40, Meldung 1')).toBeDefined();
    expect(tree.root.findAllByProps({ testID: 'news-stage-dots' })).toHaveLength(0);
  });

  it('opens the item that was pressed', () => {
    const opened: string[] = [];
    const tree = render(
      <NewsStage items={ITEMS} onOpen={(one) => opened.push(one.id)} layout="list" />,
    );
    press(tree, '17:19, Meldung 2');
    expect(opened).toEqual(['wp-2']);
  });

  it('keeps the stage as the default', () => {
    const tree = render(<NewsStage items={ITEMS} onOpen={() => undefined} autoPlay={false} />);
    expect(tree.root.findAllByProps({ testID: 'news-list' })).toHaveLength(0);
    expect(tree.root.findAllByProps({ testID: 'news-stage-dots' }).length).toBeGreaterThan(0);
  });
});
