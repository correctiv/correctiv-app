/**
 * Pure helpers for the participation calendar: filtering by search text and
 * kind, and a month grid for the month view.
 */
import type { CalendarEvent, CalendarEventKind } from '../data/events-sample';

/** All kind values the calendar can filter by. */
export const CALENDAR_KINDS: readonly CalendarEventKind[] = ['talk', 'screening', 'workshop'];

/** Case-insensitive search over title, series and place. */
export function filterEventsBySearch(
  events: readonly CalendarEvent[],
  query: string,
): CalendarEvent[] {
  const trimmed = query.trim().toLowerCase();
  if (trimmed === '') return [...events];
  return events.filter((event) => {
    const haystack = [event.title, event.series ?? '', event.place ?? ''].join(' ').toLowerCase();
    return haystack.includes(trimmed);
  });
}

/** Keep only events of the given kind; "all" means no kind filter. */
export function filterEventsByKind(
  events: readonly CalendarEvent[],
  kind: CalendarEventKind | 'all',
): CalendarEvent[] {
  if (kind === 'all') return [...events];
  return events.filter((event) => event.kind === kind);
}

export interface MonthDay {
  /** Position in the grid, unique even for the blank cells. */
  readonly slot: number;
  /** Calendar day number (1–31), or 0 for a leading/trailing blank cell. */
  readonly day: number;
  /** The date key YYYY-MM-DD for real days. */
  readonly key: string;
}

/** Build the 6×7 (42) cells for the month that contains `anchor`. */
export function buildMonthGrid(anchor: Date): MonthDay[] {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const first = new Date(year, month, 1);
  // Monday = 0 .. Sunday = 6
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: MonthDay[] = [];
  const add = (day: number, key: string): void => {
    cells.push({ slot: cells.length, day, key });
  };
  for (let i = 0; i < startOffset; i++) {
    add(0, '');
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    add(d, key);
  }
  while (cells.length < 42) {
    add(0, '');
  }
  return cells;
}

/** All events whose start date falls on `key` (YYYY-MM-DD). */
export function eventsOnDay(events: readonly CalendarEvent[], key: string): CalendarEvent[] {
  return events.filter((event) => {
    const start = new Date(event.starts);
    const eventKey = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
    return eventKey === key;
  });
}

/** Step the month by `delta` months from `anchor`. */
export function stepMonth(anchor: Date, delta: number): Date {
  return new Date(anchor.getFullYear(), anchor.getMonth() + delta, 1);
}
