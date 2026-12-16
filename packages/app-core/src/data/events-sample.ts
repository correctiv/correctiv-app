/**
 * Events for the participation tab's calendar.
 *
 * There is no source yet (SOURCES.md, question 9), so `sampleEvents` invents six in the
 * shape one would deliver. They are dated from the day they are asked for rather than on
 * fixed days, so the calendar shows upcoming events whenever it is opened, the last
 * one lies more than a month ahead, so a second month heading is always drawn, and two
 * lie behind, so the past list is never empty.
 */
export type CalendarEventKind = 'talk' | 'screening' | 'workshop';

export interface CalendarEvent {
  readonly id: string;
  readonly title: string;
  /** The series the event belongs to, if any. */
  readonly series: string | null;
  /** Start and end as ISO timestamps; an open-ended event has no end. */
  readonly starts: string;
  readonly ends: string | null;
  readonly place: string | null;
  readonly image: string | null;
  /** Where a reader signs up. */
  readonly url: string;
  /** What kind of event this is, for filtering. */
  readonly kind: CalendarEventKind;
}

export const EVENTS_URL = 'https://events.correctiv.org/';

interface Sample {
  readonly id: string;
  readonly title: string;
  readonly series: string | null;
  readonly place: string | null;
  /** Days after today, the start hour and the length in hours. */
  readonly inDays: number;
  readonly hour: number;
  readonly hours: number | null;
  readonly kind: CalendarEventKind;
}

const SAMPLES: readonly Sample[] = [
  {
    id: 'sample-past-recherche',
    title: 'Recherche-Werkstatt: Wie wir Daten prüfen',
    series: null,
    place: null,
    inDays: -12,
    hour: 18,
    hours: 2,
    kind: 'workshop',
  },
  {
    id: 'sample-past-exile',
    title: 'Exile Talks: Belarus',
    series: 'Exile Talks',
    place: null,
    inDays: -4,
    hour: 19,
    hours: 2,
    kind: 'talk',
  },
  {
    id: 'sample-akten-screening',
    title: '„Akten des Missbrauchs“: Film-Screening mit Nachgespräch',
    series: 'Akten des Missbrauchs',
    place: null,
    inDays: 3,
    hour: 18,
    hours: 2,
    kind: 'screening',
  },
  {
    id: 'sample-exile-talks',
    title: 'Exile Talks: Crimea',
    series: 'Exile Talks',
    place: null,
    inDays: 3,
    hour: 19,
    hours: 2,
    kind: 'talk',
  },
  {
    id: 'sample-salon5',
    title: 'Salon5 Jugendbuchpreis',
    series: null,
    place: null,
    inDays: 6,
    hour: 19,
    hours: null,
    kind: 'talk',
  },
  {
    id: 'sample-gen-z',
    title: 'Gen Z regelt das …zu Recht? Eine Stunde Reden',
    series: null,
    place: 'Spotlight Gelsenkirchen, Arminstraße 15, 45879 Gelsenkirchen',
    inDays: 33,
    hour: 19,
    hours: null,
    kind: 'talk',
  },
];

function at(now: Date, inDays: number, hour: number): Date {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + inDays);
  day.setHours(hour, 0, 0, 0);
  return day;
}

export function sampleEvents(now: Date): CalendarEvent[] {
  return SAMPLES.map((sample) => {
    const starts = at(now, sample.inDays, sample.hour);
    const ends = sample.hours === null ? null : at(now, sample.inDays, sample.hour + sample.hours);
    return {
      id: sample.id,
      title: sample.title,
      series: sample.series,
      starts: starts.toISOString(),
      ends: ends?.toISOString() ?? null,
      place: sample.place,
      image: null,
      url: EVENTS_URL,
      kind: sample.kind,
    };
  });
}

/** Whether the event is over: it ended, or, with no end given, it has started. */
export function hasEnded(event: CalendarEvent, now: Date): boolean {
  return new Date(event.ends ?? event.starts).getTime() < now.getTime();
}

const startOf = (event: CalendarEvent): number => new Date(event.starts).getTime();

/** The events that have not ended yet, soonest first, and those that have, latest first. */
export function splitEvents(
  events: readonly CalendarEvent[],
  now: Date,
): { readonly upcoming: CalendarEvent[]; readonly past: CalendarEvent[] } {
  const ended = (event: CalendarEvent) => hasEnded(event, now);
  return {
    upcoming: events.filter((e) => !ended(e)).sort((a, b) => startOf(a) - startOf(b)),
    past: events.filter(ended).sort((a, b) => startOf(b) - startOf(a)),
  };
}
