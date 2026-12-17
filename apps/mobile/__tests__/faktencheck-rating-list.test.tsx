jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }));

import type { FeedItem } from '@correctiv/app-core/types/models';

import { FaktencheckRail } from '@/components/feed/FaktencheckRail';

import { render } from './support/rendering';

const item = (n: number, rating?: FeedItem['rating']): FeedItem => ({
  id: `wp-${n}`,
  feed: 'faktencheck',
  title: `Check ${n}`,
  url: `https://correctiv.org/${n}/`,
  teaser: '',
  publishedAt: '2026-11-26T06:40:00.000Z',
  categories: [],
  rating,
});

describe('the fact checks as a list with verdict badges', () => {
  it('draws a badge only for a check that has a verdict', () => {
    const tree = render(
      <FaktencheckRail
        layout="list-rating"
        onPress={() => undefined}
        items={[item(1, 'falsch'), item(2), item(3, 'richtig')]}
      />,
    );
    const badges = tree.root.findAll(
      (n) => n.props.testID === 'rating-badge' && typeof n.type === 'string',
    );
    expect(badges).toHaveLength(2);
  });

  it('draws none for a list without any verdict', () => {
    const tree = render(
      <FaktencheckRail layout="list-rating" onPress={() => undefined} items={[item(1)]} />,
    );
    expect(tree.root.findAllByProps({ testID: 'rating-badge' })).toHaveLength(0);
  });
});
