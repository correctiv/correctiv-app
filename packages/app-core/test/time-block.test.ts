import { describe, expect, it } from 'vitest';

import { timeBlock } from '../src/data/time-blocks';
import { berlinInstant } from '../src/lib/berlin-time';
import {
  clockOf,
  nextWindowStartAfter,
  timeCardsAt,
  timeCardsAtMinute,
} from '../src/lib/time-block';

const at = (h: number, m = 0) => h * 60 + m;
const active = (minute: number) =>
  timeCardsAtMinute(timeBlock, minute).find((card) => card.state === 'active')?.key;

describe('the window a minute falls in', () => {
  it.each([
    [at(5, 59), 'yesterday-evening'],
    [at(0, 0), 'yesterday-evening'],
    [at(6, 0), 'today-morning'],
    [at(11, 59), 'today-morning'],
    [at(12, 0), 'today-midday'],
    [at(17, 59), 'today-midday'],
    [at(18, 0), 'today-evening'],
    [at(23, 59), 'today-evening'],
  ])('minute %i is in %s', (minute, key) => {
    expect(active(minute)).toBe(key);
  });

  it('always has exactly one active card', () => {
    for (let minute = 0; minute < 1440; minute += 7) {
      const cards = timeCardsAtMinute(timeBlock, minute);
      expect(cards.filter((card) => card.state === 'active')).toHaveLength(1);
    }
  });
});

describe('the cards around it', () => {
  it('lock the windows of today that have not started, and only those', () => {
    const states = timeCardsAtMinute(timeBlock, at(9)).map((card) => [card.key, card.state]);
    expect(states).toEqual([
      ['yesterday-morning', 'past'],
      ['yesterday-midday', 'past'],
      ['yesterday-evening', 'past'],
      ['today-morning', 'active'],
      ['today-midday', 'locked'],
      ['today-evening', 'locked'],
    ]);
  });

  it('puts yesterday first, so the past is towards the start', () => {
    const keys = timeCardsAtMinute(timeBlock, at(20)).map((card) => card.key);
    expect(keys.slice(0, 3).every((key) => key.startsWith('yesterday-'))).toBe(true);
    expect(keys.slice(3).every((key) => key.startsWith('today-'))).toBe(true);
  });

  it('shows today’s earlier windows as past, never locked, in the evening', () => {
    const states = timeCardsAtMinute(timeBlock, at(20))
      .filter((card) => card.day === 'today')
      .map((card) => card.state);
    expect(states).toEqual(['past', 'past', 'active']);
  });

  it('keeps yesterday’s cards open before the day has begun', () => {
    const cards = timeCardsAtMinute(timeBlock, at(5, 59));
    expect(cards.filter((card) => card.day === 'yesterday').map((card) => card.state)).toEqual([
      'past',
      'past',
      'active',
    ]);
    expect(
      cards.filter((card) => card.day === 'today').every((card) => card.state === 'locked'),
    ).toBe(true);
  });
});

describe('the clock, simulated or real', () => {
  it('reads Berlin’s wall clock out of an instant', () => {
    const noon = berlinInstant('2026-09-03', at(12))!;
    const key = timeCardsAt(timeBlock, noon).find((card) => card.state === 'active')?.key;
    expect(key).toBe('today-midday');
    const before = berlinInstant('2026-09-03', at(11, 59))!;
    expect(timeCardsAt(timeBlock, before).find((card) => card.state === 'active')?.key).toBe(
      'today-morning',
    );
  });

  it('answers the same on a winter day', () => {
    const evening = berlinInstant('2026-12-16', at(18))!;
    expect(timeCardsAt(timeBlock, evening).find((card) => card.state === 'active')?.key).toBe(
      'today-evening',
    );
  });

  it('names the next start, and none after the last', () => {
    const nine = berlinInstant('2026-09-03', at(9))!;
    expect(nextWindowStartAfter(timeBlock, nine)).toBe(berlinInstant('2026-09-03', at(12)));
    const evening = berlinInstant('2026-09-03', at(18))!;
    expect(nextWindowStartAfter(timeBlock, evening)).toBeNull();
  });
});

describe('a start time as a reader says it', () => {
  it.each([
    [at(6), '6'],
    [at(18), '18'],
    [at(6, 30), '6.30'],
  ])('%i is %s', (minute, text) => {
    expect(clockOf(minute)).toBe(text);
  });
});
