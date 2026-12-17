import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Badge, Rail, Typo } from '@/components/ui';
import { Teaser } from '@/components/teaser/Teaser';
import { ratingTone, RATING_LABELS } from '@correctiv/app-core/articles/rating';
import { formatMetaDate } from '@correctiv/app-core/lib/format';
import type { FeedItem } from '@correctiv/app-core/types/models';
import { sizes } from '@/lib/theme';
import { useLocale } from '@/lib/store/core';

/**
 * The badge every card carries, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/home.ts` (ADR 0026 §6). The headlines are the articles'.
 */
const COPY = defineMessages({
  badge: {
    id: 'home.factCheckBadge',
    defaultMessage: 'Fact check',
    description:
      "The badge on a card in the home screen's fact-check rail. core.reader.factcheckBadge is the same word inside the article document, where it is uppercased.",
  },
  verdictLabel: {
    id: 'home.factCheckVerdictLabel',
    defaultMessage: '{title}, {verdict}',
    description:
      'The spoken name of a fact check in the list with verdict badges. {title} is the headline and {verdict} the verdict, already translated.',
  },
});

/** The fact-check cards on Home: a row that scrolls sideways, or a list with verdict badges. */
export function FaktencheckRail({
  items,
  onPress,
  layout = 'rail',
}: {
  items: FeedItem[];
  onPress: (item: FeedItem) => void;
  layout?: 'rail' | 'list-rating';
}) {
  const intl = useIntl();
  const locale = useLocale();
  if (items.length === 0) return null;
  if (layout === 'list-rating') {
    return (
      <View>
        {items.map((item) => {
          const rating = item.rating;
          return (
            <Teaser
              key={item.id}
              layout="list-rating"
              title={item.title}
              accessibilityLabel={
                rating
                  ? intl.formatMessage(COPY.verdictLabel, {
                      title: item.title,
                      verdict: intl.formatMessage(RATING_LABELS[rating]),
                    })
                  : item.title
              }
              kicker={intl.formatMessage(COPY.badge)}
              date={item.publishedAt ? formatMetaDate(item.publishedAt, locale) : null}
              imageUrl={item.imageUrl}
              ratingTone={rating ? ratingTone(rating) : undefined}
              onPress={() => onPress(item)}
            />
          );
        })}
      </View>
    );
  }
  return (
    <Rail>
      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => onPress(item)}
          accessibilityRole="link"
          accessibilityLabel={item.title}
          className="rounded-md border border-stroke bg-canvas p-s active:opacity-80"
          style={{ width: sizes.railCard }}
        >
          <Badge label={intl.formatMessage(COPY.badge)} tone="emphasis" className="mb-2xs" />
          <Typo variant="headline-xs" numberOfLines={4}>
            {item.title}
          </Typo>
        </Pressable>
      ))}
    </Rail>
  );
}
