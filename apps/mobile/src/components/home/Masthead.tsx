import { Image } from 'expo-image';
import { defineMessages, useIntl } from 'react-intl';
import { View } from 'react-native';

import { berlinCalendarDate, type Instant } from '@correctiv/app-core/lib/berlin-time';
import { formatDateWeekdayShort } from '@correctiv/app-core/lib/format';

import signet from '@/assets/images/signet.svg';
import { Typo, useNavBand } from '@/components/ui';
import { GLASS_BUTTON_SIZE } from '@/components/ui/GlassButton';
import { spacingPx, useColors } from '@/lib/theme';
import { useLocale, useNewArticleCount } from '@/lib/store/core';

const COPY = defineMessages({
  news: {
    id: 'home.header.news',
    defaultMessage: '{count, plural, one {# new article} other {# new articles}}',
    description:
      'Under the date at the top of Home: how many articles appeared since the reader last opened the app and are still unread. {count} is at least 1.',
  },
});

/**
 * How many articles are new since the last visit, over a highlighter stroke.
 *
 * The stroke is the design's: 9 of the line's 23 px, starting 9 px down, in
 * `accent-container` and 4 px wider than the words on both sides. Spelled as shares of the
 * line so it grows with the reader's text size. Its 3 px corners are not on the radius scale, and
 * `sm` is the nearest step. Without anything new the line is not drawn at all, as the
 * design asks, rather than saying "0".
 */
function NewsLine() {
  const intl = useIntl();
  const count = useNewArticleCount();
  if (count === 0) return null;
  return (
    <View className="self-start">
      <View
        className="absolute rounded-sm bg-accent-container"
        style={{ left: -spacingPx['3xs'], right: -spacingPx['3xs'], top: '39%', bottom: '22%' }}
      />
      <Typo variant="body-m">{intl.formatMessage(COPY.news, { count })}</Typo>
    </View>
  );
}

/** The signet's size in the design; the file's own proportions (55.4 by 58.6). */
const SIGNET = { width: 29, height: 31 } as const;

/**
 * The speech bubble without its tail, which is what the design lines up with the buttons'
 * middle: the tail hangs below it, so centring the whole signet would sit it too high.
 */
const SIGNET_BODY = Math.round((SIGNET.height * 37.9) / 58.6);

/**
 * The mark a screen can be headed with instead of its name: the signet, and the fold's
 * day under it as the screen's title.
 *
 * It was `HomeHeader`, the one screen's masthead, and it is the `mark` half of the
 * `screen-header` block since [ADR 0075](../../../../../adr/0075-a-document-carries-its-own-words-and-a-screen-says-what-it-is-called.md)
 * §6 — the block prints a screen's title, and a screen whose document asks for the mark
 * gets this row in its place. Home is the screen that asks for it today, and the name no
 * longer says so, because the one thing the newsroom can now do is ask for it somewhere
 * else.
 *
 * The date is what makes the screen read as today's edition instead of a static
 * list. The design draft carries it, as "Freitag, 12. Juni" in German
 * (`formatDateWeekdayShort`). It replaces the fixed tagline, which said the same thing
 * on every launch.
 *
 * **`instant` is the screen's, not this component's own read of the clock.**
 * Reading `new Date()` here answered a different question from the one the fold
 * below it answers: the workbench playhead moves the sections (`useHomeInstant`,
 * `lib/home/clock.ts`) but left the header on the machine's real date, so a
 * simulated evening in October showed a masthead still dated today (#254). The
 * instant is a parameter for the same reason it is one throughout the core
 * (ADR 0039 §8): the screen owns the one clock, and every place that draws a time
 * takes it rather than asking again.
 *
 * `berlinCalendarDate`, not `new Date(instant)`: the document is folded on Berlin's
 * calendar (ADR 0059 §6), and the header names the same day rather than whatever day
 * the device's own zone reads that instant as.
 *
 * **The signet sits between the round buttons** where a tab screen has them
 * ([ADR 0089](../../../../../adr/0089-the-navigation-names-the-header-buttons.md)): the
 * design draws it in their band, so it pulls itself up into the space `Screen` leaves for
 * them (`useNavBand`) and scrolls away under them with the page. Without the buttons it
 * stands on its own line above the day.
 *
 * The year is left out, as in the design: the screen only ever shows today.
 */
export function Masthead({
  instant,
  date = true,
  news = false,
}: {
  readonly instant: Instant;
  /** Whether the day is printed under the mark. The `date` setting of `screen-header`. */
  readonly date?: boolean;
  /** Whether the count of new articles follows the day. The `news` setting. */
  readonly news?: boolean;
}) {
  const locale = useLocale();
  const colors = useColors();
  const band = useNavBand();
  return (
    <View className="mb-m">
      <View
        className={band > 0 ? 'items-center' : 'items-center mb-s'}
        style={
          band > 0
            ? {
                marginTop: -band,
                height: band,
                paddingTop: spacingPx.xs + (GLASS_BUTTON_SIZE - SIGNET_BODY) / 2,
              }
            : undefined
        }
      >
        <Image
          source={signet}
          style={SIGNET}
          contentFit="contain"
          tintColor={colors['on-canvas']}
          accessibilityLabel="CORRECTIV"
        />
      </View>
      {date && (
        <Typo variant="headline-l">
          {formatDateWeekdayShort(berlinCalendarDate(instant), locale)}
        </Typo>
      )}
      {date && news && (
        <View className="mt-4xs">
          <NewsLine />
        </View>
      )}
    </View>
  );
}
