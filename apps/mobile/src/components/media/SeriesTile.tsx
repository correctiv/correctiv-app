import { Teaser } from '@/components/teaser/Teaser';
import type { PodcastSeries } from '@correctiv/app-core/data/podcasts';
import { sizes } from '@/lib/theme';

/** Podcast tile in the series rail: a series as a rail teaser with a square cover. */
export function SeriesTile({
  series,
  onPress,
}: {
  series: PodcastSeries;
  onPress: (series: PodcastSeries) => void;
}) {
  return (
    <Teaser
      layout="rail"
      title={series.title}
      author={series.publisher}
      imageUrl={series.imageUrl}
      imageIcon="mic-outline"
      imageAspectRatio={1}
      width={sizes.railTile}
      onPress={() => onPress(series)}
    />
  );
}
