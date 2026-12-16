import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, Pressable, View } from 'react-native';

import type { HomeSection } from '@correctiv/app-core/lib/home-layout';
import { leadItem, ruleOf } from '@correctiv/app-core/lib/home-rules';
import {
  choiceOf,
  flagSet,
  itemCount,
  pinnedItem,
  resolveText,
  screenOf,
  termOf,
  textOf,
} from '@correctiv/app-core/lib/home-settings';
import { callouts } from '@correctiv/app-core/data/callouts';
import { localSpotlightIssue } from '@correctiv/app-core/data/local-spotlight';
import { sampleEvents, type CalendarEvent } from '@correctiv/app-core/data/events-sample';
import { participateStage, type ParticipateCard } from '@correctiv/app-core/data/participate-stage';
import { timeBlock, type TimeBlockItem } from '@correctiv/app-core/data/time-blocks';
import { timeCardsAt, type TimeCard } from '@correctiv/app-core/lib/time-block';
import { atlasStats } from '@correctiv/app-core/data/abriss-atlas';
import { claims } from '@correctiv/app-core/data/claims';
import { podcastColours, youtubePage } from '@correctiv/app-core/data/feeds.config';
import { projectGroups, type Project } from '@correctiv/app-core/data/projects';
import { bonusMedia, type BonusMedia } from '@correctiv/app-core/data/backstage';
import type { PodcastEpisode, PodcastSeries } from '@correctiv/app-core/data/podcasts';
import { newestEpisodes } from '@correctiv/app-core/stores/podcasts';
import { followedShowsFirst } from '@correctiv/app-core/stores/following';
import type { YoutubeKey } from '@correctiv/app-core/stores/media';
import type { Video } from '@correctiv/app-core/types/models';
import { screenTabLabelOf, screenTitleOf } from '@correctiv/app-core/lib/screen-layout';
import { elapsedSeconds, parkedDaily, todayOf } from '@correctiv/app-core/stores/sudoku';
import { dailySeed, generatePuzzle, type Difficulty } from '@correctiv/app-core/sudoku/puzzle';
import { dailyResult, formatDuration } from '@correctiv/app-core/sudoku/score';

import { ArticleHero } from '@/components/feed/ArticleHero';
import { followedStacks } from '@correctiv/app-core/lib/dossiers';
import { DossierScopeBar, type DossierScope } from '@/components/dossier/DossierScopeBar';
import { DossierFollowedEmpty } from '@/components/dossier/DossierFollowedEmpty';
import { DossierStatus } from '@/components/dossier/DossierStatus';
import { DossierStack } from '@/components/home/DossierStack';
import { EventCalendar } from '@/components/home/EventCalendar';
import { ParticipateStage } from '@/components/home/ParticipateStage';
import { TimeStage } from '@/components/home/TimeStage';
import { ArticleRow } from '@/components/feed/ArticleRow';
import { FaktencheckRail } from '@/components/feed/FaktencheckRail';
import { BackstageTeaser } from '@/components/home/BackstageTeaser';
import { NewsStage } from '@/components/home/NewsStage';
import { CalloutTeaser } from '@/components/home/CalloutTeaser';
import { EarlyAccessCard } from '@/components/home/EarlyAccessCard';
import { ImpactFooter } from '@/components/home/ImpactFooter';
import { Masthead } from '@/components/home/Masthead';
import { MediathekReihe } from '@/components/home/MediathekReihe';
import { LocalSpotlight } from '@/components/home/LocalSpotlight';
import { SpotlightBriefing } from '@/components/home/SpotlightBriefing';
import { SpotlightGraphic } from '@/components/home/SpotlightGraphic';
import { ProjectRow } from '@/components/discover/ProjectRow';
import { SearchEntry } from '@/components/discover/SearchEntry';
import { LinkList } from '@/components/discover/LinkList';
import { TopicAccordion } from '@/components/discover/TopicAccordion';
import { topicGroups, type Subtopic } from '@correctiv/app-core/data/topic-groups';
import { TopicRail } from '@/components/discover/TopicRail';
import { legalLinks, moreLinks } from '@correctiv/app-core/data/more-links';
import { EpisodeRow } from '@/components/media/EpisodeRow';
import { ListenCard } from '@/components/media/ListenCard';
import { LiveBanner } from '@/components/media/LiveBanner';
import { PodcastShow } from '@/components/media/PodcastShow';
import { MediaCard } from '@/components/media/MediaCard';
import { SeriesTile } from '@/components/media/SeriesTile';
import { playEpisode, togglePlay } from '@/lib/audio/player';
import { listedTrack } from '@/lib/audio/tracks';
import { openEpisode } from '@/lib/navigation/openEpisode';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { CalloutCard } from '@/components/participate/CalloutCard';
import { SudokuCard, type SudokuCardState } from '@/components/sudoku/SudokuCard';
import {
  Bleed,
  Button,
  Hairline,
  Overline,
  Rail,
  InfoCard,
  SectionHeader,
  Typo,
  useNavCenter,
  type SectionHeaderProps,
} from '@/components/ui';
import {
  CALLOUT_BRIEF,
  CALLOUT_HEADING,
  FACT_CHECK_CATEGORY,
  FACT_CHECK_COUNT,
  HEADER_DATE,
  HEADER_NEWS,
  HEADER_INTRO,
  HEADER_MARK,
  HEADER_SEARCH,
  HERO_CATEGORY,
  HERO_PIN,
  LINK_SCREEN,
  LINKS_TITLE,
  LISTEN_TITLE,
  DOSSIER_LAYOUT,
  NEWS_LAYOUT,
  NEWS_TAG,
  RESEARCH_CATEGORY,
  RESEARCH_COUNT,
  RESEARCH_IMAGES,
  RESEARCH_LEADS,
  RESEARCH_PIN,
  RESEARCH_TAG,
  TOPIC_HEADING,
} from '@/lib/home/settings';
import {
  ProfileAreaModule,
  ProfileClubCardModule,
  ProfileImpactModule,
  ProfileMembershipModule,
  ProfileNewsletterModule,
  SettingsGroupModule,
} from '@/lib/home/profileModules';
import {
  Place,
  FlushTop,
  placeTestID,
  type HomeModule,
  type HomeModuleProps,
} from '@/lib/home/place';
export { FlushTop, placeTestID, type HomeModule, type HomeModuleProps };
import { openClipArticle } from '@/lib/navigation/openClip';
import { ClipFeed } from '@/lib/home/ClipFeed';
import { useScreenLayout } from '@/lib/home/layout';
import { useDossierStacks } from '@/lib/home/useDossiers';
import { useNewsStage } from '@/lib/home/useNewsStage';
import { useLivePin, useRuleItems } from '@/lib/home/useRule';
import { iconOf } from '@/lib/iconOf';
import { projectTarget } from '@/lib/discover/target';
import { useFeed } from '@/lib/feeds/useFeed';
import { openArticle } from '@/lib/openArticle';
import { openExternal } from '@/lib/openExternal';
import { openLink } from '@/lib/openLink';
import { shareArticle } from '@/lib/shareArticle';
import { screenHref } from '@/lib/navigation/screenHref';
import { useScreenLink, useScreenLinker } from '@/lib/navigation/screenLink';
import { SCREEN_ROLES, type ScreenLinker } from '@/lib/navigation/screenRoles';
import {
  useCoreActions,
  useFollowedDossiers,
  useFollowedShows,
  useLocale,
  usePodcastLibrary,
  useReachable,
  useSpotlightGraphic,
  useSudoku,
  useVideoChannel,
} from '@/lib/store/core';
import { sizes, useColors } from '@/lib/theme';

