import { defineMessages, useIntl } from 'react-intl';

import { Teaser } from '@/components/teaser/Teaser';
import { FEEDS } from '@correctiv/app-core/data/feeds.config';
import { formatDateShort } from '@correctiv/app-core/lib/format';
import type { FeedItem } from '@correctiv/app-core/types/models';

import { useArticleMeta } from '@/lib/articles/useArticleMeta';
import { useTeaserReading } from '@/lib/reading';
import { useLocale } from '@/lib/store/core';

/**
 * The two words the hero adds to a feed item, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/article.ts` (ADR 0026 §6). Everything else on this card
 * is the article's own.
 *
 * `readingTime` is an ICU plural whose two German forms happen to be identical,
 * and it is written out anyway: the unit is invariant in German and is not in
 * English, and a plural spelled as one string is the kind of thing that only
 * looks fine until the second language.
 */
const COPY = defineMessages({
  kickerFallback: {
    id: 'article.kickerFallback',
    defaultMessage: 'Investigation',
    description:
      'The label over an article teaser whose feed names no section: a piece of research.',
  },
  readingTime: {
    id: 'article.readingTime',
    defaultMessage: '{count, plural, one {# min read} other {# min read}}',
    description:
      'Under a headline in the feed. {count} is a number of minutes, and both branches read the same in English because English has no separate singular here; a language that has one needs both.',
  },
});

/**
 * The lead research item on Home: a feed item as a teaser in the lead layout, which
 * is where the drawing and the reasons for it live (`teaser/Teaser.tsx`).
 *
 * What stays here is the item's. The draft gives the hero a kicker unconditionally,
 * so a feed without a badge of its own falls back to "Recherche". The main feed
 * deliberately has none, which is the common case and left the hero bare. The byline
 * carries CORRECTIV's own reading time rather than a computed one, and it now comes
 * with the feed item instead of costing a page fetch — see `useArticleMeta` for what
 * that cost on the web target.
 */
export function ArticleHero({
  item,
  compact = false,
  onPress,
}: {
  item: FeedItem;
  /** Topic, title and date only, as a lead inside a section draws it. */
  compact?: boolean;
  onPress: (item: FeedItem) => void;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const { heroImageUrl: imageUrl, readingMinutes } = useArticleMeta(
    item.url,
    item.imageUrl ?? undefined,
    item.readingMinutes,
  );
  const { read, fresh } = useTeaserReading(item);

  return (
    <Teaser
      layout="lead"
      read={read}
      fresh={fresh}
      title={item.title}
      kicker={
        (compact ? item.categories[0] : undefined) ??
        FEEDS[item.feed]?.badge ??
        intl.formatMessage(COPY.kickerFallback)
      }
      excerpt={compact ? undefined : item.teaser}
      imageUrl={imageUrl}
      author={compact ? null : item.author}
      date={formatDateShort(item.publishedAt, locale)}
      extra={
        !compact && readingMinutes
          ? intl.formatMessage(COPY.readingTime, { count: readingMinutes })
          : null
      }
      onPress={() => onPress(item)}
    />
  );
}
