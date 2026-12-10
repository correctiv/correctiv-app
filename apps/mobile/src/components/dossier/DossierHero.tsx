import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useIntl, defineMessages } from 'react-intl';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import { COPY as STACK_COPY } from '@/components/home/DossierStack';
import { Typo } from '@/components/ui';
import { useLocale } from '@/lib/store/core';
import { linearGradient, sizes } from '@/lib/theme';

const COPY = defineMessages({
  summary: {
    id: 'dossier.summary',
    defaultMessage: 'Summary',
    description: 'The heading of the short text that says what a dossier is about.',
  },
  about: {
    id: 'dossier.about',
    defaultMessage: 'What it is about',
    description: 'The small line over the summary of a dossier.',
  },
  follow: {
    id: 'dossier.follow',
    defaultMessage: 'Follow',
    description: 'The button that starts following a dossier.',
  },
  following: {
    id: 'dossier.following',
    defaultMessage: 'Following',
    description: 'The button of a dossier that is followed; pressing it stops following.',
  },
  share: {
    id: 'dossier.share',
    defaultMessage: 'Share',
    description: 'The button that hands a dossier to the share sheet.',
  },
});

/** The picture's height at the design's 375 wide, and where the text band begins in it. */
const HERO_RATIO = 650 / 375;
const BAND_TOP_RATIO = 458 / 375;

const SHADE = linearGradient(
  'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 89%, rgba(0,0,0,0.85) 94%, rgba(0,0,0,1) 100%)',
);

const FILL = { position: 'absolute', top: 0, right: 0, left: 0 } as const;
const PILL = { backgroundColor: 'rgba(0,0,0,0.5)', minHeight: 34 } as const;

function Pill({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="flex-row items-center justify-center rounded-full px-s"
      style={[PILL, { gap: 5 }]}
    >
      <Ionicons name={icon} size={16} color="#ffffff" />
      <Typo variant="body-m" weight="semibold" color="always-light">
        {label}
      </Typo>
    </Pressable>
  );
}

/**
 * The top of a dossier page: the newest post's picture under a shade, the topic, title and
 * last update on it, and below them the two pills and the summary on black.
 */
export function DossierHero({
  kicker,
  title,
  cover,
  updatedAt,
  count,
  summary,
  followed,
  onFollow,
  onShare,
}: {
  kicker: string;
  title: string;
  cover: string | null;
  updatedAt: string | null;
  count: number;
  summary?: string;
  followed: boolean;
  onFollow: () => void;
  onShare: () => void;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const { width } = useWindowDimensions();
  const column = Math.min(width, sizes.contentColumn);
  const height = Math.round(column * HERO_RATIO);

  return (
    <View style={{ backgroundColor: '#000000' }}>
      <View style={[FILL, { height }]}>
        {cover ? (
          <Image
            source={{ uri: cover }}
            style={{ width: '100%', height }}
            alt=""
            accessible={false}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={cover}
          />
        ) : null}
      </View>
      <View style={[FILL, { height }, SHADE]} pointerEvents="none" />
      <View className="px-sm" style={{ paddingTop: Math.round(column * BAND_TOP_RATIO) }}>
        <Typo variant="kicker-compact" weight="semibold" color="always-light" numberOfLines={1}>
          {kicker}
        </Typo>
        <Typo variant="headline-xl" color="always-light" className="mt-4xs">
          {title}
        </Typo>
        {updatedAt ? (
          <Typo variant="byline" color="always-light" className="mt-2xs" style={{ opacity: 0.75 }}>
            {intl.formatMessage(STACK_COPY.meta, {
              date: formatDateNumeric(updatedAt, locale),
              count,
            })}
          </Typo>
        ) : null}
        <View
          className="mt-s flex-row gap-xs pb-sm"
          accessibilityLabel={intl.formatMessage(COPY.summary)}
        >
          <Pill
            icon={followed ? 'checkmark' : 'add'}
            label={intl.formatMessage(followed ? COPY.following : COPY.follow)}
            onPress={onFollow}
          />
          <Pill icon="share-outline" label={intl.formatMessage(COPY.share)} onPress={onShare} />
        </View>
        {summary ? (
          <View className="pb-m" style={{ gap: 6 }}>
            <Typo
              variant="kicker-compact"
              weight="semibold"
              color="always-light"
              style={{ opacity: 0.6 }}
            >
              {intl.formatMessage(COPY.about)}
            </Typo>
            <Typo variant="body-l" color="always-light">
              {summary}
            </Typo>
          </View>
        ) : (
          <View className="pb-m" />
        )}
      </View>
    </View>
  );
}
