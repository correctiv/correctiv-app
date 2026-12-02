import { Teaser } from '@/components/teaser/Teaser';
import { formatDate } from '@correctiv/app-core/lib/format';
import type { FeedItem } from '@correctiv/app-core/types/models';
import { useLocale } from '@/lib/store/core';

/** Compact list row for "Neueste Recherchen": a feed item as a teaser without an image. */
export function ArticleRow({
  item,
  onPress,
}: {
  item: FeedItem;
  onPress: (item: FeedItem) => void;
}) {
  const locale = useLocale();
  return (
    <Teaser
      layout="list"
      title={item.title}
      author={item.author}
      date={item.publishedAt ? formatDate(item.publishedAt, locale) : null}
      onPress={() => onPress(item)}
    />
  );
}
