import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { SampleHitRow, sampleTarget } from '@/components/discover/SampleHitRow';
import { useScreenLinker } from '@/lib/navigation/screenLink';
import { ArticleRow } from '@/components/feed/ArticleRow';
import { KeyboardAvoiding } from '@/components/keyboard/KeyboardAvoiding';
import {
  ContentColumn,
  Hairline,
  Overline,
  ScreenHeader,
  ScaledTextInput,
  Typo,
} from '@/components/ui';
import { MIN_SEARCH_QUERY, searchProjectHits } from '@correctiv/app-core/stores/search';
import type { FeedItem } from '@correctiv/app-core/types/models';
import { openArticle } from '@/lib/openArticle';
import { useGlass } from '@/components/ui/glass';
import { useCoreActions, useReachable } from '@/lib/store/core';
import { sizes, typography, useColors } from '@/lib/theme';
import { useDebounced } from '@/lib/useDebounced';

const DEBOUNCE_MS = 300;

/**
 * Everything a person reads on this screen, in ENGLISH; the German that ships is
 * `packages/catalogue/src/de/search.ts`.
 *
 * `noResults` carries its own quotation marks. German sets them low-then-high and
 * English does not, so the marks are part of the sentence and belong with the
 * language rather than in the markup.
 */
const COPY = defineMessages({
  screenTitle: {
    id: 'search.screenTitle',
    defaultMessage: 'Search',
    description: 'The title of the articles and dossiers search screen.',
  },
  placeholder: {
    id: 'search.placeholder',
    defaultMessage: 'Articles, dossiers, topics',
    description: 'The hint inside the empty search field on the search screen.',
  },
  close: {
    id: 'search.close',
    defaultMessage: 'Close search',
    description:
      'The accessible name of the round button left of the search field that leaves the search.',
  },
  fieldLabel: { id: 'search.fieldLabel', defaultMessage: 'Search term' },
  hint: {
    id: 'search.hint',
    defaultMessage:
      'Search across investigations, fact checks, projects, podcasts and ways to take part.',
  },
  articlesHeading: {
    id: 'search.articlesHeading',
    defaultMessage: 'Articles',
    description: 'The heading over the article results of the search.',
  },
  projectsHeading: { id: 'search.projectsHeading', defaultMessage: 'From the projects' },
  noResults: {
    id: 'search.noResults',
    defaultMessage: 'No hits for "{query}".',
    description:
      'Shown when a search finds nothing. {query} is what was typed, unchanged, in quotation marks.',
  },
});

/**
 * Full-text search over correctiv.org, with a local fallback.
 *
 * The cascade itself — live first, the loaded feeds on an error or an empty result
 * — is `@correctiv/app-core/stores/search`, tested there against a seeded store.
 * What is left here is the screen's own: a debounce, a spinner, and which of the
 * three empty states to show.
 *
 * The project hits (podcasts, callouts, backstage, publishing) are not in the feeds
 * and are matched locally by `searchProjectHits`, in the same module — without a
 * debounce, because that costs nothing.
 */
export default function SucheScreen() {
  const intl = useIntl();
  const linker = useScreenLinker();
  const colors = useColors();
  const glass = useGlass();
  const actions = useCoreActions();
  const reachable = useReachable();
  const [query, setQuery] = useState('');
  const trimmed = query.trim();
  const debounced = useDebounced(trimmed, DEBOUNCE_MS);

  const [articles, setArticles] = useState<FeedItem[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (debounced.length < MIN_SEARCH_QUERY) {
      setArticles([]);
      setSearching(false);
      return;
    }
    let active = true;

    // setState sits in the inner async run, not in the effect body, which is what
    // keeps this safe for the React compiler.
    const run = async () => {
      setSearching(true);
      const hits = await actions.search.run(debounced);
      if (active) setArticles(hits);
    };

    run().finally(() => {
      if (active) setSearching(false);
    });

    return () => {
      // A superseded run writes nothing: the latest input wins.
      active = false;
    };
  }, [debounced, actions]);

  // Memoised because it builds a fresh array and the list below is keyed off it;
  // the match itself is the core's, tested there beside the feed search.
  const sampleHits = useMemo(() => searchProjectHits(trimmed, reachable), [trimmed, reachable]);

  const tooShort = debounced.length < MIN_SEARCH_QUERY;
  const nothingFound = !tooShort && !searching && articles.length === 0 && sampleHits.length === 0;

  return (
    <View className="flex-1 bg-canvas">
      {/* A named exception in ADR 0030: the drawn bar on every platform, because
          the platform's own search field is a different interaction on each of
          them and this screen's three empty states are bound to this one. */}
      <ScreenHeader
        title={intl.formatMessage(COPY.screenTitle)}
        drawnBar
        closeLabel={intl.formatMessage(COPY.close)}
      >
        <View
          className="flex-row items-center rounded-full border px-s"
          style={[{ minHeight: sizes.tapTarget }, glass]}
        >
          <Ionicons name="search" size={18} color={colors['on-canvas-muted']} />
          <ScaledTextInput
            value={query}
            onChangeText={setQuery}
            placeholder={intl.formatMessage(COPY.placeholder)}
            placeholderTextColor={colors['grey-500']}
            accessibilityLabel={intl.formatMessage(COPY.fieldLabel)}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            className="ml-xs flex-1"
            style={[
              typography['body-m'],
              { color: colors['on-canvas'], minHeight: sizes.tapTarget },
            ]}
          />
        </View>
      </ScreenHeader>

      {/* Results, not the field: the field sits in the bar above and does not
          move. What the keyboard would otherwise take is the list, and with it
          every hit below the first two. */}
      <KeyboardAvoiding className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-sm pt-s pb-2xl"
          showsVerticalScrollIndicator={false}
          // Without "handled", the first tap on a result only swallows the keyboard
          // instead of opening the article.
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <ContentColumn>
            {tooShort && (
              <Typo variant="body-m" color="on-canvas-muted">
                {intl.formatMessage(COPY.hint)}
              </Typo>
            )}

            {searching && articles.length === 0 && (
              <View className="py-l">
                <ActivityIndicator color={colors.accent} />
              </View>
            )}

            {articles.length > 0 && (
              <View>
                <Overline label={intl.formatMessage(COPY.articlesHeading)} />
                <View className="mt-2xs">
                  {articles.map((item, i) => (
                    <View key={item.id}>
                      {i > 0 && <Hairline />}
                      <ArticleRow item={item} onPress={openArticle} />
                    </View>
                  ))}
                </View>
              </View>
            )}

            {sampleHits.length > 0 && (
              <View className="mt-m">
                <Overline label={intl.formatMessage(COPY.projectsHeading)} />
                <View className="mt-2xs">
                  {sampleHits.map((hit) => {
                    const target = sampleTarget(hit.kind, linker);
                    return (
                      <SampleHitRow
                        key={hit.id}
                        hit={hit}
                        onPress={target ? () => router.push(target as never) : undefined}
                      />
                    );
                  })}
                </View>
              </View>
            )}

            {nothingFound && (
              <Typo variant="body-m" color="on-canvas-muted">
                {intl.formatMessage(COPY.noResults, { query: debounced })}
              </Typo>
            )}
          </ContentColumn>
        </ScrollView>
      </KeyboardAvoiding>
    </View>
  );
}
