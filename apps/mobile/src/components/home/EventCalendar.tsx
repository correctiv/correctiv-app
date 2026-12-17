import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import {
  hasEnded,
  splitEvents,
  type CalendarEvent,
  type CalendarEventKind,
} from '@correctiv/app-core/data/events-sample';
import {
  buildMonthGrid,
  CALENDAR_KINDS,
  eventsOnDay,
  filterEventsByKind,
  filterEventsBySearch,
  stepMonth,
} from '@correctiv/app-core/lib/event-calendar';
import { formatMonthYear } from '@correctiv/app-core/lib/format';
import type { Locale } from '@correctiv/app-core/stores/settings';

import { Button, Chip, ScaledText, ScaledTextInput, Thumbnail, Typo } from '@/components/ui';
import { useLocale } from '@/lib/store/core';
import { sizes, useColors } from '@/lib/theme';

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
  searchToggle: {
    id: 'participate.events.searchToggle',
    defaultMessage: 'Search',
    description: 'The accessibility label of the search toggle button in the events calendar bar.',
  },
  filterToggle: {
    id: 'participate.events.filterToggle',
    defaultMessage: 'Filter by kind',
    description:
      'The accessibility label of the kind filter toggle button in the events calendar bar.',
  },
  viewToggle: {
    id: 'participate.events.viewToggle',
    defaultMessage: 'View',
    description: 'The accessibility label of the view toggle button in the events calendar bar.',
  },
  searchPlaceholder: {
    id: 'participate.events.searchPlaceholder',
    defaultMessage: 'Search events',
    description: 'Placeholder text for the events search field.',
  },
  noResults: {
    id: 'participate.events.noResults',
    defaultMessage: 'No events found',
    description: 'Shown when search or filter produces no results in the events calendar.',
  },
  allKinds: {
    id: 'participate.events.allKinds',
    defaultMessage: 'All',
    description: 'Label for the chip that clears the kind filter in the events calendar.',
  },
  kindTalk: {
    id: 'participate.events.kindTalk',
    defaultMessage: 'Talk',
    description: 'Label for the talk kind filter chip in the events calendar.',
  },
  kindScreening: {
    id: 'participate.events.kindScreening',
    defaultMessage: 'Screening',
    description: 'Label for the screening kind filter chip in the events calendar.',
  },
  kindWorkshop: {
    id: 'participate.events.kindWorkshop',
    defaultMessage: 'Workshop',
    description: 'Label for the workshop kind filter chip in the events calendar.',
  },
  viewList: {
    id: 'participate.events.viewList',
    defaultMessage: 'List',
    description: 'Accessibility label for switching the events calendar to list view.',
  },
  viewMonth: {
    id: 'participate.events.viewMonth',
    defaultMessage: 'Month',
    description: 'Accessibility label for switching the events calendar to month view.',
  },
  prevMonth: {
    id: 'participate.events.prevMonth',
    defaultMessage: 'Previous month',
    description: 'Accessibility label for the previous month button in the month calendar view.',
  },
  nextMonth: {
    id: 'participate.events.nextMonth',
    defaultMessage: 'Next month',
    description: 'Accessibility label for the next month button in the month calendar view.',
  },
  weekdayMon: {
    id: 'participate.events.weekdayMon',
    defaultMessage: 'Mo',
    description: 'Monday short label in month grid header.',
  },
  weekdayTue: {
    id: 'participate.events.weekdayTue',
    defaultMessage: 'Tu',
    description: 'Tuesday short label in month grid header.',
  },
  weekdayWed: {
    id: 'participate.events.weekdayWed',
    defaultMessage: 'We',
    description: 'Wednesday short label in month grid header.',
  },
  weekdayThu: {
    id: 'participate.events.weekdayThu',
    defaultMessage: 'Th',
    description: 'Thursday short label in month grid header.',
  },
  weekdayFri: {
    id: 'participate.events.weekdayFri',
    defaultMessage: 'Fr',
    description: 'Friday short label in month grid header.',
  },
  weekdaySat: {
    id: 'participate.events.weekdaySat',
    defaultMessage: 'Sa',
    description: 'Saturday short label in month grid header.',
  },
  weekdaySun: {
    id: 'participate.events.weekdaySun',
    defaultMessage: 'Su',
    description: 'Sunday short label in month grid header.',
  },
});

const DAY_COLUMN = 54;
const PICTURE_RATIO = 289 / 162;

interface MonthGroup {
  readonly key: string;
  readonly label: string;
  readonly events: readonly CalendarEvent[];
}

