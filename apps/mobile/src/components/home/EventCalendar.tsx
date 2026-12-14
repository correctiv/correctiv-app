import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { defineMessages, useIntl, type IntlShape } from 'react-intl';
import { Pressable, View } from 'react-native';

import { hasEnded, splitEvents, type CalendarEvent } from '@correctiv/app-core/data/events-sample';

import { Button, Thumbnail, Typo } from '@/components/ui';
import { useColors } from '@/lib/theme';

const COPY = defineMessages({
  upcoming: {
    id: 'participate.events.upcoming',
    defaultMessage: 'Upcoming',
    description: 'The heading inside the events calendar, over the events still to come.',
  },
  past: {
    id: 'participate.events.past',
    defaultMessage: 'Past',
    description: 'The heading inside the events calendar, over the events that already took place.',
  },
  showPast: {
    id: 'participate.events.showPast',
    defaultMessage: 'Show past events',
    description:
      'The hint read aloud on the calendar heading while it lists upcoming events; pressing it switches to the past ones.',
  },
  showUpcoming: {
    id: 'participate.events.showUpcoming',
    defaultMessage: 'Show upcoming events',
    description:
      'The hint read aloud on the calendar heading while it lists past events; pressing it switches to the upcoming ones.',
  },
  time: {
    id: 'participate.events.time',
    defaultMessage: '{date} at {start, time, short}',
    description:
      'When an event starts, under its picture. {date} is the day and month in words, {start} the time it begins.',
  },
  timeRange: {
    id: 'participate.events.timeRange',
    defaultMessage: '{date} at {start, time, short} – {end, time, short}',
    description:
      'When an event runs, under its picture. {date} is the day and month in words, {start} and {end} the times it begins and ends.',
  },
  register: {
    id: 'participate.events.register',
    defaultMessage: 'Sign up',
    description: 'The button under an event that opens its registration page in the browser.',
  },
  registerFor: {
    id: 'participate.events.registerFor',
    defaultMessage: 'Sign up for {title}',
    description:
      "The accessible name of the sign-up button, read aloud and never seen. {title} is the event's title.",
  },
});

/** The day column on the left; the rest of the row is the event. */
const DAY_COLUMN = 54;
/** The design's 289 × 162 picture. */
const PICTURE_RATIO = 289 / 162;

interface Month {
  readonly key: string;
  readonly label: string;
  readonly events: readonly CalendarEvent[];
}

function byMonth(events: readonly CalendarEvent[], intl: IntlShape): Month[] {
  const months: Month[] = [];
  for (const event of events) {
    const start = new Date(event.starts);
    const key = `${start.getFullYear()}-${start.getMonth()}`;
    const last = months.at(-1);
    if (last?.key === key) {
      months[months.length - 1] = { ...last, events: [...last.events, event] };
    } else {
      const label = intl.formatDate(start, { month: 'long', year: 'numeric' });
      months.push({ key, label, events: [event] });
    }
  }
  return months;
}

function MonthRule({ label }: { label: string }) {
  return (
    <View className="flex-row items-center" style={{ gap: 20 }}>
      <Typo variant="body-m" accessibilityRole="header">
        {label}
      </Typo>
      <View className="flex-1 bg-stroke" style={{ height: 1 }} />
    </View>
  );
}

function EventRow({
  event,
  onRegister,
  over,
}: {
  event: CalendarEvent;
  onRegister: (event: CalendarEvent) => void;
  /** The event has ended, so there is nothing left to sign up for. */
  over: boolean;
}) {
  const intl = useIntl();
  const colors = useColors();
  const start = new Date(event.starts);
  const date = intl.formatDate(start, { day: 'numeric', month: 'long' });
  const time = event.ends
    ? intl.formatMessage(COPY.timeRange, { date, start, end: new Date(event.ends) })
    : intl.formatMessage(COPY.time, { date, start });
  return (
    <View className="flex-row">
      <View className="items-center" style={{ width: DAY_COLUMN, paddingTop: 4 }}>
        <Typo variant="body-s" color="on-canvas-muted">
          {intl.formatDate(start, { weekday: 'short' }).toLocaleUpperCase()}
        </Typo>
        <Typo variant="headline-xs" leading="loose">
          {intl.formatDate(start, { day: 'numeric' })}
        </Typo>
      </View>
      <View className="flex-1">
        <Thumbnail uri={event.image} aspectRatio={PICTURE_RATIO} icon="calendar-outline" />
        <Typo variant="body-m" className="mt-sm">
          {time}
        </Typo>
        {event.series !== null && (
          <View className="flex-row items-center" style={{ gap: 6 }}>
            <Ionicons name="albums-outline" size={14} color={colors.accent} />
            <Typo variant="body-m" color="accent" numberOfLines={1}>
              {event.series}
            </Typo>
          </View>
        )}
        <Typo variant="body-m" weight="bold" className="mt-xs">
          {event.title}
        </Typo>
        {event.place !== null && (
          <Typo variant="body-m" color="on-canvas-muted">
            {event.place}
          </Typo>
        )}
        {!over && (
          <Button
            title={intl.formatMessage(COPY.register)}
            accessibilityLabel={intl.formatMessage(COPY.registerFor, { title: event.title })}
            onPress={() => onRegister(event)}
            fullWidth
            className="mt-sm"
          />
        )}
      </View>
    </View>
  );
}

/**
 * The events grouped by month: a day column beside each event, its picture, when and where
 * it is, and the button that signs the reader up on the events site. The bar above them
 * names the list ("Upcoming") and is a toggle to the events that already took place.
 */
export function EventCalendar({
  events,
  onRegister,
  now,
}: {
  events: readonly CalendarEvent[];
  onRegister: (event: CalendarEvent) => void;
  /** The moment that divides upcoming from past; the clock unless a specimen pins it. */
  now?: Date;
}) {
  const intl = useIntl();
  const colors = useColors();
  const [showPast, setShowPast] = useState(false);
  const clock = useMemo(() => now ?? new Date(), [now]);
  const split = useMemo(() => splitEvents(events, clock), [events, clock]);
  if (events.length === 0) return null;
  const shown = showPast ? split.past : split.upcoming;
  return (
    <View className="bg-canvas" style={{ paddingTop: 8, paddingBottom: 32 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={intl.formatMessage(showPast ? COPY.past : COPY.upcoming)}
        accessibilityHint={intl.formatMessage(showPast ? COPY.showUpcoming : COPY.showPast)}
        accessibilityState={{ expanded: showPast }}
        onPress={() => setShowPast((past) => !past)}
        className="flex-row items-center active:opacity-80"
        style={{ gap: 4, minHeight: 44 }}
      >
        <Typo variant="headline-l" weight="normal">
          {intl.formatMessage(showPast ? COPY.past : COPY.upcoming)}
        </Typo>
        <Ionicons
          name={showPast ? 'chevron-back' : 'chevron-forward'}
          size={22}
          color={colors.accent}
        />
      </Pressable>
      {byMonth(shown, intl).map((month, index) => (
        <View key={month.key} className={index === 0 ? 'mt-sm' : 'mt-ml'}>
          <MonthRule label={month.label} />
          <View className={index === 0 ? 'mt-[20px] gap-ml' : 'mt-ml gap-ml'}>
            {month.events.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onRegister={onRegister}
                over={hasEnded(event, clock)}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
