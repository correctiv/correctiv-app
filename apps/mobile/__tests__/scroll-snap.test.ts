import { createScrollTicks } from '@/lib/navigation/scrollTicks';

const setup = () => {
  const told: (readonly number[])[] = [];
  const ticks = createScrollTicks({ current: null }, { current: null }, (points) => {
    told.push(points);
  });
  return { ticks, told };
};

describe('snap points', () => {
  it('merges the offsets of every owner in order', () => {
    const { ticks, told } = setup();
    const feed = Symbol('feed');
    const other = Symbol('other');
    ticks.snapTo(feed, [900, 1700]);
    ticks.snapTo(other, [400]);
    expect(told.at(-1)).toEqual([400, 900, 1700]);
  });

  it('tells the screen nothing when the offsets did not change', () => {
    // The feed names its offsets on every scroll tick; the screen re-renders only on news.
    const { ticks, told } = setup();
    const feed = Symbol('feed');
    ticks.snapTo(feed, [900, 1700]);
    ticks.snapTo(feed, [900, 1700]);
    ticks.snapTo(feed, [900, 1700]);
    expect(told).toHaveLength(1);
  });

  it('follows an owner whose place in the content moved', () => {
    const { ticks, told } = setup();
    const feed = Symbol('feed');
    ticks.snapTo(feed, [900, 1700]);
    ticks.snapTo(feed, [1020, 1820]);
    expect(told).toEqual([
      [900, 1700],
      [1020, 1820],
    ]);
  });

  it('drops the offsets of an owner that takes them back', () => {
    const { ticks, told } = setup();
    const feed = Symbol('feed');
    ticks.snapTo(feed, [900]);
    ticks.snapTo(feed, null);
    expect(told.at(-1)).toEqual([]);
  });

  it('says nothing for an owner that never named any', () => {
    const { ticks, told } = setup();
    ticks.snapTo(Symbol('feed'), null);
    ticks.snapTo(Symbol('feed'), []);
    expect(told).toHaveLength(0);
  });
});
