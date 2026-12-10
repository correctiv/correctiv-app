import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import { kindOfPost } from '@correctiv/app-core/lib/dossiers';
import type { FeedItem } from '@correctiv/app-core/types/models';
import { Typo } from '@/components/ui';
import { useLocale } from '@/lib/store/core';
import { linearGradient, useColors } from '@/lib/theme';

import { KIND_ICONS, kindLabel } from './kinds';

const SHADE = linearGradient('linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 100%)');
const FILL = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;
const ICON_SHADOW = {
  textShadowColor: 'rgba(0,0,0,0.35)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 4,
} as const;

/** One post as a card: the picture under a shade with the title on it, or a plain card without one. */
function BentoCard({
  item,
  big,
  onPress,
}: {
  item: FeedItem;
  big: boolean;
  onPress: (item: FeedItem) => void;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const colors = useColors();
  const kind = kindOfPost(item);
  const meta = [
    kindLabel(intl, kind),
    item.publishedAt ? formatDateNumeric(item.publishedAt, locale) : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const picture = Boolean(item.imageUrl);
  const textColor = picture ? 'always-light' : 'on-canvas';

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="link"
      accessibilityLabel={`${item.title}, ${meta}`}
      className={picture ? 'justify-end overflow-hidden' : 'justify-end overflow-hidden bg-surface'}
      style={{
        minHeight: big ? 300 : 346,
        flex: big ? undefined : 1,
        backgroundColor: picture ? '#1a1a1a' : undefined,
        padding: big ? 14 : 14,
      }}
    >
      {picture ? (
        <>
          <Image
            source={{ uri: item.imageUrl ?? '' }}
            style={FILL}
            alt=""
            accessible={false}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={item.imageUrl ?? undefined}
          />
          <View
            pointerEvents="none"
            style={[{ position: 'absolute', right: 0, bottom: 0, left: 0, height: '83%' }, SHADE]}
          />
        </>
      ) : null}
      <View style={{ gap: 4 }}>
        <Typo
          variant={big ? 'headline-l' : 'headline-xs'}
          weight="bold"
          color={textColor}
          numberOfLines={big ? 4 : 7}
        >
          {item.title}
        </Typo>
        <Typo
          variant="byline"
          color={picture ? 'always-light' : 'on-canvas-muted'}
          style={picture ? { opacity: 0.8 } : undefined}
        >
          {meta}
        </Typo>
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ position: 'absolute', top: 14, right: 14 }}
      >
        <Ionicons
          name={KIND_ICONS[kind]}
          size={20}
          color={picture ? '#ffffff' : colors['on-canvas-muted']}
          style={picture ? ICON_SHADOW : undefined}
        />
      </View>
    </Pressable>
  );
}

/** The newest posts as a bento: one card the full width, then the next two side by side. */
export function DossierBento({
  items,
  onPress,
}: {
  items: readonly FeedItem[];
  onPress: (item: FeedItem) => void;
}) {
  const [first, ...rest] = items;
  if (!first) return null;
  return (
    <View style={{ gap: 8 }}>
      <BentoCard item={first} big onPress={onPress} />
      {rest.length > 0 ? (
        <View className="flex-row" style={{ gap: 8 }}>
          {rest.slice(0, 2).map((item) => (
            <BentoCard key={item.id} item={item} big={false} onPress={onPress} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
