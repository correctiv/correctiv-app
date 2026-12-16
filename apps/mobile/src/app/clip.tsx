import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, ScrollView, View } from 'react-native';

import { RatingTag } from '@/components/participate/RatingTag';
import { Button, ContentColumn, ScreenHeader, Typo } from '@/components/ui';
import { clipArticleFor } from '@correctiv/app-core/data/clip-articles';
import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import type { Video } from '@correctiv/app-core/types/models';
import { useScreenLayout } from '@/lib/home/layout';
import { openScreen } from '@/lib/navigation/linkEntry';
import { openClipArticle } from '@/lib/navigation/openClip';
import { openLink } from '@/lib/openLink';
import { shareArticle } from '@/lib/shareArticle';
import { useCoreActions, useLocale, useVideoChannel } from '@/lib/store/core';
import { colors } from '@/lib/theme';

/**
 * Everything this screen says, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/video.ts` (ADR 0026 §6).
 */
const COPY = defineMessages({
  screenTitle: { id: 'clip.screenTitle', defaultMessage: 'Clip' },
  notFound: { id: 'clip.notFound', defaultMessage: 'This clip does not exist' },
  readArticle: {
    id: 'clip.readArticle',
    defaultMessage: 'Read the article',
    description:
      'The button on a clip’s own page, and on the clip in the feed, that opens the full article the clip was cut from.',
  },
  fullscreen: {
    id: 'clip.fullscreen',
    defaultMessage: 'Full screen',
    description: 'The button on a clip’s own page that plays the clip on the video screen.',
  },
  share: {
    id: 'clip.share',
    defaultMessage: 'Share',
    description: 'The button on a clip’s own page that hands the clip to the share sheet.',
  },
  moreInVideo: { id: 'clip.moreInVideo', defaultMessage: 'More in Video' },
  openClip: {
    id: 'clip.openClip',
    defaultMessage: 'Open clip: {title}',
    description:
      'The accessible name of a preview in the list of further clips. {title} is the clip’s title.',
  },
});

/** How many other clips the page offers. */
const MORE_COUNT = 3;

/**
 * The page of a clip: the verdict of the fact check it was cut from, the title, the text,
 * the way into the full article and further clips. Dark in both appearances, like the feed
 * it is opened from.
 */
export default function ClipScreen() {
  const intl = useIntl();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { videos } = useVideoChannel('clips');
  const video = videos.find((entry) => entry.id === id) ?? null;

  return (
    <View className="flex-1 bg-always-dark">
      <ScreenHeader title={intl.formatMessage(COPY.screenTitle)} dark />
      {video ? (
        <ClipPageBody video={video} more={videos.filter((o) => o.id !== video.id)} />
      ) : (
        <View className="flex-1 items-center justify-center px-sm">
          <Typo variant="headline-s" color="always-light" className="text-center">
            {intl.formatMessage(COPY.notFound)}
          </Typo>
        </View>
      )}
    </View>
  );
}

/** The video tab "Mehr in Video" leads to, where the layout carries one. */
const VIDEO_SCREEN = 'video';

function ClipPageBody({ video, more }: { video: Video; more: readonly Video[] }) {
  const intl = useIntl();
  const locale = useLocale();
  const actions = useCoreActions();
  const article = clipArticleFor(video.id);
  const hasVideoTab = useScreenLayout(VIDEO_SCREEN) !== null;

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <ContentColumn className="px-sm pb-2xl pt-m">
        {article ? <RatingTag rating={article.rating} /> : null}
        <Typo
          variant="headline-xl"
          color="always-light"
          accessibilityRole="header"
          className="mt-xs"
        >
          {video.title}
        </Typo>
        <Typo variant="body-m" color="always-light" className="mt-2xs" style={{ opacity: 0.8 }}>
          {formatDateNumeric(video.publishedAt, locale)}
        </Typo>

        <View className="mt-m flex-row gap-s">
          <PageAction
            icon="expand-outline"
            label={intl.formatMessage(COPY.fullscreen)}
            onPress={() => {
              void actions.video.play(video);
              router.push('/video');
            }}
          />
          <PageAction
            icon="share-outline"
            label={intl.formatMessage(COPY.share)}
            onPress={() => shareArticle(video.url, video.title)}
          />
        </View>

        {article ? (
          <>
            <Typo variant="body-m" color="always-light" className="mt-m">
              {article.text}
            </Typo>
            <Button
              title={intl.formatMessage(COPY.readArticle)}
              className="mt-m"
              onPress={() => openLink(article.url)}
            />
          </>
        ) : null}

        {more.length > 0 ? (
          <View className="mt-ml gap-s">
            {!hasVideoTab ? (
              <Typo variant="headline-m" color="always-light" accessibilityRole="header">
                {intl.formatMessage(COPY.moreInVideo)}
              </Typo>
            ) : (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={intl.formatMessage(COPY.moreInVideo)}
                onPress={() => openScreen(VIDEO_SCREEN)}
                className="flex-row items-center gap-2xs active:opacity-80"
              >
                <Typo variant="headline-m" color="always-light" accessible={false}>
                  {intl.formatMessage(COPY.moreInVideo)}
                </Typo>
                <Ionicons name="chevron-forward" size={20} color={colors['always-light']} />
              </Pressable>
            )}
            <View className="flex-row gap-s">
              {more.slice(0, MORE_COUNT).map((other) => (
                <Pressable
                  key={other.id}
                  accessibilityRole="button"
                  accessibilityLabel={intl.formatMessage(COPY.openClip, { title: other.title })}
                  onPress={() => openClipArticle(other.id)}
                  className="flex-1 gap-2xs active:opacity-80"
                >
                  <Image
                    source={other.thumbnailUrl ? { uri: other.thumbnailUrl } : undefined}
                    style={{ width: '100%', aspectRatio: 9 / 16, borderRadius: 12 }}
                    contentFit="cover"
                    accessible={false}
                  />
                  <Typo variant="body-s" color="always-light" numberOfLines={3}>
                    {other.title}
                  </Typo>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ContentColumn>
    </ScrollView>
  );
}

function PageAction({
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
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-row items-center gap-2xs rounded-full bg-always-light/15 px-s py-2xs active:opacity-80"
    >
      <Ionicons name={icon} size={20} color={colors['always-light']} />
      <Typo variant="body-m" weight="semibold" color="always-light">
        {label}
      </Typo>
    </Pressable>
  );
}