/**
 * Everything Home can draw, addressed by the name the layout document uses.
 *
 * This is the host's half of ADR 0036: the document says which places exist and in what
 * order, and this file says what a place named `spotlight-briefing` actually renders.
 * The screen (`app/(tabs)/index.tsx`) is then a loop, and the source order that used to
 * BE the layout is `@correctiv/app-core/data/layouts/demo/screens/home.json`.
 *
 * **The map is the app's vocabulary, so it is asserted in both directions.**
 * `__tests__/home-layout.test.tsx` fails if the document names a module with no entry
 * here, and fails if an entry here is named by no section — the second half is the one a
 * type cannot see, and it is what stops a module being written, forgotten and never
 * drawn.
 *
 * It sits in `lib/` rather than in `components/` deliberately. These are compositions of
 * this one screen, not components of the app: the gallery walks `src/components` and
 * would ask each of them for a catalogue entry and a specimen, and a specimen of
 * "the fact-check rail plus its heading" is the screen.
 */

/**
 * The words Home adds around the feeds, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/home.ts` (ADR 0026 §6). Everything else on this screen belongs
 * to a card, and each card carries its own.
 *
 * The arrows stay out of the messages, and out of the call site too: `SectionHeader`
 * draws its own, because decoration on a link belongs to whoever draws the link.
 */
const COPY = defineMessages({
  offlineArticles: {
    id: 'home.offlineArticles',
    defaultMessage: 'No connection. You are seeing saved articles.',
  },
  latestResearch: { id: 'home.latestResearch', defaultMessage: 'Latest investigations' },
  factChecks: {
    id: 'home.factChecks',
    defaultMessage: 'Fact checks',
    description: 'The heading of the home section that lists the newest fact checks.',
  },
  participate: {
    id: 'home.participate',
    defaultMessage: 'Take part',
    description:
      'The heading over the callout section on the home screen, which leads to the participate screen. The same English as the button on a callout, callout.survey.cta and callout.crowdnewsroom.cta, but a section name: German says ‘Mitmachen’ here.',
  },
  viewAll: { id: 'home.viewAll', defaultMessage: 'See all' },
  viewEverything: { id: 'home.viewEverything', defaultMessage: 'See everything' },
  liveSubtitle: {
    id: 'mediathek.liveSubtitle',
    defaultMessage: '24/7 from Bottrop, by young people for young people',
  },
  podcasts: {
    id: 'mediathek.podcasts',
    defaultMessage: 'Podcasts',
    description:
      'The heading over the podcast shows on the audio screen. `profile.row.shows` is the same word on the account screen, where it counts the followed shows.',
  },
  offlineEpisodes: {
    id: 'mediathek.offlineEpisodes',
    defaultMessage: 'No connection. You are seeing sample episodes.',
  },
  topicsHeading: {
    id: 'home.topicsHeading',
    defaultMessage: 'Topics',
    description: 'The heading over the list of topics on the explore screen.',
  },
  moreFromCorrectiv: {
    id: 'home.moreFromCorrectiv',
    defaultMessage: 'More from CORRECTIV',
    description: 'The heading over the links to pages of correctiv.org on the explore screen.',
  },
  listenTitle: {
    id: 'home.listenTitle',
    defaultMessage: 'New to listen to',
    description: 'The heading over the rail of the newest podcast episodes, as cards.',
  },
  fromBackstage: { id: 'mediathek.fromBackstage', defaultMessage: 'From Backstage' },
  news: {
    id: 'home.news',
    defaultMessage: 'News',
    description: "The heading over the stage of CORRECTIV's newest short news posts.",
  },
  currentDossiers: {
    id: 'home.currentDossiers',
    defaultMessage: 'Current dossiers',
    description: 'The heading over the row of dossier teasers on a news screen.',
  },
  clips: {
    id: 'home.clips',
    defaultMessage: 'Clips',
    description: "The heading over the rail of CORRECTIV's short portrait videos.",
  },
  newOnYoutube: {
    id: 'home.newOnYoutube',
    defaultMessage: 'New on',
    description:
      "The heading over the rail of CORRECTIV's newest long videos. The YouTube logo and the name YouTube follow it, so the whole heading reads 'New on YouTube'.",
  },
  openOnYoutube: {
    id: 'home.openOnYoutube',
    defaultMessage: 'Opens the playlist on YouTube',
    description:
      'What tapping the heading "New on YouTube" does: it leaves the app for the YouTube page of the playlist the rail shows.',
  },
  videosUnavailable: {
    id: 'mediathek.videosUnavailable',
    defaultMessage: 'Videos cannot be reached at the moment.',
  },
});

/**
 * The words of the participation tab, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/participate.ts`. The three counters are ICU plurals rather
 * than a number glued to a noun, because both languages inflect the noun and the data
 * can reach one ("1 Behauptungen").
 */
