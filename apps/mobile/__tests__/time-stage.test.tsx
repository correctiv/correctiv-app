import { timeBlock } from '@correctiv/app-core/data/time-blocks';
import { timeCardsAtMinute } from '@correctiv/app-core/lib/time-block';

import { TimeStage } from '@/components/home/TimeStage';
import { render, renderedText } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const at = (hour: number, minute = 0) => hour * 60 + minute;

function textAt(minute: number): string {
  return renderedText(
    render(<TimeStage cards={timeCardsAtMinute(timeBlock, minute)} onOpen={jest.fn()} />),
  );
}

describe('the time stage', () => {
  it('shows the morning card as current from 6:00 and locks the later windows', () => {
    const text = textAt(at(6));
    expect(text).toContain('Seit 6 Uhr');
    expect(text).toContain(timeBlock.today[0].item.title);
    expect(text).toContain('Ab 12 Uhr');
    expect(text).toContain('Ab 18 Uhr');
    expect(text).not.toContain(timeBlock.today[1].item.title);
    expect(text).not.toContain(timeBlock.today[2].item.title);
  });

  it('moves to the midday card at 12:00 and keeps the evening locked', () => {
    const text = textAt(at(12));
    expect(text).toContain(timeBlock.today[1].item.title);
    expect(text).toContain('Ab 18 Uhr');
    expect(text).not.toContain(timeBlock.today[2].item.title);
  });

  it('shows the evening card from 18:00 with nothing locked', () => {
    const text = textAt(at(18));
    expect(text).toContain(timeBlock.today[2].item.title);
    expect(text).not.toContain('Ab 1');
  });

  it('still leads with yesterday evening at 5:59 and locks all of today', () => {
    const text = textAt(at(5, 59));
    expect(text).toContain(timeBlock.yesterday[2].item.title);
    expect(text).toContain('Gestern ab 18 Uhr');
    expect(text).not.toContain(timeBlock.today[0].item.title);
  });

  it('carries yesterday’s cards labelled as such', () => {
    const text = textAt(at(9));
    expect(text).toContain('Gestern ab 6 Uhr');
    expect(text).toContain('Gestern ab 12 Uhr');
  });
});
