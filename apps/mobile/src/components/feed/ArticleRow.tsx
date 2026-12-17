import { Teaser } from '@/components/teaser/Teaser';
import { formatMetaDate } from '@correctiv/app-core/lib/format';
import type { FeedItem } from '@correctiv/app-core/types/models';
import { useTeaserReading } from '@/lib/reading';
import { useLocale } from '@/lib/store/core';

/**
 * A feed item as a list row: "Neueste Recherchen" without pictures, or with them.
 *
 * With `image`, the row is the design's: the item's first category over the title as
 * its topic, the date alone on the meta line, and the picture on the right. The picture
 * is the one the feed brought; a row does not fetch the article page for one, as the
 * lead does, because a list of them would fetch a page per row.
 */
export function ArticleRow({
  item,
  image = false,
  onPress,
}: {
  item: FeedItem;
  image?: boolean;
  onPress: (item: FeedItem) => void;
}) {
  const locale = useLocale();
  const date = item.publishedAt ? formatMetaDate(item.publishedAt, locale) : null;
  const { read, fresh } = useTeaserReading(item);
  if (image) {
    return (
      <Teaser
        layout="list-image"
        read={read}
        fresh={fresh}
        title={item.title}
        kicker={item.categories[0]}
        date={date}
        imageUrl={item.imageUrl}
        onPress={() => onPress(item)}
      />
    );
  }
  return (
    <Teaser
      layout="list"
      read={read}
      fresh={fresh}
      title={item.title}
      author={item.author}
      date={date}
      onPress={() => onPress(item)}
    />
  );
}