const PARTICIPATE_COPY = defineMessages({
  activeCallouts: { id: 'participate.activeCallouts', defaultMessage: 'Open callouts' },
  forumHeading: { id: 'participate.forumHeading', defaultMessage: 'Checking claims together' },
  forumLead: {
    id: 'participate.forumLead',
    defaultMessage:
      'The community checks claims from around the web, guided by the newsroom. Right now {count, plural, one {one claim is} other {# claims are}} being worked on.',
    description:
      'The paragraph about the Faktenforum on the participation tab. {count} is how many claims the Faktenforum holds altogether, the finished ones included, not only the ones still open.',
  },
  forumAction: { id: 'participate.forumAction', defaultMessage: 'See the claims' },
  atlasHeading: { id: 'participate.atlasHeading', defaultMessage: 'Document demolitions' },
  atlasLead: {
    id: 'participate.atlasLead',
    defaultMessage:
      'Which buildings are disappearing? {reports, plural, one {One report} other {# reports}} from {cities, plural, one {one city} other {# cities}} in Germany and Switzerland.',
    description:
      'The paragraph about the demolition atlas on the participation tab. {reports} counts reports and {cities} the cities they come from.',
  },
  atlasAction: { id: 'participate.atlasAction', defaultMessage: 'See the atlas' },
  tipLabel: { id: 'participate.tipLabel', defaultMessage: 'Send a tip' },
  tipHeading: { id: 'participate.tipHeading', defaultMessage: 'Fact-check tip by WhatsApp' },
  tipLead: {
    id: 'participate.tipLead',
    defaultMessage: 'Seen a suspicious claim? Send it straight to the fact-checking desk.',
  },
  tipAction: { id: 'participate.tipAction', defaultMessage: 'Open WhatsApp' },
  eventsHeading: {
    id: 'participate.eventsHeading',
    defaultMessage: 'Events',
    description: 'The section heading over the events calendar on the participation tab.',
  },
  communityNote: {
    id: 'participate.communityNote',
    defaultMessage:
      'In the community area you discuss investigations with other members, and soon in the app as well.',
  },
});

/** The fact-check desk's public tip line. */
const WHATSAPP_TIP = 'https://wa.me/4915142647500';

/**
 * Two group labels that are marks rather than words: the Faktenforum and the
 * Abriss-Atlas are named the same in every language, so they carry no id.
 */
const FAKTENFORUM = 'Faktenforum';
const ABRISS_ATLAS = 'Abriss-Atlas';

/** A mark, not a sentence: the shelf keeps its name in every language. */
const MEDIATHEK = 'Audio';

/**
 * More marks, for the Mediathek screen: the two video channels and the club shelf a bonus
 * track is filed under on the lock screen. A catalogue entry mapping FunFacts to FunFacts
 * is a line for a translator to wonder about.
 *
 * `CHANNEL_GESPRAECH` is the one string `__tests__/localisation-seam.test.ts` excuses by
 * name: a name gets no id, and it carries an umlaut.
 */
const CHANNEL_GESPRAECH = 'CORRECTIV im Gespräch';
const CHANNEL_FUNFACTS = 'FunFacts';
const BONUS_SHELF = 'Backstage · Club';

/**
 * The lifted position of the callout, by the id the document gives it.
 *
 * ADR 0036 §2 keeps both positions written in the screen and makes only the choice
 * between them data, and the two differ by more than order: above the hero the card
 * needs a bottom margin, because the hero runs edge to edge and has no top margin of its
 * own. The id is the document's stable address, so this is the thing to key that spacing
 * on — and `__tests__/home-layout.test.tsx` asserts the shipped document still carries
 * it, so renaming the section fails there rather than quietly loosening the gap.
 */
export const LIFTED_CALLOUT = 'callout-lifted';

/*
 * The settings below come from `settings.ts` beside this file by name, and the default
 * each one carries comes with it. ADR 0039 §4 puts the TABLE in the core, because the
 * parser has to refuse a key a module does not understand and refusing means knowing;
 * ADR 0045 §9 puts the DECLARATION here, because a module and its settings are one thing
 * to write and one thing to read, and `scripts/generate-home-settings.mjs` carries the
 * one into the other. What it buys HERE is that "five investigations under the lead" is
 * not a number in this file AND a number the editor has to repeat to show what happens
 * when nobody has chosen.
 */

function openCallout(entry: { slug: string }): void {
  router.push({ pathname: '/aufruf/[slug]', params: { slug: entry.slug } });
}

/**
 * The top of a screen: its name, or the mark in place of it, and whatever the document
 * asks for beside them.
 *
 * **One block where there were four** (ADR 0075 §6). `home-header`, `discover-header`,
 * `mediathek-header` and `participate-header` each printed one screen's name out of the
 * catalogue, which is why each was bound to its screen: "Mediathek" at the top of Home
 * was a heading that lied about where the reader was. This one reads the name out of the
 * document of the screen it is standing on, so it cannot lie, and `SCREEN_BOUND_BLOCKS`
 * went with the lie it was there to prevent.
 *
 * **What the four differed in is the settings and nothing else**, which is the test that
 * this is one block rather than four with a shared name: Home's mark and date, Mitmachen's
 * introduction under the title, and the plain title Entdecken and Mediathek draw. The five
 * bundled documents therefore render exactly as they did, byte for byte, which is ADR 0075
 * §6's own condition on this change.
 *
 * **The spacing is the renderer's** (ADR 0036 §1): a title on its own keeps the gap under
 * it that the block below expects, and a title that is followed by something of its own —
 * an introduction, the search — takes the gap from that instead. The newsroom chooses what
 * the header says, not what it is worth in pixels.
 */
const ScreenHeaderModule: HomeModule = ({ section, words, instant }) => {
  const locale = useLocale();
  const title = screenTitleOf(words);
  const intro = textOf(section.settings, HEADER_INTRO);
  const search = flagSet(section.settings, HEADER_SEARCH);
  const field = search ? (
    <View className="mt-s">
      <SearchEntry onPress={() => router.push('/suche')} />
    </View>
  ) : null;

  if (flagSet(section.settings, HEADER_MARK)) {
    return (
      <Place section={section}>
        <Masthead
          instant={instant}
          date={flagSet(section.settings, HEADER_DATE)}
          news={flagSet(section.settings, HEADER_NEWS)}
        />
        {field}
      </Place>
    );
  }

  // A screen whose document carries no readable title has no heading to draw and no word
  // to put in its place: ADR 0039 §6's smallest possible loss is this place and not the
  // screen under it.
  if (title === null) return null;

  return (
    <Place section={section} className={intro === null && !search ? 'mb-s' : undefined}>
      <Typo variant="headline-xl">{resolveText(title, locale)}</Typo>
      {intro !== null && (
        <Typo variant="body-m" color="on-canvas-muted" className="mt-2xs">
          {resolveText(intro, locale)}
        </Typo>
      )}
      {field}
    </Place>
  );
};

/**
 * What the screen says about its own feeds: a line when the articles came out of the
 * bundle, a spinner while the first load is in flight.
 *
 * Not an editorial place, and in the document anyway, because the document is the whole
 * order of the screen. A place left out of it would be one the editor cannot see, and
 * this one sits between the header and the lifted callout.
 */
const FeedStatusModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const colors = useColors();
  const recherchen = useFeed('recherchen');
  const faktenchecks = useFeed('faktencheck');

  const offline = recherchen.offline || faktenchecks.offline;
  const loading = recherchen.loading && !recherchen.data;
  if (!offline && !loading) return null;

  return (
    <Place section={section}>
      {offline && (
        <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
          {intl.formatMessage(COPY.offlineArticles)}
        </Typo>
      )}
      {loading && (
        <View className="py-2xl">
          <ActivityIndicator color={colors.accent} />
        </View>
      )}
    </Place>
  );
};

