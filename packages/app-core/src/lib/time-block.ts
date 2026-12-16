import type { TimeBlockAnswer, TimeBlockWindow } from '../data/time-blocks';
import { berlinInstant, berlinWallClock, type Instant } from './berlin-time';
import { parseTimeOfDay } from './home-layout';

/**
 * The time stage: which window of the day a card belongs to, and which one is the reader's.
 *
 * [ADR 0090](../../../../adr/0090-a-block-may-read-the-time-of-day-to-pick-its-window.md): a
 * block may read the time of day to pick what it shows, and the windows and what is in them
 * are data. The minute comes from the same instant the home screen was folded at, so the
 * preview's simulated clock moves the stage with the rest of the page.
 *
 * Cards are in reading order, yesterday's first, so that swiping towards the start reveals
 * the past. There is no card after today's last window, and today's later windows are
 * `locked`: drawn without their content.
 */
export type TimeCardState = 'active' | 'past' | 'locked';

export interface TimeCard {
  readonly key: string;
  readonly day: 'today' | 'yesterday';
  readonly window: TimeBlockWindow;
  /** The window's start as the reader says it: `6`, or `6.30`. */
  readonly clock: string;
  readonly state: TimeCardState;
}

interface Placed {
  readonly day: 'today' | 'yesterday';
  readonly window: TimeBlockWindow;
  readonly minute: number;
}

function placed(day: 'today' | 'yesterday', windows: readonly TimeBlockWindow[]): Placed[] {
  return windows
    .flatMap((window) => {
      const minute = parseTimeOfDay(window.from);
      return minute === null ? [] : [{ day, window, minute }];
    })
    .sort((a, b) => a.minute - b.minute);
}

/** `6` for 06:00, `6.30` for 06:30: how German says a start time before "Uhr". */
export function clockOf(minute: number): string {
  const hours = Math.floor(minute / 60);
  const rest = minute % 60;
  return rest === 0 ? String(hours) : `${hours}.${String(rest).padStart(2, '0')}`;
}

/**
 * Every card for a minute of the Berlin day.
 *
 * The active one is the latest window of today that has started. Before today's first
 * window the day has not begun, so yesterday's last window is still the current one.
 */
export function timeCardsAtMinute(answer: TimeBlockAnswer, minute: number): TimeCard[] {
  const yesterday = placed('yesterday', answer.yesterday);
  const today = placed('today', answer.today);
  const started = today.filter((entry) => entry.minute <= minute);
  const current =
    started.length > 0 ? started[started.length - 1] : yesterday[yesterday.length - 1];
  return [...yesterday, ...today].map((entry) => ({
    key: `${entry.day}-${entry.window.id}`,
    day: entry.day,
    window: entry.window,
    clock: clockOf(entry.minute),
    state:
      entry === current
        ? 'active'
        : entry.day === 'today' && entry.minute > minute
          ? 'locked'
          : 'past',
  }));
}

/** The same for an instant, read on Berlin's wall clock. */
export function timeCardsAt(answer: TimeBlockAnswer, instant: Instant): TimeCard[] {
  return timeCardsAtMinute(answer, berlinWallClock(instant).minute);
}

/** The next instant after this one at which a window of today starts, or null. */
export function nextWindowStartAfter(answer: TimeBlockAnswer, instant: Instant): Instant | null {
  const { date, minute } = berlinWallClock(instant);
  const next = placed('today', answer.today).find((entry) => entry.minute > minute);
  return next ? berlinInstant(date, next.minute) : null;
}
