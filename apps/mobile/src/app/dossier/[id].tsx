import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dossiers, resolveDossier } from '@correctiv/app-core/data/dossiers';
import {
  dossierShareUrl,
  kindsOf,
  postsOfKind,
  splitFeatured,
} from '@correctiv/app-core/lib/dossiers';
import { ArticleRow } from '@/components/feed/ArticleRow';
import { DossierBento } from '@/components/dossier/DossierBento';
import { DossierHero } from '@/components/dossier/DossierHero';
import { DossierKindBar, type DossierSegment } from '@/components/dossier/DossierKindBar';
import { GlassButton } from '@/components/ui/GlassButton';
import { HEADER_COPY } from '@/components/ui/ScreenHeaderBar';
import { Hairline, ScreenHeader, Typo } from '@/components/ui';
import { useDossierPosts } from '@/lib/home/useDossiers';
import { goBack } from '@/lib/navigation/goBack';
import { openArticle } from '@/lib/openArticle';
import { shareArticle } from '@/lib/shareArticle';
import { useCoreActions, useIsFollowing } from '@/lib/store/core';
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
  latest: {
    id: 'dossier.latest',
    defaultMessage: 'New in the dossier',
    description: 'The heading over the newest three pieces of a dossier.',
  },
  more: {
    id: 'dossier.more',
    defaultMessage: 'More pieces',
    description: 'The heading over the older pieces of a dossier, listed under the newest ones.',
  },
  filtered: {
    id: 'dossier.filtered',
    defaultMessage: 'All pieces of this type',
    description: 'The heading over the list shown when one type of piece is chosen in a dossier.',
  },
});

/** Every dossier the core defines, for the static web export (as `projekt/[id]` does). */
export function generateStaticParams(): { id: string }[] {
  return dossiers.map((dossier) => ({ id: dossier.id }));
}

/**
 * One dossier: a hero with the summary, the newest pieces as a bento and the rest as a list,
 * with a glass bar over it that narrows the page to one type of piece.
 */
export default function DossierScreen() {
  const intl = useIntl();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dossier = resolveDossier(id ?? '');
  const posts = useDossierPosts(dossier?.id ?? '');
  const followed = useIsFollowing(dossier?.id ?? '');
  const actions = useCoreActions();
  const [segment, setSegment] = useState<DossierSegment>('overview');

  const items = useMemo(() => posts ?? [], [posts]);
  const kinds = useMemo(() => kindsOf(items), [items]);
  const shown = segment === 'overview' ? items : postsOfKind(items, segment);
  const { featured, rest } = splitFeatured(items);

  if (!dossier) {
    return (
      <View className="flex-1 bg-canvas">
        <ScreenHeader title={intl.formatMessage(COPY.screenTitle)} />
        <View className="flex-1 items-center justify-center px-sm">
          <Typo variant="headline-s" className="text-center">
            {intl.formatMessage(COPY.notFound)}
          </Typo>
          <Typo variant="body-m" color="on-canvas-muted" className="mt-2xs text-center">
            {intl.formatMessage(COPY.unknownId, { id: id ?? '' })}
          </Typo>
        </View>
      </View>
    );
  }

  const newest = items[0];
  const heading = (text: string) => (
    <Typo variant="headline-m" weight="bold" className="mb-s">
      {text}
    </Typo>
  );

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="w-full self-center pb-2xl"
        contentContainerStyle={{ maxWidth: sizes.contentColumn }}
      >
        <DossierHero
          kicker={dossier.kicker}
          title={dossier.title}
          cover={newest?.imageUrl ?? null}
          updatedAt={newest?.publishedAt ?? null}
          count={items.length}
          summary={dossier.summary}
          followed={followed}
          onFollow={() => actions.following.toggle(dossier.id)}
          onShare={() => shareArticle(dossierShareUrl(dossier.id), dossier.title)}
        />

        {posts === undefined ? (
          <View className="py-l">
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : null}
        {posts === null ? (
          <Typo variant="body-s" color="on-canvas-muted" className="px-sm pt-m">
            {intl.formatMessage(COPY.noPosts)}
          </Typo>
        ) : null}

        {segment === 'overview' && featured.length > 0 ? (
          <View className="px-sm pt-m">
            {heading(intl.formatMessage(COPY.latest))}
            <DossierBento items={featured} onPress={openArticle} />
          </View>
        ) : null}

        {(segment === 'overview' ? rest : shown).length > 0 ? (
          <View className="px-sm pt-m">
            {heading(intl.formatMessage(segment === 'overview' ? COPY.more : COPY.filtered))}
            {(segment === 'overview' ? rest : shown).map((item, i) => (
              <View key={item.id}>
                {i > 0 ? <Hairline /> : null}
                <ArticleRow item={item} onPress={openArticle} />
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View
        pointerEvents="box-none"
        className="absolute inset-x-0 top-0 items-center"
        style={{ paddingTop: insets.top + 8 }}
      >
        <View
          pointerEvents="box-none"
          className="w-full flex-row items-center px-sm"
          style={{ maxWidth: sizes.contentColumn, gap: 8 }}
        >
          <GlassButton
            icon="chevron-back"
            label={intl.formatMessage(HEADER_COPY.back)}
            onPress={goBack}
          />
          <DossierKindBar kinds={kinds} value={segment} onChange={setSegment} />
        </View>
      </View>
    </View>
  );
}