/**
 * The lead article: the one that is pinned, or the newest, in that order.
 *
 * Three rungs and each one is a decision that has already been recorded. The live feed
 * first, because a pinned article the feed carries should be drawn with what the feed
 * knows about it today rather than with a copy that ages. Then `data/home-pins.ts`, the
 * sample list an editor picked from, so a pin outside today's feed page still draws.
 * Then the rule — ADR 0036 §8's "a pinned item that has vanished falls back to the
 * place's rule", which is what stops an unpublished article leaving a hole where the
 * lead belongs.
 */
const ArticleHeroModule: HomeModule = ({ section }) => {
  const plain = useFeed('recherchen').data ?? undefined;
  const pin = pinnedItem(section.settings, HERO_PIN);
  const rule = ruleOf(section.settings, { category: HERO_CATEGORY });
  const ruled = useRuleItems('recherchen', rule, plain);
  const hero = leadItem(pin, ruled, useLivePin(pin));
  if (!hero) return null;
  return (
    <Place section={section}>
      <ArticleHero item={hero} onPress={openArticle} />
    </Place>
  );
};

const SpotlightBriefingModule: HomeModule = ({ section }) => (
  <Place section={section} className="mt-l">
    <SpotlightBriefing onOpenArchive={() => router.push('/spotlight')} />
  </Place>
);

const LocalSpotlightModule: HomeModule = ({ section }) => (
  <Place section={section} className="mt-l" frameable>
    <LocalSpotlight issue={localSpotlightIssue} onPress={(issue) => openLink(issue.url)} />
  </Place>
);

/**
 * The newsletter's chart of the day. Nothing is drawn until the slice has one, which is
 * the first paint only: the core answers with a bundled graphic when the network fails.
 */
const SpotlightGraphicModule: HomeModule = ({ section }) => {
  const { graphic } = useSpotlightGraphic();
  if (!graphic) return null;
  return (
    <Place section={section} className="mt-l" frameable>
      <SpotlightGraphic
        graphic={graphic}
        onShare={(g) => shareArticle(g.articleUrl ?? g.issueUrl, g.title)}
      />
    </Place>
  );
};

const EarlyAccessModule: HomeModule = ({ section }) => (
  <Place section={section} className="mt-l">
    <EarlyAccessCard onPress={() => router.push('/backstage')} />
  </Place>
);

const LatestResearchModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const under = itemCount(section.settings, RESEARCH_COUNT);
  const images = flagSet(section.settings, RESEARCH_IMAGES);
  const leadCount = itemCount(section.settings, RESEARCH_LEADS);
  const rule = ruleOf(section.settings, { category: RESEARCH_CATEGORY, tag: RESEARCH_TAG });
  const ruled = useRuleItems('recherchen', rule, useFeed('recherchen').data ?? undefined) ?? [];
  const pin = leadCount > 0 ? pinnedItem(section.settings, RESEARCH_PIN) : null;
  const pinned = leadItem(pin, ruled, useLivePin(pin));
  const items =
    pin === null || !pinned ? ruled : [pinned, ...ruled.filter((item) => item.id !== pinned.id)];
  // Without leads of its own, the newest is the lead block's (RESEARCH_LEADS).
  const start = leadCount > 0 ? 0 : 1;
  const leads = items.slice(start, start + leadCount);
  const neueste = items.slice(start + leadCount, start + leadCount + under);
  if (leads.length + neueste.length === 0) return null;
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader title={intl.formatMessage(COPY.latestResearch)} />
      {leads.map((item, i) => (
        <View key={item.id} className={i === 0 ? 'mt-s' : 'mt-m'}>
          <ArticleHero item={item} compact onPress={openArticle} />
        </View>
      ))}
      <View className={leads.length > 0 ? 'mt-sm' : images ? 'mt-xs' : 'mt-2xs'}>
        {neueste.map((item, i) => (
          <View key={item.id}>
            {i > 0 && !images && <Hairline />}
            <ArticleRow item={item} image={images} onPress={openArticle} />
          </View>
        ))}
      </View>
    </Place>
  );
};

/**
 * CORRECTIV's newest short news posts, one at a time. The rule is a tag, the one the
 * newsroom files them under (`NEWS_TAG`), and an editor can point it at another. The heading
 * leads nowhere: no screen lists a tag, and a link to the whole site would not be this list.
 */
const NewsStageModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const items = useNewsStage(termOf(section.settings, NEWS_TAG));
  if (!items || items.length === 0) return null;
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader title={intl.formatMessage(COPY.news)} />
      <NewsStage
        items={items}
        onOpen={openArticle}
        layout={choiceOf(section.settings, NEWS_LAYOUT) === 'list' ? 'list' : 'stage'}
      />
    </Place>
  );
};

const FaktencheckRailModule: HomeModule = ({ section, screen }) => {
  const intl = useIntl();
  const rule = ruleOf(section.settings, { category: FACT_CHECK_CATEGORY });
  const items = useRuleItems('faktencheck', rule, useFeed('faktencheck').data ?? undefined) ?? [];
  const discover = useScreenLink('discover');
  if (items.length === 0) return null;
  // No "view all" on the screen it would lead to, nor where there is no such screen.
  const viewAll = screen === SCREEN_ROLES.discover ? null : discover;
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader
        title={intl.formatMessage(COPY.factChecks)}
        className="mb-s"
        actionLabel={viewAll === null ? undefined : intl.formatMessage(COPY.viewAll)}
        onAction={viewAll === null ? undefined : () => router.push(viewAll as never)}
      />
      <FaktencheckRail
        items={items.slice(0, itemCount(section.settings, FACT_CHECK_COUNT))}
        onPress={openArticle}
      />
    </Place>
  );
};

const CalloutTeaserModule: HomeModule = ({ section, screen }) => {
  const intl = useIntl();
  const participate = useScreenLink('participate');
  const callout = callouts.find((entry) => entry.status === 'open');
  if (!callout) return null;
  const heading = flagSet(section.settings, CALLOUT_HEADING);
  // No link to the screen the reader is on, nor where the layout has no such screen.
  const link = screen === SCREEN_ROLES.participate ? null : participate;
  return (
    <Place
      section={section}
      className={section.id === LIFTED_CALLOUT ? 'mt-s mb-m' : 'mt-l'}
      frameable
    >
      {heading && (
        <SectionHeader
          title={intl.formatMessage(COPY.participate)}
          className="mb-s"
          actionLabel={link === null ? undefined : intl.formatMessage(COPY.viewAll)}
          onAction={link === null ? undefined : () => router.push(link as never)}
        />
      )}
      <CalloutTeaser
        callout={callout}
        onPress={openCallout}
        headed={heading}
        brief={flagSet(section.settings, CALLOUT_BRIEF)}
      />
    </Place>
  );
};

const MediathekModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const media = useScreenLink('media');
  const open = media === null ? undefined : () => router.push(media as never);
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader
        title={MEDIATHEK}
        className="mb-s"
        actionLabel={open ? intl.formatMessage(COPY.viewEverything) : undefined}
        onAction={open}
      />
      <MediathekReihe onOpenMediathek={open} />
    </Place>
  );
};

const BackstageModule: HomeModule = ({ section }) => (
  <Place section={section} className="mt-l">
    <BackstageTeaser
      onOpenDiary={(id) => router.push({ pathname: '/tagebuch/[id]', params: { id } })}
      onOpenBackstage={() => router.push('/backstage')}
    />
  </Place>
);

const ImpactFooterModule: HomeModule = ({ section }) => (
  <Place section={section}>
    <ImpactFooter />
  </Place>
);

/*
 * Entdecken's blocks. The screen was one function; each section of it is a place now, and
 * the margin each one carried moved from the element to its `Place`, so the page is the
 * same one with names on it.
 */

const SearchEntryModule: HomeModule = ({ section }) => (
  <Place section={section}>
    <SearchEntry onPress={() => router.push('/suche')} />
  </Place>
);

/** The place both topic blocks sit in: the optional "Topics" heading, then what they list. */
function TopicsPlace({ section, children }: { section: HomeSection; children: ReactNode }) {
  const intl = useIntl();
  const headed = flagSet(section.settings, TOPIC_HEADING);
  return (
    <Place section={section} className={headed ? 'mt-m' : 'mt-s'}>
      {headed ? (
        <Typo variant="headline-l" className="pb-s">
          {intl.formatMessage(COPY.topicsHeading)}
        </Typo>
      ) : null}
      {children}
    </Place>
  );
}

const TopicRailModule: HomeModule = ({ section }) => (
  <TopicsPlace section={section}>
    <TopicRail onOpenTopic={openProject} />
  </TopicsPlace>
);

/**
 * Pages of correctiv.org under a heading, then the legal links. The items are the
 * catalogue's (`data/more-links`), the way the project directory's are, so a source that
 * supplies them later changes one import and not this block.
 */
const LinkListModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const locale = useLocale();
  const words = textOf(section.settings, LINKS_TITLE);
  return (
    <Place section={section} className="mt-ml">
      <Typo variant="headline-l" className="pb-s">
        {words === null ? intl.formatMessage(COPY.moreFromCorrectiv) : resolveText(words, locale)}
      </Typo>
      <LinkList items={moreLinks} footer={legalLinks} onOpen={(link) => openExternal(link.url)} />
    </Place>
  );
};

/**
 * The topics as rows that open into their subtopics. A subtopic that is a topic of the app
 * opens its page; every other one leads to its correctiv.org page.
 */
const TopicAccordionModule: HomeModule = ({ section }) => (
  <TopicsPlace section={section}>
    <TopicAccordion groups={topicGroups} onOpen={openSubtopic} />
  </TopicsPlace>
);

function openSubtopic(subtopic: Subtopic) {
  if (subtopic.interest) openProject(subtopic.interest);
  else if (subtopic.url) openLink(subtopic.url);
}

/**
 * The seven groups of the ecosystem, as one block. A group is not a place of its own: the
 * catalogue (`data/projects`) is content, its order and its grouping are the editors' of
 * that file, and the layout document arranges screens, not catalogues.
 */
const ProjectDirectoryModule: HomeModule = ({ section }) => {
  const reachable = useReachable();
  const linker = useScreenLinker();
  return (
    <Place section={section}>
      {projectGroups.map((group) => {
        const projects = group.projects.filter(
          (project) => project.feature === undefined || reachable(project.feature),
        );
        if (projects.length === 0) return null;
        return (
          <View key={group.id} className="mt-m">
            <Overline label={group.title} />
            <View className="mt-2xs">
              {projects.map((project) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  external={projectTarget(project, linker).kind === 'external'}
                  onPress={(opened) => openProjectCard(opened, linker)}
                />
              ))}
            </View>
          </View>
        );
      })}
    </Place>
  );
};

/*
 * Mitmachen's blocks. Same move as Entdecken's: the margin each section carried moved from
 * the element to its `Place`. Each gate that was an inline `reachable(...)` is the block's
 * entry in `MODULE_FEATURES` now.
 */

const CalloutListModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section} className="mt-l">
      <Overline label={intl.formatMessage(PARTICIPATE_COPY.activeCallouts)} />
      <View className="mt-2xs">
        {callouts.map((callout) => (
          <CalloutCard key={callout.slug} callout={callout} onPress={openCallout} />
        ))}
      </View>
    </Place>
  );
};

function openStageCard(card: ParticipateCard): void {
  switch (card.kind) {
    case 'callout':
      openCallout(card);
      return;
    case 'faktenforum':
      router.push('/faktenforum');
      return;
    default:
      openExternal(card.url);
  }
}

/**
 * The ways to take part side by side, swiped through. The Faktenforum's card goes with
 * the Faktenforum's feature; the block itself is the callouts'.
 */
const ParticipateStageModule: HomeModule = ({ section }) => {
  const reachable = useReachable();
  const cards = participateStage.filter(
    (card) => card.kind !== 'faktenforum' || reachable('faktenforum'),
  );
  return (
    <Place section={section} className="mt-s">
      <ParticipateStage cards={cards} onPress={openStageCard} />
    </Place>
  );
};

function openTimeItem(item: TimeBlockItem, linker: ScreenLinker): void {
  switch (item.kind) {
    case 'episode':
      openEpisode(item.series, item.episode);
      return;
    case 'article':
      openArticle(item);
      return;
    case 'screen': {
      const href = linker(item.role);
      if (href !== null) router.push(href as never);
    }
  }
}

/**
 * An episode card without a picture of its own shows its show's cover, once the library
 * has it; the answer then needs no copy of what the feed already carries.
 */
function withShowCover(card: TimeCard, library: readonly PodcastSeries[]): TimeCard {
  const { item } = card.window;
  if (item.kind !== 'episode' || item.image !== null) return card;
  const cover = library.find((show) => show.id === item.series)?.imageUrl ?? null;
  if (cover === null) return card;
  return { ...card, window: { ...card.window, item: { ...item, image: cover } } };
}

/**
 * One card per window of the day, the current one largest (ADR 0090). The window comes
 * from the instant the screen was folded at, so the simulated clock moves it too.
 */
