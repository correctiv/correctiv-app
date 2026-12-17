jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }));
jest.mock('@/lib/useReduceMotion', () => ({ useReduceMotion: jest.fn() }));

import { Animated } from 'react-native';

import type { FeedItem } from '@correctiv/app-core/types/models';

import { NewsStage } from '@/components/home/NewsStage';
import { useReduceMotion } from '@/lib/useReduceMotion';

import { render } from './support/rendering';

const item = (n: number): FeedItem => ({
  id: `wp-${n}`,
  feed: 'recherchen',
  title: `Meldung ${n}`,
  url: `https://correctiv.org/${n}/`,
  teaser: '',
  publishedAt: '2026-11-26T06:40:00.000Z',
  categories: [],
});

const ITEMS = [item(1), item(2), item(3)];

describe('the news stage and Reduce Motion', () => {
  afterEach(() => jest.restoreAllMocks());

  it('runs the progress timer that advances the stage when motion is allowed', () => {
    jest.mocked(useReduceMotion).mockReturnValue(false);
    const timing = jest.spyOn(Animated, 'timing');
    render(<NewsStage items={ITEMS} onOpen={() => undefined} />);
    expect(timing).toHaveBeenCalledTimes(1);
  });

  it('starts no timer and no progress animation with Reduce Motion on', () => {
    jest.mocked(useReduceMotion).mockReturnValue(true);
    const timing = jest.spyOn(Animated, 'timing');
    const tree = render(<NewsStage items={ITEMS} onOpen={() => undefined} />);
    expect(timing).not.toHaveBeenCalled();
    expect(tree.root.findAllByProps({ testID: 'news-stage-dots' }).length).toBeGreaterThan(0);
  });
});
