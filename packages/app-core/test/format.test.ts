import { describe, expect, it } from 'vitest';
import {
  assembleDateParts,
  formatClockTime,
  formatDayHeading,
  formatEditionDate,
  formatMetaDate,
  formatMonthYear,
  formatMinutesDe,
  minutesOf,
  formatNumber,
  formatTimeHm,
  formatTimeLeft,
  formatTimeRemaining,
} from '../src/lib/format';

/**
 * These formatters lean on `Intl.DateTimeFormat` and `Intl.NumberFormat`. Two
 * separate measurements stand behind that, and neither covers the other:
 *
 * - Both constructors exist on `hermes-android 250829098.0.17` (arm64), the runtime
 *   this app ships on Android — ADR 0026 §6, which measured which `Intl`
 *   constructors are present and says to confirm on a device, and on iOS separately.
 * - The German data itself came out of that confirmation: an Android 16 / API 36
 *   x86_64 emulator run on 2026-09-14, recorded in pull request #135.
 *
 * Node's own `Intl` is full ICU, though, so a pass here only proves the assembly
 * logic is right; it is not evidence the device produces the same bytes. iOS has
 * never been measured at all.
 */
describe('the date forms', () => {
  // Local time, so the assertions do not depend on the TZ the suite runs in.
  const d = new Date(2026, 10, 24, 17, 20, 6); // Tuesday, 24 November 2026

  it('writes a day heading with the weekday and no year', () => {
    expect(formatDayHeading(d, 'de')).toBe('Dienstag, 24. November');
    expect(formatDayHeading('2026-11-23T12:00:00', 'de')).toBe('Montag, 23. November');
  });

  it('writes an edition as day and month, no year', () => {
    expect(formatEditionDate(d, 'de')).toBe('24. November');
    expect(formatEditionDate(new Date(2026, 6, 5), 'de')).toBe('5. Juli');
  });

  it('writes a month separator as month and year', () => {
    expect(formatMonthYear(d, 'de')).toBe('November 2026');
    expect(formatMonthYear(new Date(2027, 0, 1), 'de')).toBe('Januar 2027');
  });

  it('writes a meta date as digits with the year, always', () => {
    expect(formatMetaDate(d, 'de')).toBe('24.11.2026');
    expect(formatMetaDate('2026-10-02T12:00:00+02:00', 'de')).toBe('02.10.2026');
    expect(formatMetaDate(new Date(2027, 0, 1), 'de')).toBe('01.01.2027');
  });

  it('answers an unreadable date with nothing', () => {
    for (const form of [formatDayHeading, formatEditionDate, formatMonthYear, formatMetaDate]) {
      expect(form('nope', 'de')).toBe('');
      expect(form('', 'en')).toBe('');
    }
  });

  it('names every month and every weekday', () => {
    const months = [
      'Januar',
      'Februar',
      'März',
      'April',
      'Mai',
      'Juni',
      'Juli',
      'August',
      'September',
      'Oktober',
      'November',
      'Dezember',
    ];
    months.forEach((name, index) => {
      expect(formatEditionDate(new Date(2026, index, 1), 'de')).toBe(`1. ${name}`);
      expect(formatMonthYear(new Date(2026, index, 1), 'de')).toBe(`${name} 2026`);
    });
    const weekdays = [
      'Sonntag',
      'Montag',
      'Dienstag',
      'Mittwoch',
      'Donnerstag',
      'Freitag',
      'Samstag',
    ];
    for (let offset = 0; offset < 7; offset++) {
      const date = new Date(2026, 5, 7 + offset);
      expect(formatDayHeading(date, 'de')).toBe(
        `${weekdays[offset]}, ${formatEditionDate(date, 'de')}`,
      );
    }
  });

  it('reads the day off the clock the device is on, not off a pinned zone', () => {
    expect(formatMetaDate(new Date(2026, 5, 12, 0, 0, 0), 'de')).toBe('12.06.2026');
    expect(formatMetaDate(new Date(2026, 5, 12, 23, 59, 59), 'de')).toBe('12.06.2026');
    expect(formatDayHeading(new Date(2026, 5, 12, 0, 0, 0), 'de')).toBe('Freitag, 12. Juni');
    expect(formatDayHeading(new Date(2026, 5, 12, 23, 59, 59), 'de')).toBe('Freitag, 12. Juni');
  });
});

describe('formatClockTime', () => {
  it('is the Berlin wall clock time, whatever day it was', () => {
    expect(formatClockTime('2026-11-26T06:40:00.000Z')).toBe('07:40');
    expect(formatClockTime('2026-07-01T06:40:00.000Z')).toBe('08:40');
    expect(formatClockTime('2026-11-25T23:30:00.000Z')).toBe('00:30');
  });

  it('is empty for a date nobody can read', () => {
    expect(formatClockTime('')).toBe('');
    expect(formatClockTime('nope')).toBe('');
  });
});

describe('assembling a date from formatToParts()', () => {
  const d = new Date(2026, 5, 12, 17, 20, 6);
  const full = new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  /** Stands in for a runtime whose `formatToParts()` names one field fewer than the
   * Android Hermes this was measured against. */
  const missing = (type: Intl.DateTimeFormatPartTypes) => ({
    format: (date: Date) => full.format(date),
    formatToParts: (date: Date) => full.formatToParts(date).filter((p) => p.type !== type),
  });
  const dayMonthYear = (parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>>) =>
    parts.day && parts.month && parts.year
      ? `${parts.day}. ${parts.month} ${parts.year}`
      : undefined;

  it('falls back to the formatter instead of rendering the word "undefined"', () => {
    expect(assembleDateParts(full, d, dayMonthYear)).toBe('12. Juni 2026');
    for (const type of ['day', 'month', 'year'] as const) {
      const assembled = assembleDateParts(missing(type), d, dayMonthYear);
      expect(assembled).not.toContain('undefined');
      expect(assembled).toBe(full.format(d));
    }
  });
});