const TimeStageModule: HomeModule = ({ section, instant }) => {
  const linker = useScreenLinker();
  const { series } = usePodcastLibrary();
  const cards = useMemo(
    () => timeCardsAt(timeBlock, instant).map((card) => withShowCover(card, series)),
    [instant, series],
  );
  return (
    <Place section={section} className="mt-s">
      <TimeStage cards={cards} onOpen={(item) => openTimeItem(item, linker)} />
    </Place>
  );
};

/**
 * The events to come under their section heading. The dates are samples until the events
 * site is a source; signing up always happens there, in the browser.
 */
const EventCalendarModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const events = useMemo(() => sampleEvents(new Date()), []);
  return (
    <Place section={section} className="mt-ml">
      <SectionHeader title={intl.formatMessage(PARTICIPATE_COPY.eventsHeading)} />
      <View className="mt-s">
        <EventCalendar
          events={events}
          onRegister={(event: CalendarEvent) => openExternal(event.url)}
        />
      </View>
    </Place>
  );
};

const FaktenforumCardModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section} className="mt-m">
      <InfoCard label={FAKTENFORUM}>
        <Typo variant="headline-xs">{intl.formatMessage(PARTICIPATE_COPY.forumHeading)}</Typo>
        <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
          {intl.formatMessage(PARTICIPATE_COPY.forumLead, { count: claims.length })}
        </Typo>
        <Button
          title={intl.formatMessage(PARTICIPATE_COPY.forumAction)}
          onPress={() => router.push('/faktenforum')}
          className="mt-s"
        />
      </InfoCard>
    </Place>
  );
};

const AtlasCardModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section} className="mt-m">
      <InfoCard label={ABRISS_ATLAS}>
        <Typo variant="headline-xs">{intl.formatMessage(PARTICIPATE_COPY.atlasHeading)}</Typo>
        <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
          {intl.formatMessage(PARTICIPATE_COPY.atlasLead, {
            reports: atlasStats.totalReports,
            cities: atlasStats.citiesCovered,
          })}
        </Typo>
        <Button
          title={intl.formatMessage(PARTICIPATE_COPY.atlasAction)}
          onPress={() => router.push('/atlas')}
          className="mt-s"
        />
      </InfoCard>
    </Place>
  );
};

const TipCardModule: HomeModule = ({ section, screen }) => {
  const intl = useIntl();
  return (
    <Place section={section} className={screen === 'home' ? 'mt-l' : 'mt-m'}>
      <InfoCard label={intl.formatMessage(PARTICIPATE_COPY.tipLabel)}>
        <Typo variant="headline-xs">{intl.formatMessage(PARTICIPATE_COPY.tipHeading)}</Typo>
        <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
          {intl.formatMessage(PARTICIPATE_COPY.tipLead)}
        </Typo>
        <Button
          title={intl.formatMessage(PARTICIPATE_COPY.tipAction)}
          onPress={() => openExternal(WHATSAPP_TIP)}
          className="mt-s"
        />
      </InfoCard>
    </Place>
  );
};

/** The difficulty the card deals: the middle one, the puzzle most members will finish. */
const CARD_LEVEL: Difficulty = 'medium';

/**
 * The daily Sudoku in its small form. It shows the game on the board when one is open,
 * otherwise today's puzzle, and its button deals that puzzle before it opens the full
 * game, so a tap lands on a board and not on a choice.
 */
const SudokuCardModule: HomeModule = ({ section, screen }) => {
  const actions = useCoreActions();
  const sudoku = useSudoku();
  const now = Date.now();
  const today = todayOf(now);
  const daily = useMemo(() => generatePuzzle(dailySeed(today, CARD_LEVEL), CARD_LEVEL), [today]);
  const game = sudoku.game;
  const onBoard = game !== null && game.finishedAt === null ? game : null;
  const open = onBoard ?? parkedDaily(sudoku, now, CARD_LEVEL);
  const solved = dailyResult(sudoku.scores, today, CARD_LEVEL);
  const state: SudokuCardState = open
    ? { kind: 'playing', time: formatDuration(elapsedSeconds(open, now)) }
    : solved
      ? { kind: 'solved', points: solved.points, time: formatDuration(solved.seconds) }
      : { kind: 'new' };
  const shown = open ?? (solved && game?.daily === today ? game : null);
  return (
    <Place section={section} className={screen === 'home' ? 'mt-l' : 'mt-m'}>
      <SudokuCard
        givens={shown?.givens ?? daily.givens}
        values={shown?.values ?? daily.givens}
        state={state}
        onPress={() => {
          // Deals today's puzzle, or picks it up where it was parked.
          if (!onBoard && !solved) actions.sudoku.startDaily(CARD_LEVEL, Date.now());
          router.push('/sudoku');
        }}
      />
    </Place>
  );
};

const CommunityNoteModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section} className="mt-l">
      <Typo variant="body-s" color="on-canvas-muted">
        {intl.formatMessage(PARTICIPATE_COPY.communityNote)}
      </Typo>
    </Place>
  );
};

/**
 * A row that opens a screen the newsroom made (ADR 0075 §7), named by that screen's own tab
 * label and drawn with its icon, the way "Mehr" lists it.
 *
 * **A screen no document carries leaves the block out** (ADR 0039 §6), so a link written
 * before its screen was published, or after it was taken down, costs this place and
 * nothing around it. The layout is read through the same hook the route reads, so the row
 * appears the moment the fetch that brings the screen lands.
 */
const ScreenLinkModule: HomeModule = ({ section }) => {
  const locale = useLocale();
  const colors = useColors();
  const id = screenOf(section.settings, LINK_SCREEN);
  const words = useScreenLayout(id ?? '')?.words ?? null;
  const text = screenTabLabelOf(words);
  if (id === null || text === null) return null;
  const label = resolveText(text, locale);
  return (
    <Place section={section} className="mt-m">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        onPress={() => router.navigate(screenHref(id) as never)}
        className="flex-row items-center py-s active:opacity-80"
      >
        <Ionicons
          name={iconOf(words?.icon).ionicon.inactive}
          size={24}
          color={colors['on-canvas']}
        />
        <Typo variant="body-m" className="ml-s flex-1">
          {label}
        </Typo>
        <Ionicons name="chevron-forward" size={18} color={colors['on-canvas-muted']} />
      </Pressable>
    </Place>
  );
};

function openProject(id: string) {
  router.push({ pathname: '/projekt/[id]', params: { id } });
}

/** Carries out what `projectTarget` decided — the decision itself lives there. */
function openProjectCard(project: Project, linker: ScreenLinker) {
  const target = projectTarget(project, linker);
  switch (target.kind) {
    case 'tab':
      router.push(target.path as never);
      return;
    case 'external':
      openLink(target.url);
      return;
    default:
      openProject(target.id);
  }
}

