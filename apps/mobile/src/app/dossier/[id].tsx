import { useLocalSearchParams } from 'expo-router';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, FlatList, View, type ListRenderItemInfo } from 'react-native';

import { ArticleRow } from '@/components/feed/ArticleRow';
import { Hairline, ScreenHeader, Typo } from '@/components/ui';
import { dossiers, resolveDossier } from '@correctiv/app-core/data/dossiers';
import type { FeedItem } from '@correctiv/app-core/types/models';
import { useDossierPosts } from '@/lib/home/useDossiers';
import { openArticle } from '@/lib/openArticle';
import { sizes, useColors } from '@/lib/theme';

/**
 * Everything this screen says, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/dossier.ts` (ADR 0026 §6). The dossier's title and topic are
 * content from `@correctiv/app-core/data/dossiers`.
 */
const COPY = defineMessages({
  screenTitle: { id: 'dossier.screenTitle', defaultMessage: 'Dossier' },
  notFound: { id: 'dossier.notFound', defaultMessage: 'This dossier does not exist' },
  unknownId: {
    id: 'dossier.unknownId',
    defaultMessage: 'Unknown identifier "{id}".',
    description:
      'Shown when the dossier screen is opened with an identifier no dossier has. {id} is that identifier, unchanged, in quotation marks.',
  },
  noPosts: {
    id: 'dossier.noPosts',
    defaultMessage: 'The pieces of this dossier could not be loaded.',
  },
});

/** Every dossier the core defines, for the static web export (as `projekt/[id]` does). */
export function generateStaticParams(): { id: string }[] {
  return dossiers.map((dossier) => ({ id: dossier.id }));
}

const keyExtractor = (item: FeedItem) => item.id;

function renderItem({ item }: ListRenderItemInfo<FeedItem>) {
  return <ArticleRow item={item} onPress={openArticle} />;
}

/**
 * One dossier: its title and topic, and the newest pieces under its WordPress term.
 * The design's full dossier page (summary, media tabs) is not built; this is the list.
 */
export default function DossierScreen() {
  const intl = useIntl();
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dossier = resolveDossier(id ?? '');
  const posts = useDossierPosts(dossier?.id ?? '');

  return (
    <View className="flex-1 bg-canvas">
      <ScreenHeader title={intl.formatMessage(COPY.screenTitle)} />

      {!dossier ? (
        <View className="flex-1 items-center justify-center px-sm">
          <Typo variant="headline-s" className="text-center">
            {intl.formatMessage(COPY.notFound)}
          </Typo>
          <Typo variant="body-m" color="on-canvas-muted" className="mt-2xs text-center">
            {intl.formatMessage(COPY.unknownId, { id: id ?? '' })}
          </Typo>
        </View>
      ) : (
        <FlatList
          className="flex-1"
          data={posts ?? []}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerClassName="w-full self-center px-sm pt-m pb-2xl"
          contentContainerStyle={{ maxWidth: sizes.contentColumn }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="mb-m">
              <Typo variant="kicker-compact" color="accent">
                {dossier.kicker}
              </Typo>
              <Typo variant="headline-l" className="mt-3xs">
                {dossier.title}
              </Typo>
              {posts === undefined ? (
                <View className="py-l">
                  <ActivityIndicator color={colors.accent} />
                </View>
              ) : null}
              {posts === null ? (
                <Typo variant="body-s" color="on-canvas-muted" className="mt-s">
                  {intl.formatMessage(COPY.noPosts)}
                </Typo>
              ) : null}
            </View>
          }
          ItemSeparatorComponent={Hairline}
        />
      )}
    </View>
  );
}