describe('formatTimeHm', () => {
  it('renders player positions as m:ss', () => {
    expect(formatTimeHm(0)).toBe('0:00');
    expect(formatTimeHm(9)).toBe('0:09');
    expect(formatTimeHm(65)).toBe('1:05');
    expect(formatTimeHm(3600)).toBe('60:00');
  });

  it('truncates fractional seconds', () => {
    expect(formatTimeHm(59.9)).toBe('0:59');
  });
});

describe('formatTimeRemaining', () => {
  it('writes the rest with a minus sign', () => {
    expect(formatTimeRemaining(192, 622)).toBe('\u22127:10');
    expect(formatTimeRemaining(0, 65)).toBe('\u22121:05');
  });

  it('rounds up so elapsed and remaining add up to the length', () => {
    expect(formatTimeRemaining(192.4, 600)).toBe('\u22126:48');
  });

  it('never goes below zero, and survives an unknown length', () => {
    expect(formatTimeRemaining(700, 600)).toBe('\u22120:00');
    expect(formatTimeRemaining(10, 0)).toBe('\u22120:00');
  });
});

describe('formatTimeLeft', () => {
  it('writes the rest as plain m:ss, rounded up', () => {
    expect(formatTimeLeft(192, 622)).toBe('7:10');
    expect(formatTimeLeft(192.4, 600)).toBe('6:48');
  });

  it('never goes below zero, and survives an unknown length', () => {
    expect(formatTimeLeft(700, 600)).toBe('0:00');
    expect(formatTimeLeft(10, 0)).toBe('0:00');
  });
});

describe('minutesOf, the number a duration is called', () => {
  it('rounds to the nearest whole minute', () => {
    expect(minutesOf(1500)).toBe(25);
    expect(minutesOf(1530)).toBe(26);
  });

  it('never says nothing, because a clip that exists lasted some time', () => {
    expect(minutesOf(0)).toBe(1);
    expect(minutesOf(5)).toBe(1);
  });
});

describe('formatMinutesDe', () => {
  it('rounds to whole minutes', () => {
    expect(formatMinutesDe(1500)).toBe('25 Min.');
    expect(formatMinutesDe(1530)).toBe('26 Min.');
  });

  it('never shows "0 Min." for a short clip', () => {
    expect(formatMinutesDe(0)).toBe('1 Min.');
    expect(formatMinutesDe(5)).toBe('1 Min.');
  });
});

describe('formatNumber', () => {
  it('groups thousands with a dot', () => {
    expect(formatNumber(1000, 'de')).toBe('1.000');
    expect(formatNumber(1234567, 'de')).toBe('1.234.567');
  });

  it('leaves small numbers alone', () => {
    expect(formatNumber(0, 'de')).toBe('0');
    expect(formatNumber(999, 'de')).toBe('999');
  });

  it('groups right at the thousands boundaries', () => {
    expect(formatNumber(999, 'de')).toBe('999');
    expect(formatNumber(1000, 'de')).toBe('1.000');
    expect(formatNumber(1001, 'de')).toBe('1.001');
    expect(formatNumber(9999, 'de')).toBe('9.999');
    expect(formatNumber(10000, 'de')).toBe('10.000');
    expect(formatNumber(999999, 'de')).toBe('999.999');
    expect(formatNumber(1000000, 'de')).toBe('1.000.000');
  });

  it('groups a negative number the same way, with the sign kept in front', () => {
    expect(formatNumber(-999, 'de')).toBe('-999');
    expect(formatNumber(-1000, 'de')).toBe('-1.000');
    expect(formatNumber(-1234567, 'de')).toBe('-1.234.567');
  });

  it('rounds a fraction at three decimals, where the grouping it replaced never rounded', () => {
    // Every caller passes a count, so this is not a case the app reaches today. It
    // is pinned because the contract moved silently: the regex this replaced left
    // the fraction alone, and the first caller to hand over an average would be
    // rounded past a green suite otherwise.
    expect(formatNumber(1234.5, 'de')).toBe('1.234,5');
    expect(formatNumber(1234.5678, 'de')).toBe('1.234,568');
  });
});

describe('the other language', () => {
  const d = new Date(2026, 5, 12, 17, 20, 6); // 12 June 2026, a Friday

  it('writes an English date the way English writes one', () => {
    expect(formatEditionDate(d, 'en')).toBe('12 June');
    expect(formatMonthYear(d, 'en')).toBe('June 2026');
    expect(formatMetaDate(d, 'en')).toBe('12/06/2026');
  });

  it('does not put the German full stop after the day', () => {
    expect(formatEditionDate(d, 'en')).not.toContain('12.');
  });

  it('names the weekday in the language asked for', () => {
    expect(formatDayHeading(d, 'de')).toBe('Freitag, 12. Juni');
    expect(formatDayHeading(d, 'en')).toBe('Friday, 12 June');
  });

  it('groups a number the way the locale groups it', () => {
    expect(formatNumber(1234, 'de')).toBe('1.234');
    expect(formatNumber(1234, 'en')).toBe('1,234');
    expect(formatNumber(1234567, 'de')).toBe('1.234.567');
    expect(formatNumber(1234567, 'en')).toBe('1,234,567');
  });

  it('gives the same answer twice, because the formatters are cached per locale', () => {
    expect(formatEditionDate(d, 'en')).toBe(formatEditionDate(d, 'en'));
    expect(formatEditionDate(d, 'de')).toBe('12. Juni');
    expect(formatEditionDate(d, 'en')).toBe('12 June');
    expect(formatEditionDate(d, 'de')).toBe('12. Juni');
  });
});
