import { useIntl } from 'react-intl';
import { View } from 'react-native';

import { Typo } from '@/components/ui';
import { RATING_LABELS } from '@correctiv/app-core/articles/rating';
import type { Claim } from '@correctiv/app-core/data/claims';
import { useColors } from '@/lib/theme';
import { toneFor } from './ClaimStatusTag';

/**
 * A verdict on its own, in the colours a checked claim wears: the same fill and label for
 * the same verdict wherever it is drawn, so a page that shows a rating needs no palette of
 * its own.
 */
export function RatingTag({
  rating,
  className,
}: {
  rating: NonNullable<Claim['rating']>;
  className?: string;
}) {
  const intl = useIntl();
  const colors = useColors();
  const tone = toneFor({ status: 'checked', rating } as Claim, colors);
  return (
    <View
      className={['self-start rounded-xs px-2xs py-4xs', className ?? ''].join(' ')}
      style={{ backgroundColor: tone.background }}
    >
      <Typo variant="body-s" weight="bold" style={{ fontSize: 11, color: tone.color }}>
        {intl.formatMessage(RATING_LABELS[rating])}
      </Typo>
    </View>
  );
}
