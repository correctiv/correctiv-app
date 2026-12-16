import { describe, expect, it } from 'vitest';

import type { CalendarEvent } from '../src/data/events-sample';
import {
  buildMonthGrid,
  CALENDAR_KINDS,
  eventsOnDay,
  filterEventsByKind,
  filterEventsBySearch,
  stepMonth,
} from '../src/lib/event-calendar';

const ev = (over: Partial<CalendarEvent> & { id: string; starts: string }): CalendarEvent => ({
  id: over.id,
  title: over.title ?? over.id,
  series: over.series ?? null,
  starts: over.starts,
  ends: over.ends ?? null,
  place: over.place ?? null,
  image: over.image ?? null,
  url: over.url ?? 'https://events.correctiv.org/',
  kind: over.kind ?? 'talk',
});

describe('filterEventsBySearch', () => {
  const events: CalendarEvent[] = [
    ev({
      id: 'a',
      title: 'Alpha Talk',
      series: 'Series A',
      place: 'Berlin',
      starts: '2026-11-01T10:00:00',
    }),
    ev({
      id: 'b',
      title: 'Beta Screening',
      series: null,
      place: 'Hamburg',
      starts: '2026-11-02T10:00:00',
    }),
    ev({ id: 'c', title: 'Gamma', series: 'Series B', place: null, starts: '2026-11-03T10:00:00' }),
  ];

  it('returns all when query is empty', () => {
    expect(filterEventsBySearch(events, '')).toHaveLength(3);
    expect(filterEventsBySearch(events, '   ')).toHaveLength(3);
  });

  it('matches title, series, place case-insensitively', () => {
    expect(filterEventsBySearch(events, 'alpha').map((e) => e.id)).toEqual(['a']);
    expect(filterEventsBySearch(events, 'series b').map((e) => e.id)).toEqual(['c']);
    expect(filterEventsBySearch(events, 'HAMBURG').map((e) => e.id)).toEqual(['b']);
  });
});

describe('filterEventsByKind', () => {
  const events: CalendarEvent[] = [
    ev({ id: 'a', starts: '2026-11-01T10:00:00', kind: 'talk' }),
    ev({ id: 'b', starts: '2026-11-02T10:00:00', kind: 'screening' }),
    ev({ id: 'c', starts: '2026-11-03T10:00:00', kind: 'talk' }),
  ];

  it('filters by kind and resets to all', () => {
    expect(filterEventsByKind(events, 'all')).toHaveLength(3);
    expect(filterEventsByKind(events, 'talk').map((e) => e.id)).toEqual(['a', 'c']);
    expect(filterEventsByKind(events, 'screening').map((e) => e.id)).toEqual(['b']);
  });
});

describe('buildMonthGrid', () => {
  it('returns 42 cells and marks days', () => {
    const grid = buildMonthGrid(new Date('2026-11-15T12:00:00'));
    expect(grid).toHaveLength(42);
    const days = grid.filter((c) => c.day > 0).map((c) => c.day);
    expect(days[0]).toBe(1);
    expect(days[days.length - 1]).toBe(30);
  });
});

describe('eventsOnDay', () => {
  it('returns events that start on the given key', () => {
    const events: CalendarEvent[] = [
      ev({ id: 'a', starts: '2026-11-21T10:00:00' }),
      ev({ id: 'b', starts: '2026-11-21T18:00:00' }),
      ev({ id: 'c', starts: '2026-11-22T10:00:00' }),
    ];
    expect(eventsOnDay(events, '2026-11-21').map((e) => e.id)).toEqual(['a', 'b']);
  });
});

describe('stepMonth', () => {
  it('steps month by delta', () => {
    const d = new Date('2026-11-15T12:00:00');
    expect(stepMonth(d, 1).getMonth()).toBe(11);
    expect(stepMonth(d, -1).getMonth()).toBe(9);
  });
});

describe('CALENDAR_KINDS', () => {
  it('contains expected kinds', () => {
    expect(CALENDAR_KINDS).toEqual(['talk', 'screening', 'workshop']);
  });
});