/*
 * Mediathek's blocks. The screen was one function; each section of it is a place now, and
 * the margin each one carried moved from the element to its `Place`. The `reachable(...)`
 * test each section made is `MODULE_FEATURES` now, applied by `ScreenBlocks`.
 */

const LiveRadioBannerModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section}>
      <LiveBanner subtitle={intl.formatMessage(COPY.liveSubtitle)} />
    </Place>
  );
};

const PodcastRailModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const podcasts = usePodcastLibrary();
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader title={intl.formatMessage(COPY.podcasts)} className="mb-s" />
      {podcasts.status === 'offline' && (
        <Typo variant="body-s" color="on-canvas-muted" className="mb-2xs">
          {intl.formatMessage(COPY.offlineEpisodes)}
        </Typo>
      )}
      <Rail>
        {podcasts.series.map((series) => (
          <SeriesTile key={series.id} series={series} onPress={openSeries} />
        ))}
      </Rail>
    </Place>
  );
};

/** How many cards the listening rail holds. */
const LISTEN_COUNT = 6;

function playListed(series: PodcastSeries, episode: PodcastEpisode): void {
  void playEpisode(listedTrack(series, episode));
}

/**
 * The newest podcast episodes as compact cards. The app has no audio version of an
 * article, so this is the one thing it can offer to listen to; the heading is the
 * newsroom's to set, and says so plainly when it is not.
 */
const ListenRailModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const locale = useLocale();
  const { series } = usePodcastLibrary();
  const listed = useMemo(() => newestEpisodes({ series }, LISTEN_COUNT), [series]);
  if (listed.length === 0) return null;
  const words = textOf(section.settings, LISTEN_TITLE);
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader
        title={words === null ? intl.formatMessage(COPY.listenTitle) : resolveText(words, locale)}
        className="mb-s"
      />
      <Rail>
        {listed.map(({ series: show, episode }) => (
          <ListenCard
            key={episode.id}
            episodeId={episode.id}
            title={episode.title}
            imageUrl={show.imageUrl}
            onPlay={() => playListed(show, episode)}
            onOpen={() => openEpisode(show.id, episode.id)}
            queueTrack={listedTrack(show, episode)}
          />
        ))}
      </Rail>
    </Place>
  );
};

/**
 * Every podcast as a block of its own under one heading. The heading sits in the section
 * frame when the document asks for one; the blocks are outside it, because each runs on
 * its own colour from window edge to window edge and touches the next.
 */
const PodcastShowsModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const podcasts = usePodcastLibrary();
  const followed = useFollowedShows();
  const shows = useMemo(
    () => followedShowsFirst(followed, podcasts.series),
    [followed, podcasts.series],
  );
  return (
    <>
      <Place section={section} className="mt-l" frameable>
        <SectionHeader title={intl.formatMessage(COPY.podcasts)} className="mb-s" />
        {podcasts.status === 'offline' && (
          <Typo variant="body-s" color="on-canvas-muted" className="mb-2xs">
            {intl.formatMessage(COPY.offlineEpisodes)}
          </Typo>
        )}
      </Place>
      <Bleed>
        {shows.map((show) => (
          <PodcastShow
            key={show.id}
            series={show}
            colours={podcastColours(show.id)}
            onPlay={playListed}
            onOpen={openSeries}
            onOpenEpisode={(owner, episode) => openEpisode(owner.id, episode.id)}
          />
        ))}
      </Bleed>
    </>
  );
};

function VideoRail({
  section,
  title,
  channel,
  clip = false,
  tile = false,
  brand,
  onTitle,
  titleHint,
}: {
  section: HomeSection;
  title: string;
  /** A platform's logo and name after the title. */
  brand?: SectionHeaderProps['brand'];
  channel: YoutubeKey;
  clip?: boolean;
  tile?: boolean;
  /** Where the heading leads, when it leads anywhere. */
  onTitle?: () => void;
  /**
   * What following the heading does, when it leaves the app. Given, the arrow points
   * out; without it the heading leads to another screen and says "See everything".
   */
  titleHint?: string;
}) {
  const intl = useIntl();
  const { videos, status } = useVideoChannel(channel);
  const actions = useCoreActions();

  const openVideo = (video: Video) => {
    // The core store owns the HLS resolution; the route reads it.
    void actions.video.play(video);
    router.push('/video');
  };

  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader
        title={title}
        brand={brand}
        external={titleHint !== undefined}
        className="mb-s"
        actionLabel={onTitle ? (titleHint ?? intl.formatMessage(COPY.viewEverything)) : undefined}
        onAction={onTitle}
      />
      {status === 'error' && videos.length === 0 ? (
        <Typo variant="body-s" color="on-canvas-muted">
          {intl.formatMessage(COPY.videosUnavailable)}
        </Typo>
      ) : (
        <Rail gap={tile ? 'xs' : undefined}>
          {videos.slice(0, 6).map((video) => (
            <MediaCard key={video.id} video={video} onPress={openVideo} clip={clip} tile={tile} />
          ))}
        </Rail>
      )}
    </Place>
  );
}

const GespraechRailModule: HomeModule = ({ section }) => (
  <VideoRail section={section} title={CHANNEL_GESPRAECH} channel="gespraech" />
);

const FunfactsRailModule: HomeModule = ({ section }) => (
  <VideoRail section={section} title={CHANNEL_FUNFACTS} channel="funfacts" />
);

/**
 * CORRECTIV's Shorts, upright, in a rail of their own. The heading leads to the
 * media screen, as the one over the Mediathek row does, and to nothing when the
 * reader is on it or the layout has none.
 */
const ClipRailModule: HomeModule = ({ section, screen }) => {
  const intl = useIntl();
  const media = useScreenLink('media');
  const link = screen === SCREEN_ROLES.media ? null : media;
  return (
    <VideoRail
      section={section}
      title={intl.formatMessage(COPY.clips)}
      channel="clips"
      clip
      onTitle={link === null ? undefined : () => router.push(link as never)}
    />
  );
};

/**
 * The newest long videos, the interviews, as tiles. The heading leads to the media
 * screen, as the Clips one does, and to nothing on it or where the layout has none.
 */
const YoutubeRailModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <VideoRail
      section={section}
      title={intl.formatMessage(COPY.newOnYoutube)}
      brand={YOUTUBE_BRAND}
      channel="gespraech"
      tile
      onTitle={() => openExternal(youtubePage('gespraech'))}
      titleHint={intl.formatMessage(COPY.openOnYoutube)}
    />
  );
};

/** The platform's mark and name, which no locale translates. */
const YOUTUBE_BRAND = { icon: 'logo-youtube', name: 'YouTube' } as const;

/**
 * One teaser per dossier, almost edge to edge. A tap opens the dossier's own screen, which
 * lists the pieces under its term. Nothing is drawn until the first answer, and the core
 * always has one (its floor), so the tab is not left empty offline.
 */
const DossierStackModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const stage = choiceOf(section.settings, DOSSIER_LAYOUT) === 'stage';
  const stacks = useDossierStacks();
  const followed = useFollowedDossiers();
  const [scope, setScope] = useState<DossierScope>('all');
  const bar = useMemo(() => <DossierScopeBar value={scope} onChange={setScope} />, [scope]);
  useNavCenter(stage ? null : bar);
  if (!stacks || stacks.length === 0) return null;
  if (stage) {
    return (
      <Place section={section} className="mt-l">
        <SectionHeader title={intl.formatMessage(COPY.currentDossiers)} className="mb-s" />
        <Rail>
          {stacks.map((stack) => (
            <View key={stack.id} style={{ width: sizes.dossierStageWidth }}>
              <DossierStack
                stack={stack}
                onPress={(opened) =>
                  router.push({ pathname: '/dossier/[id]', params: { id: opened.id } })
                }
              />
            </View>
          ))}
        </Rail>
      </Place>
    );
  }
  const shown = scope === 'followed' ? followedStacks(stacks, followed) : stacks;
  return (
    <Place section={section} className="mt-0">
      <Bleed>
        <View style={{ paddingHorizontal: 2, paddingTop: 4, gap: scope === 'followed' ? 8 : 24 }}>
          {shown.length === 0 ? <DossierFollowedEmpty /> : null}
          {shown.map((stack) => (
            <View key={stack.id}>
              <DossierStack
                stack={stack}
                onPress={(opened) =>
                  router.push({ pathname: '/dossier/[id]', params: { id: opened.id } })
                }
              />
              {scope === 'followed' ? <DossierStatus updatedAt={stack.updatedAt} /> : null}
            </View>
          ))}
        </View>
      </Bleed>
    </Place>
  );
};

/**
 * The clips as a full-screen feed, one page after another under the rest of the screen.
 * The player, the sound and the page height are `ClipFeed`'s; this is the channel and what
 * a page's two buttons lead to: the video screen, and the system share sheet.
 */
const ClipFeedModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const { videos, status } = useVideoChannel('clips');
  const actions = useCoreActions();

  const openVideo = (video: Video) => {
    void actions.video.play(video);
    router.push('/video');
  };

  return (
    <Place section={section} className="mt-l">
      {videos.length > 0 ? (
        <ClipFeed
          videos={videos.slice(0, 10)}
          onFullscreen={openVideo}
          onShare={(video) => shareArticle(video.url, video.title)}
          onArticle={(video) => openClipArticle(video.id)}
        />
      ) : status === 'error' ? (
        <Typo variant="body-s" color="on-canvas-muted">
          {intl.formatMessage(COPY.videosUnavailable)}
        </Typo>
      ) : null}
    </Place>
  );
};

const BonusAudioListModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  return (
    <Place section={section} className="mt-l" frameable>
      <SectionHeader title={intl.formatMessage(COPY.fromBackstage)} />
      {/* No club label here: every row already carries the yellow Club badge, and a
        coral one above them said the same word twice in the wrong colour — coral
        is the journalism CTA, yellow is the club (see ui/Button.tsx). */}
      <View className="mt-2xs">
        {bonusMedia.map((bonus) => (
          <BonusRow key={bonus.id} bonus={bonus} />
        ))}
      </View>
    </Place>
  );
};

/**
 * The club's bonus audio, played in full. The 60-second preview this comment used to
 * describe was dropped on 2026-08-06 (ADR 0006), and the note that named the
 * distinction went with ADR 0018, since behind the door there is nobody on the other
 * side of it. The CLUB badge stays as a label.
 */
function BonusRow({ bonus }: { bonus: BonusMedia }) {
  const status = useEpisodeStatus(bonus.id);

  const track = {
    title: bonus.title,
    subtitle: BONUS_SHELF,
    url: bonus.source,
    episodeId: bonus.id,
  };

  return (
    <EpisodeRow
      episodeId={bonus.id}
      title={bonus.title}
      meta={bonus.durationLabel}
      club={bonus.club}
      onPress={() => {
        // If this episode is already loaded, the tap is play/pause, not a restart.
        if (status !== 'off') {
          togglePlay();
          return;
        }
        void playEpisode(track);
      }}
    />
  );
}

function openSeries(series: PodcastSeries) {
  router.push({ pathname: '/serie/[id]', params: { id: series.id } });
}

/** Module name, as the document writes it, to the thing that draws it. */
export const HOME_MODULES: Readonly<Record<string, HomeModule>> = {
  'screen-header': ScreenHeaderModule,
  'feed-status': FeedStatusModule,
  'article-hero': ArticleHeroModule,
  'spotlight-briefing': SpotlightBriefingModule,
  'early-access-card': EarlyAccessModule,
  'latest-research': LatestResearchModule,
  'faktencheck-rail': FaktencheckRailModule,
  'callout-teaser': CalloutTeaserModule,
  'mediathek-reihe': MediathekModule,
  'backstage-teaser': BackstageModule,
  'impact-footer': ImpactFooterModule,
  'search-entry': SearchEntryModule,
  'topic-rail': TopicRailModule,
  'project-directory': ProjectDirectoryModule,
  'link-list': LinkListModule,
  'topic-accordion': TopicAccordionModule,
  'live-radio-banner': LiveRadioBannerModule,
  'podcast-rail': PodcastRailModule,
  'listen-rail': ListenRailModule,
  'podcast-shows': PodcastShowsModule,
  'gespraech-rail': GespraechRailModule,
  'funfacts-rail': FunfactsRailModule,
  'clip-rail': ClipRailModule,
  'clip-feed': ClipFeedModule,
  'dossier-stack': DossierStackModule,
  'youtube-rail': YoutubeRailModule,
  'news-stage': NewsStageModule,
  'spotlight-graphic': SpotlightGraphicModule,
  'local-spotlight': LocalSpotlightModule,
  'bonus-audio-list': BonusAudioListModule,
  'callout-list': CalloutListModule,
  'participate-stage': ParticipateStageModule,
  'time-stage': TimeStageModule,
  'event-calendar': EventCalendarModule,
  'faktenforum-card': FaktenforumCardModule,
  'atlas-card': AtlasCardModule,
  'tip-card': TipCardModule,
  'community-note': CommunityNoteModule,
  'sudoku-card': SudokuCardModule,
  'screen-link': ScreenLinkModule,
  'profile-club-card': ProfileClubCardModule,
  'profile-membership': ProfileMembershipModule,
  'profile-impact': ProfileImpactModule,
  'profile-area': ProfileAreaModule,
  'profile-newsletter': ProfileNewsletterModule,
  'settings-group': SettingsGroupModule,
};