function byMonth(events: readonly CalendarEvent[], locale: Locale): MonthGroup[] {
  const months: MonthGroup[] = [];
  for (const event of events) {
    const start = new Date(event.starts);
    const key = `${start.getFullYear()}-${start.getMonth()}`;
    const last = months.at(-1);
    if (last?.key === key) {
      months[months.length - 1] = { ...last, events: [...last.events, event] };
    } else {
      const label = formatMonthYear(start, locale);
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
      <View className="flex-1 bg-surface-sunken" style={{ height: 1 }} />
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

function kindLabel(intl: ReturnType<typeof useIntl>, kind: CalendarEventKind): string {
  if (kind === 'talk') return intl.formatMessage(COPY.kindTalk);
  if (kind === 'screening') return intl.formatMessage(COPY.kindScreening);
  return intl.formatMessage(COPY.kindWorkshop);
}

function MonthView({
  events,
  onRegister,
  clock,
  intl,
  colors,
}: {
  events: readonly CalendarEvent[];
  onRegister: (event: CalendarEvent) => void;
  clock: Date;
  intl: ReturnType<typeof useIntl>;
  colors: ReturnType<typeof useColors>;
}) {
  const locale = useLocale();
  const [monthAnchor, setMonthAnchor] = useState(
    () => new Date(clock.getFullYear(), clock.getMonth(), 1),
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const grid = useMemo(() => buildMonthGrid(monthAnchor), [monthAnchor]);
  const monthLabel = formatMonthYear(monthAnchor, locale);
  const weekdayKeys: Array<keyof typeof COPY> = [
    'weekdayMon',
    'weekdayTue',
    'weekdayWed',
    'weekdayThu',
    'weekdayFri',
    'weekdaySat',
    'weekdaySun',
  ];

  const dayEvents = selectedKey ? eventsOnDay(events, selectedKey) : [];

  return (
    <View>
      <View
        className="flex-row items-center"
        style={{ justifyContent: 'space-between', marginBottom: 12 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage(COPY.prevMonth)}
          onPress={() => setMonthAnchor((d) => stepMonth(d, -1))}
          style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="chevron-back" size={22} color={colors['on-canvas']} />
        </Pressable>
        <Typo variant="body-m" weight="bold">
          {monthLabel}
        </Typo>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage(COPY.nextMonth)}
          onPress={() => setMonthAnchor((d) => stepMonth(d, 1))}
          style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="chevron-forward" size={22} color={colors['on-canvas']} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 4 }}>
        {weekdayKeys.map((k) => (
          <View key={k} style={{ flex: 1, alignItems: 'center' }}>
            <ScaledText style={{ fontSize: 12, color: colors['on-canvas-muted'] }}>
              {intl.formatMessage(COPY[k])}
            </ScaledText>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {grid.map((cell) => {
          const isEmpty = cell.day === 0;
          const hasEvent = !isEmpty && eventsOnDay(events, cell.key).length > 0;
          const isSelected = cell.key === selectedKey;
          return (
            <Pressable
              key={cell.slot}
              disabled={isEmpty}
              accessibilityRole="button"
              accessibilityLabel={isEmpty ? undefined : `${cell.day}`}
              onPress={() => {
                if (isEmpty) return;
                setSelectedKey((prev) => (prev === cell.key ? null : cell.key));
              }}
              style={{
                width: `${100 / 7}%`,
                aspectRatio: 1,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {!isEmpty && (
                <View
                  style={{
                    width: 36,
                    minHeight: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSelected ? colors.accent : 'transparent',
                  }}
                >
                  <Typo variant="body-s" color={isSelected ? 'always-light' : 'on-canvas'}>
                    {cell.day}
                  </Typo>
                </View>
              )}
              {hasEvent && !isEmpty && (
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 2.5,
                    backgroundColor: isSelected ? colors['canvas'] : colors.accent,
                    marginTop: 2,
                  }}
                />
              )}
            </Pressable>
          );
        })}
      </View>
      {selectedKey !== null && (
        <View style={{ marginTop: 16, gap: 16 }}>
          {dayEvents.length === 0 ? (
            <Typo variant="body-s" color="on-canvas-muted">
              {intl.formatMessage(COPY.noResults)}
            </Typo>
          ) : (
            dayEvents.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onRegister={onRegister}
                over={hasEnded(event, clock)}
              />
            ))
          )}
        </View>
      )}
    </View>
  );
}

export function EventCalendar({
  events,
  onRegister,
  now,
}: {
  events: readonly CalendarEvent[];
  onRegister: (event: CalendarEvent) => void;
  now?: Date;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const colors = useColors();
  const [showPast, setShowPast] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [kindFilter, setKindFilter] = useState<CalendarEventKind | 'all'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'month'>('list');

  const clock = useMemo(() => now ?? new Date(), [now]);
  const split = useMemo(() => splitEvents(events, clock), [events, clock]);

  const baseList = showPast ? split.past : split.upcoming;
  const afterKind = useMemo(() => filterEventsByKind(baseList, kindFilter), [baseList, kindFilter]);
  const filtered = useMemo(
    () => filterEventsBySearch(afterKind, searchQuery),
    [afterKind, searchQuery],
  );

  if (events.length === 0) return null;

  const isListEmpty = filtered.length === 0;

  return (
    <View className="bg-canvas" style={{ paddingTop: 8, paddingBottom: 32 }}>
      <View className="flex-row items-center" style={{ gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage(showPast ? COPY.past : COPY.upcoming)}
          accessibilityHint={intl.formatMessage(showPast ? COPY.showUpcoming : COPY.showPast)}
          accessibilityState={{ expanded: showPast }}
          onPress={() => setShowPast((past) => !past)}
          className="flex-row items-center active:opacity-80"
          style={{ gap: 4, minHeight: 44, flex: 1 }}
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
        <View className="flex-row items-center" style={{ gap: 6 }}>
          <Pressable
            testID="event-calendar-search-toggle"
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.searchToggle)}
            accessibilityState={{ selected: searchOpen }}
            onPress={() => setSearchOpen((v) => !v)}
            className="items-center justify-center rounded-full"
            style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
          >
            <Ionicons name="search" size={20} color={colors['on-canvas']} />
          </Pressable>
          <Pressable
            testID="event-calendar-filter-toggle"
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.filterToggle)}
            accessibilityState={{ selected: filterOpen }}
            onPress={() => setFilterOpen((v) => !v)}
            className="items-center justify-center rounded-full"
            style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
          >
            <Ionicons name="filter" size={20} color={colors['on-canvas']} />
          </Pressable>
          <Pressable
            testID="event-calendar-view-toggle"
            accessibilityRole="button"
            accessibilityLabel={intl.formatMessage(COPY.viewToggle)}
            accessibilityState={{ selected: viewMode === 'month' }}
            onPress={() => setViewMode((v) => (v === 'list' ? 'month' : 'list'))}
            className="items-center justify-center rounded-full"
            style={{ minWidth: sizes.tapTarget, minHeight: sizes.tapTarget }}
          >
            <Ionicons
              name={viewMode === 'list' ? 'calendar-outline' : 'list-outline'}
              size={20}
              color={colors['on-canvas']}
            />
          </Pressable>
        </View>
      </View>

      {searchOpen && (
        <View style={{ marginTop: 12 }}>
          <ScaledTextInput
            testID="event-calendar-search-input"
            accessibilityLabel={intl.formatMessage(COPY.searchPlaceholder)}
            placeholder={intl.formatMessage(COPY.searchPlaceholder)}
            placeholderTextColor={colors['on-canvas-muted']}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              borderWidth: 1,
              borderColor: colors['stroke'],
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 8,
              color: colors['on-canvas'],
            }}
          />
        </View>
      )}

      {filterOpen && (
        <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip
            label={intl.formatMessage(COPY.allKinds)}
            selected={kindFilter === 'all'}
            onPress={() => setKindFilter('all')}
          />
          {CALENDAR_KINDS.map((k) => (
            <Chip
              key={k}
              label={kindLabel(intl, k)}
              selected={kindFilter === k}
              onPress={() => setKindFilter(k)}
            />
          ))}
        </View>
      )}

      {viewMode === 'month' ? (
        <View style={{ marginTop: 16 }}>
          {isListEmpty ? (
            <Typo variant="body-s" color="on-canvas-muted">
              {intl.formatMessage(COPY.noResults)}
            </Typo>
          ) : (
            <MonthView
              events={filtered}
              onRegister={onRegister}
              clock={clock}
              intl={intl}
              colors={colors}
            />
          )}
        </View>
      ) : (
        <>
          {isListEmpty ? (
            <Typo variant="body-s" color="on-canvas-muted" className="mt-sm">
              {intl.formatMessage(COPY.noResults)}
            </Typo>
          ) : (
            byMonth(filtered, locale).map((month, index) => (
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
            ))
          )}
        </>
      )}
    </View>
  );
}
