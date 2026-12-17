import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import type { LocalSpotlightIssue } from '@correctiv/app-core/data/local-spotlight';
import { formatEditionDate, formatMetaDate } from '@correctiv/app-core/lib/format';

import { SplitRow, Thumbnail, Typo } from '@/components/ui';
import { useLocale } from '@/lib/store/core';

/**
 * The newsletter's own blue, which the design draws and no token names. It is the
 * sender's identity (the brand rule: a local edition wears its sender's mark), so it is
 * the one colour in this card that is not the app's.
 */
const SPOTLIGHT_BLUE = '#2c63da';

const COPY = defineMessages({
  issueOf: {
    id: 'home.localSpotlight.issue',
    defaultMessage: 'Issue {date}',
    description:
      'Beside the mark over the local newsletter card. {date} is the day the issue came out, written out without the year, such as 23 November.',
  },
  newsletterOf: {
    id: 'home.localSpotlight.newsletter',
    defaultMessage: 'Newsletter of {date}',
    description:
      'The last line of the local newsletter card: which issue it is. {date} is the day the issue came out, as digits such as 23.11.2026.',
  },
  label: {
    id: 'home.localSpotlight.label',
    defaultMessage: '{kicker}: {title}. Spotlight {city}, newsletter of {date}',
    description:
      'The accessible name of the local newsletter card. {kicker} is the subject area, {title} the headline, {city} the city the edition is written for and {date} the day the issue came out, as digits.',
  },
});

/**
 * The local edition's newest issue as one card: the mark and the date over a picture, the
 * subject, the title and which issue it is. The whole card is one link to the issue.
 */
export function LocalSpotlight({
  issue,
  onPress,
}: {
  issue: LocalSpotlightIssue;
  onPress: (issue: LocalSpotlightIssue) => void;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const date = formatMetaDate(issue.date, locale);
  const edition = formatEditionDate(issue.date, locale);

  return (
    <View>
      <SplitRow className="mb-s">
        <Typo variant="body-m" weight="bold" style={{ color: SPOTLIGHT_BLUE }}>
          {`SPOTLIGHT ${issue.city.toUpperCase()}`}
        </Typo>
        <Typo variant="body-s" color="on-canvas-muted">
          {intl.formatMessage(COPY.issueOf, { date: edition })}
        </Typo>
      </SplitRow>
      <Pressable
        onPress={() => onPress(issue)}
        accessibilityRole="link"
        accessibilityLabel={intl.formatMessage(COPY.label, {
          kicker: issue.kicker,
          title: issue.subject,
          city: issue.city,
          date,
        })}
        className="active:opacity-70"
      >
        <Thumbnail uri={issue.imageUrl} aspectRatio={16 / 9} />
        <Typo variant="body-s" weight="bold" color="accent" className="mt-s">
          {issue.kicker}
        </Typo>
        <Typo variant="headline-m" className="mt-2xs">
          {issue.subject}
        </Typo>
        <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
          {intl.formatMessage(COPY.newsletterOf, { date })}
        </Typo>
      </Pressable>
    </View>
  );
}
