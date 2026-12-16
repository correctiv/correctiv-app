import { describe, expect, it } from 'vitest';

import { hasEnded, sampleEvents, splitEvents, type CalendarEvent } from '../src/data/events-sample';

const NOW = new Date('2026-11-21T12:00:00');

const event = (id: string, starts: string, ends: string | null = null): CalendarEvent => ({
  id,
  title: id,
  series: null,
  starts,
  ends,
  place: null,
  image: null,
  url: 'https://events.correctiv.org/',
  kind: 'talk',
});

describe('splitEvents', () => {
  it('puts what is still to come soonest first and what is over latest first', () => {
    const { upcoming, past } = splitEvents(
      [
        event('late', '2026-12-05T19:00:00'),
        event('old', '2026-10-01T19:00:00'),
        event('soon', '2026-11-25T19:00:00'),
        event('recent', '2026-11-10T19:00:00'),
      ],
      NOW,
    );
    expect(upcoming.map((e) => e.id)).toEqual(['soon', 'late']);
    expect(past.map((e) => e.id)).toEqual(['recent', 'old']);
  });

  it('counts an event that is running as still to come', () => {
    const running = event('running', '2026-11-21T10:00:00', '2026-11-21T14:00:00');
    expect(splitEvents([running], NOW).upcoming).toEqual([running]);
  });

  it('treats an open-ended event as over once it has started', () => {
    const open = event('open', '2026-11-21T09:00:00');
    expect(splitEvents([open], NOW).past).toEqual([open]);
  });

  it('gives the samples both sides', () => {
    const { upcoming, past } = splitEvents(sampleEvents(NOW), NOW);
    expect(upcoming.length).toBeGreaterThan(0);
    expect(past.length).toBeGreaterThan(0);
  });
});

describe('hasEnded', () => {
  it('is true once the end has passed and false while it runs', () => {
    expect(hasEnded(event('a', '2026-11-21T09:00:00', '2026-11-21T11:00:00'), NOW)).toBe(true);
    expect(hasEnded(event('b', '2026-11-21T10:00:00', '2026-11-21T14:00:00'), NOW)).toBe(false);
  });
  it('uses the start when no end is given', () => {
    expect(hasEnded(event('c', '2026-11-21T09:00:00'), NOW)).toBe(true);
    expect(hasEnded(event('d', '2026-11-22T09:00:00'), NOW)).toBe(false);
  });
});
