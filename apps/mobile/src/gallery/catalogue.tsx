/**
 * Every component in `src/components`, grouped by its folder, in the variants its
 * props allow.
 *
 * The list is written out rather than discovered. A `require.context` over the
 * folder would keep itself up to date and could not know what to pass a component
 * — and a gallery that renders `<ArticleHero>` with no item shows an empty box,
 * which is worse than no entry at all. The cost is that a new component does not
 * appear here on its own, and what carries that cost is a TYPE rather than a
 * test: `components.generated.ts` is the folder read as a union, this file is
 * held against it, and a component with no entry is a compile error.
 * `__tests__/gallery-catalogue.test.ts` keeps the union honest and checks the
 * handful of things a type cannot see. ADR 0031 is the ladder this climbed.
 *
 * Specimens are plain elements, built once at module scope. The frame renders each
 * of them twice, on `canvas` and on `surface`, so a colour that does not follow
 * the scheme is visible rather than merely wrong.
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { LinkList } from '@/components/discover/LinkList';
import { ProjectRow } from '@/components/discover/ProjectRow';
import { legalLinks, moreLinks } from '@correctiv/app-core/data/more-links';
import { SampleHitRow } from '@/components/discover/SampleHitRow';
import { SearchEntry } from '@/components/discover/SearchEntry';
import { TopicRail } from '@/components/discover/TopicRail';
import { TopicAccordion } from '@/components/discover/TopicAccordion';
import { topicGroups } from '@correctiv/app-core/data/topic-groups';
import { ArticleHero } from '@/components/feed/ArticleHero';
import { ArticleRow } from '@/components/feed/ArticleRow';
import { FaktencheckRail } from '@/components/feed/FaktencheckRail';
import { LoginGate } from '@/components/gate/LoginGate';
import { sampleEvents } from '@correctiv/app-core/data/events-sample';
import { participateStage } from '@correctiv/app-core/data/participate-stage';
import { BackstageTeaser } from '@/components/home/BackstageTeaser';
import { CalloutTeaser } from '@/components/home/CalloutTeaser';
import { EarlyAccessCard } from '@/components/home/EarlyAccessCard';
import { Masthead } from '@/components/home/Masthead';
import { ImpactFooter } from '@/components/home/ImpactFooter';
import { MediathekReihe } from '@/components/home/MediathekReihe';
import { NewsStage } from '@/components/home/NewsStage';
import { SpotlightBriefing } from '@/components/home/SpotlightBriefing';
import { SpotlightGraphic } from '@/components/home/SpotlightGraphic';
import { LocalSpotlight } from '@/components/home/LocalSpotlight';
import { DossierBento } from '@/components/dossier/DossierBento';
import { DossierHero } from '@/components/dossier/DossierHero';
import { DossierKindBar } from '@/components/dossier/DossierKindBar';
import { DossierScopeBar } from '@/components/dossier/DossierScopeBar';
import { DossierFollowedEmpty } from '@/components/dossier/DossierFollowedEmpty';
import { DossierStatus } from '@/components/dossier/DossierStatus';
import { DossierStack } from '@/components/home/DossierStack';
import { EventCalendar } from '@/components/home/EventCalendar';
import { ParticipateStage } from '@/components/home/ParticipateStage';
import { TimeStage } from '@/components/home/TimeStage';
import { timeBlock } from '@correctiv/app-core/data/time-blocks';
import { timeCardsAtMinute } from '@correctiv/app-core/lib/time-block';
import { spotlightGraphic } from '@correctiv/app-core/data/spotlight';
import { localSpotlightIssue } from '@correctiv/app-core/data/local-spotlight';
import { KeyboardAvoiding } from '@/components/keyboard/KeyboardAvoiding';
import { EpisodeRow } from '@/components/media/EpisodeRow';
import { LiveBanner } from '@/components/media/LiveBanner';
import { ClipPage } from '@/components/media/ClipPage';
import { MediaCard } from '@/components/media/MediaCard';
import { ListenCard } from '@/components/media/ListenCard';
import { PodcastShow } from '@/components/media/PodcastShow';
import { FollowShowButton } from '@/components/media/FollowShowButton';
import { QueueButton } from '@/components/media/QueueButton';
import { SeriesTile } from '@/components/media/SeriesTile';
import { VideoFrame } from '@/components/media/VideoFrame';
import { CalloutCard } from '@/components/participate/CalloutCard';
import { ClaimStatusTag } from '@/components/participate/ClaimStatusTag';
import { RatingTag } from '@/components/participate/RatingTag';
import { FormField } from '@/components/participate/FormField';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { PlayerCover } from '@/components/player/PlayerCover';
import { ProgressBar } from '@/components/player/ProgressBar';
import { SkipButton } from '@/components/player/SkipButton';
import { SpeedMenu } from '@/components/player/SpeedMenu';
import { UpNext } from '@/components/player/UpNext';
import { ClubCard } from '@/components/profile/ClubCard';
import { NavCard } from '@/components/profile/NavCard';
import { GroupList } from '@/components/profile/GroupList';
import { AppSwitch } from '@/components/profile/AppSwitch';
import { SettingRow } from '@/components/profile/SettingRow';
import { ReaderView } from '@/components/reader/ReaderView';
import { RecoveryScreen } from '@/components/recovery/RecoveryScreen';
// The bar itself, not the seam: on iOS and Android `ScreenHeader` configures the
// platform's stack header and draws nothing, and configuring one from inside a
// gallery card would set the options of the route the gallery is on (ADR 0030).
// What is drawn here is what `ScreenHeader` draws on web, which is the whole of
// what there is to look at.
import { BottomTabBar } from '@/components/ui/BottomTabBar';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassPill } from '@/components/ui/GlassPill';
import { NavRail } from '@/components/ui/NavRail';
import { ScreenHeaderBar } from '@/components/ui/ScreenHeaderBar';
import {
  Badge,
  Bleed,
  ContentColumn,
  Button,
  Card,
  Chip,
  Hairline,
  Overline,
  Rail,
  SafeAreaView,
  ScaledText,
  ScaledTextInput,
  SplitRow,
  Screen,
  InfoCard,
  SectionCard,
  SectionFrame,
  SectionHeader,
  Thumbnail,
  Typo,
} from '@/components/ui';
import { NumberPad } from '@/components/sudoku/NumberPad';
import { SudokuBoard } from '@/components/sudoku/SudokuBoard';
import { SudokuCard } from '@/components/sudoku/SudokuCard';
import { Teaser } from '@/components/teaser/Teaser';
import { formatMetaDate } from '@correctiv/app-core/lib/format';
import { SHIPPED_LOCALE } from '@/lib/locale';
import type { Callout } from '@correctiv/app-core/data/callouts';
import { generatePuzzle } from '@correctiv/app-core/sudoku/puzzle';
import type { Claim } from '@correctiv/app-core/data/claims';
import type { PodcastSeries } from '@correctiv/app-core/data/podcasts';

import { sizes, typography, type TypoVariant } from '@/lib/theme';

import type { ComponentId } from './components.generated';
import { pick, pickArticle, type DataPick } from './data-pick';
import {
  ARTICLE,
  ARTICLE_BARE,
  CLAIMS,
  CROWDNEWSROOM,
  EMBED_URI,
  FACTCHECKS,
  FORM_FIELDS,
  LONG_ERROR,
  PROJECT,
  READER_HTML,
  SAMPLE_HITS,
  SERIES,
  SURVEY,
  VIDEO,
  NEWS,
  VIDEO_SHORT,
  DOSSIER_STACK,
} from './fixtures';

/** One fixed puzzle for every Sudoku specimen, so the pictures do not change between runs. */
const SUDOKU = generatePuzzle(2026, 'medium');
/** The same puzzle a third of the way played, with one wrong digit and a few notes. */
const SUDOKU_PLAYED = (() => {
  const values = [...SUDOKU.givens];
  const notes = Array.from({ length: 81 }, (): number => 0);
  const empty = values.flatMap((digit, i) => (digit === 0 ? [i] : []));
  empty.slice(0, 15).forEach((i) => (values[i] = SUDOKU.solution[i]!));
  const wrongAt = empty[16]!;
  values[wrongAt] = (SUDOKU.solution[wrongAt]! % 9) + 1;
  notes[empty[20]!] = (1 << 2) | (1 << 5) | (1 << 9);
  const wrong = values.map((digit, i) => digit !== 0 && digit !== SUDOKU.solution[i]);
  return { values, notes, wrong, selected: empty[17]! };
})();

/** Every handler in the gallery. Nothing here navigates or plays. */
const noop = () => {};
/** Dated from a fixed day, so the specimen reads the same whenever the gallery opens. */
const GALLERY_NOW = new Date('2026-11-21T12:00:00');
const GALLERY_EVENTS = sampleEvents(GALLERY_NOW);
/** `onNavigate` must answer whether the embedded document may follow a link. */
const block = () => false;

export interface Specimen {
  /** What is varied, in the props' own words: `tone="club"`, `selected`. */
  label: string;
  node: ReactNode;
  /**
   * Boxed to this many dp. For a component that fills a screen, which would
   * otherwise collapse to nothing inside a scroll view or push the next entry
   * off the end of it.
   */
  height?: number;
  /**
   * Shown on `canvas` only, because the component paints its own page surface and
   * the second copy would say nothing.
   */
  ownSurface?: boolean;
}

export interface Entry {
  /** The component's exported name, which is also its file name. */
  name: string;
  /**
   * The BLOCK this component draws, where a block draws one — and the only thing that
   * says which family the entry belongs to, because the family is the block's and never
   * declared here. `groups.ts` reads it through `categoryOf(block)`, so an entry cannot
   * invent a family, cannot be filed under a family the core does not have, and cannot
   * end up in two of them: it names one block or none.
   *
   * **A component two blocks share names one of them**, and the pair is in one family
   * wherever that could matter — `media/MediaCard` draws the video rows of
   * `gespraech-rail` and of `funfacts-rail`, both `medien` — so the grouping is the same
   * answer whichever is named. What the entry says is which block the component was
   * written for, which is the question a reader of the gallery is asking.
   *
   * **No entry for a component that is not a block's own drawing**, and that is the
   * larger half of the file: buttons, cards, the rail and its tiles, the reader's
   * document, the door and the recovery screen are what a block is made OF rather than
   * what a block IS, and they go into the one `Bausteine` section instead of a family
   * invented to hold them. `__tests__/gallery-groups.test.ts` takes the address against
   * the core in both directions.
   */
  block?: string;
  /** One line, only where the specimen alone would mislead. */
  note?: string;
  /**
   * The feature this component belongs to (ADR 0072 §5). The entry stays in the gallery
   * whatever the feature's state is, and the page marks it when a release build would not
   * draw it, so a person can still look at what they cannot ship.
   */
  feature?: string;
  /**
   * Where the component takes a model the core has sample variants of, the picker the
   * gallery and the workbench's component page offer (`data-pick.tsx`). Absent, the entry
   * has no choice and draws `specimens`.
   */
  pick?: DataPick;
  /**
   * `readonly`, and so is `Folder['entries']`, because `LISTED` below is a
   * `const` assertion and a const-asserted array is a readonly tuple. That is
   * what keeps `'Typo'` a literal type instead of a `string`, which is the whole
   * mechanism: without the literals there is no union to hold against
   * `ComponentId`. Nothing reads these lists to write to them.
   */
  specimens: readonly Specimen[];
}

/**
 * One component's address, and the same string on both sides of the seam.
 *
 * The workbench's reference and this gallery are two views of one list, and a link
 * between them is only as good as the agreement on what a component is called.
 * `folder/name` is that agreement: it is what `src/components` already calls a
 * component, and it is what `?c=` carries in both directions.
 *
 * The platform suffix is deliberately not part of it. `ReaderView` and
 * `ReaderView.web` are one entry here, because the gallery draws whichever the
 * bundler picked, and asking for the other one is a question this page cannot
 * answer. Which is why the reference resolves the name to its own rows rather than
 * being handed one of their ids: it has two where this has one, and it knows that
 * and this does not (`pages/Components.tsx`, `useAskedFor`).
 */
export function componentId(folder: string, name: string): string {
  return `${folder}/${name}`;
}

export interface Folder {
  /** The directory under `src/components`. */
  folder: string;
  entries: readonly Entry[];
}

/**
 * A component that exists and deliberately has NO entry of its own.
 *
 * The parameter is constrained to `ComponentId`, which is the half that stops a
 * reason outliving the thing it is about: delete the component, run
 * `npm run component-ids`, and the excuse below stops compiling with the name of
 * what is gone. An `Exclude` on its own would quietly succeed.
 */
type NoEntryOfItsOwn<Id extends ComponentId> = Id;

/**
 * Read off the two `ScreenHeader` files and the import comment above: on iOS and
 * Android `ScreenHeader` configures the platform's stack header and draws nothing
 * (ADR 0030), and calling `Stack.Screen` from inside a gallery card would set the
 * options of the route the gallery is on. So the `ui/ScreenHeader` entry draws
 * THIS component, which is the whole of what there is to look at, and a second
 * entry would be the same picture under the name no screen asks for.
 */
type DrawnUnderScreenHeader = NoEntryOfItsOwn<'ui/ScreenHeaderBar'>;

/** Every component that must appear in `LISTED`. One exception, named above. */
type MustBeListed = Exclude<ComponentId, DrawnUnderScreenHeader>;

/** `folder/Name` for every entry, read off the catalogue's own type. */
type IdsOf<T extends readonly Folder[]> = {
  [I in keyof T]: `${T[I]['folder']}/${T[I]['entries'][number]['name']}`;
}[number];

/** A visible block, for the components whose own size is zero. */
const filler = (label: string) => (
  <View className="items-center justify-center bg-accent" style={{ height: 56 }}>
    <Typo variant="body-s" color="always-light">
      {label}
    </Typo>
  </View>
);

const TYPO_VARIANTS = Object.keys(typography) as TypoVariant[];

/**
 * The catalogue as written, with every `folder:` and `name:` still a literal type.
 *
 * `as const` is what keeps them literal; `satisfies` is what keeps the shape
 * checked, including the excess-property check on each entry that a plain
 * annotation used to do — `notes:` for `note:` is still an error here. The two
 * together are what let `IdsOf` read the addresses back out of the type.
 */
const LISTED = [
  {
    folder: 'ui',
    entries: [
      {
        name: 'Typo',
        note: 'Every variant in typography.css, then the colour and weight axes on their own.',
        specimens: [
          ...TYPO_VARIANTS.map((variant) => ({
            label: `variant="${variant}"`,
            node: <Typo variant={variant}>Wem gehört die Stadt</Typo>,
          })),
          {
            label: 'color="on-canvas-muted"',
            node: (
              <Typo variant="body-m" color="on-canvas-muted">
                Gedämpfter Text
              </Typo>
            ),
          },
          {
            label: 'color="accent"',
            node: (
              <Typo variant="body-m" color="accent">
                Akzentfarbe
              </Typo>
            ),
          },
          {
            label: 'weight="bold" and family="serif"',
            node: (
              <Typo variant="body-m" weight="bold" family="serif">
                Serif, fett
              </Typo>
            ),
          },
          {
            label: 'color="always-light" on bg-accent',
            node: (
              <View className="bg-accent p-s">
                <Typo variant="body-m" color="always-light">
                  Weiß auf der Markenfarbe, in beiden Schemata
                </Typo>
              </View>
            ),
          },
        ],
      },
      {
        name: 'Button',
        specimens: [
          ...(['primary', 'secondary', 'outline', 'club'] as const).map((variant) => ({
            label: `variant="${variant}"`,
            node: <Button title="Jetzt mitmachen" variant={variant} onPress={noop} />,
          })),
          {
            label: 'variant="onEmphasis", on bg-accent',
            node: (
              <View className="bg-accent p-s">
                <Button title="Mitglied werden" variant="onEmphasis" onPress={noop} />
              </View>
            ),
          },
          { label: 'disabled', node: <Button title="Gesperrt" disabled onPress={noop} /> },
          {
            label: 'fullWidth',
            node: <Button title="Über die ganze Breite" fullWidth onPress={noop} />,
          },
        ],
      },
      {
        name: 'Badge',
        specimens: (['emphasis', 'club', 'neutral', 'live'] as const).map((tone) => ({
          label: `tone="${tone}"`,
          node: <Badge label={tone === 'live' ? 'Live' : 'Projekt'} tone={tone} />,
        })),
      },
      {
        name: 'Chip',
        specimens: [
          { label: 'default', node: <Chip label="Klima" onPress={noop} /> },
          { label: 'selected', node: <Chip label="Klima" selected onPress={noop} /> },
        ],
      },
      {
        name: 'Card',
        specimens: (['outline', 'surface'] as const).map((tone) => ({
          label: `tone="${tone}"`,
          node: (
            <Card tone={tone}>
              <Typo variant="body-m">Inhalt der Karte</Typo>
            </Card>
          ),
        })),
      },
      {
        name: 'Overline',
        specimens: [
          { label: 'default', node: <Overline label="Junge Formate" /> },
          { label: 'color="accent"', node: <Overline label="Faktencheck" color="accent" /> },
          {
            // The one unbounded label the app passes this component: a WordPress
            // `post::topline`, written by an editor. Here because the component is
            // one line now and this is the specimen that shows what that costs.
            label: 'a kicker longer than the line',
            node: <Overline label="Recherche zu Pflegeheimen in Nordrhein-Westfalen" />,
          },
        ],
      },
      {
        name: 'SectionHeader',
        note: "With an action the heading is the link, the arrow beside it; the action's words are the hint a screen reader adds. Pressed, a glass pill shows under it.",
        specimens: [
          { label: 'title only', node: <SectionHeader title="Aus dem Backstage" /> },
          {
            label: 'with onAction',
            node: <SectionHeader title="Aus dem Backstage" actionLabel="Alles" onAction={noop} />,
          },
          {
            label: 'brand, external',
            node: (
              <SectionHeader
                title="Neu auf"
                brand={{ icon: 'logo-youtube', name: 'YouTube' }}
                external
                actionLabel="Öffnet die Playlist auf YouTube"
                onAction={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'InfoCard',
        note: "A section heading over one larger content card: the Mitmachen tab's Faktenforum, tip, atlas and Sudoku blocks.",
        specimens: [
          {
            label: 'default',
            node: (
              <InfoCard label="Tipp geben">
                <Typo variant="headline-xs">Faktencheck-Tipp per WhatsApp</Typo>
                <Typo variant="body-s" color="on-canvas-muted" className="mt-2xs">
                  Verdächtige Behauptung gesehen? Schicken Sie sie direkt an die Redaktion.
                </Typo>
              </InfoCard>
            ),
          },
        ],
      },
      {
        name: 'SectionCard',
        note: 'The group label over one card, which four screens are a stack of. Named on 2026-09-10; ADR 0021 records the sixteen call sites that used to write it out.',
        specimens: [
          {
            label: 'default, tone="outline"',
            node: (
              <SectionCard label="Konto">
                <Typo variant="body-m">alex.beispiel@example.org</Typo>
              </SectionCard>
            ),
          },
          {
            label: 'tone="surface"',
            node: (
              <SectionCard label="Benachrichtigungen" tone="surface">
                <Typo variant="body-m">Push-Mitteilungen</Typo>
              </SectionCard>
            ),
          },
        ],
      },
      {
        name: 'SplitRow',
        note: 'A two-sided row that keeps its gap and may wrap. `justify-between` distributes what is LEFT OVER, so a row written with it alone is correct exactly while there is room left over — at a 200 % system font scale there is none, and the two sides touch (#158).',
        specimens: [
          {
            label: 'room to spare',
            node: (
              <SplitRow>
                <Typo variant="body-s">SPOTLIGHT</Typo>
                <Typo variant="body-s" color="accent">
                  Alle Ausgaben
                </Typo>
              </SplitRow>
            ),
          },
          {
            label: 'no room left, so it wraps',
            node: (
              <View style={{ width: 150 }}>
                <SplitRow>
                  <Typo variant="body-s">Passwort vergessen?</Typo>
                  <Typo variant="body-s" color="accent">
                    Mitglied werden
                  </Typo>
                </SplitRow>
              </View>
            ),
          },
        ],
      },
      {
        name: 'Hairline',
        note: 'One dp in `stroke`. Visible against both surfaces, which is the point of it.',
        specimens: [{ label: 'default', node: <Hairline /> }],
      },
      {
        name: 'ScaledText',
        note: 'The Text under Typo, Button, Badge and Chip: it applies the app text size (ADR 0033). Following the system it is a plain Text; with a size chosen in the settings, it draws at that size in place of the system one.',
        specimens: [
          {
            label: 'body-m, unstyled otherwise',
            node: <ScaledText style={typography['body-m']}>ScaledText</ScaledText>,
          },
        ],
      },
      {
        name: 'ScaledTextInput',
        note: 'The same for a field: the four text fields render this rather than TextInput.',
        specimens: [
          {
            label: 'body-m, empty',
            node: <ScaledTextInput placeholder="ScaledTextInput" style={typography['body-m']} />,
          },
        ],
      },
      {
        name: 'Rail',
        specimens: (['xs', 's'] as const).map((gap) => ({
          label: `gap="${gap}"`,
          node: (
            <Rail gap={gap}>
              {['Klima', 'Lokal', 'Faktenchecks', 'Russland', 'Gesundheit'].map((label) => (
                <Chip key={label} label={label} onPress={noop} />
              ))}
            </Rail>
          ),
        })),
      },
      {
        name: 'Bleed',
        note: 'Escapes the screen padding. Here the red block runs wider than the label above it.',
        specimens: [{ label: 'default', node: <Bleed>{filler('edge to edge')}</Bleed> }],
      },
      {
        name: 'SectionFrame',
        note: 'One section of a document screen on a surface of its own. A Bleed inside it reaches the frame edge, not the window edge.',
        specimens: [
          {
            label: 'with a Bleed inside',
            node: (
              <SectionFrame>
                <Typo variant="headline-m">Nachrichten</Typo>
                <Bleed>{filler('to the frame edge')}</Bleed>
              </SectionFrame>
            ),
          },
        ],
      },
      {
        name: 'ContentColumn',
        note: 'Caps content at the reading width and centres it. On a phone it changes nothing.',
        specimens: [
          { label: 'default', node: <ContentColumn>{filler('reading width')}</ContentColumn> },
        ],
      },
      {
        name: 'Thumbnail',
        specimens: [
          {
            label: 'aspectRatio={16 / 9}, no uri',
            node: <Thumbnail aspectRatio={16 / 9} />,
          },
          {
            label: 'aspectRatio={1}, icon="mic-outline"',
            node: (
              <View style={{ width: sizes.railTile }}>
                <Thumbnail aspectRatio={1} icon="mic-outline" />
              </View>
            ),
          },
          {
            label: 'uri that cannot load, with an overlay',
            node: (
              <Thumbnail
                aspectRatio={16 / 9}
                uri="https://example.invalid/missing.jpg"
                overlay={<Badge label="Video" tone="emphasis" />}
              />
            ),
          },
        ],
      },
      {
        name: 'Screen',
        note: 'The page scaffold. Boxed here; in the app it fills the window.',
        specimens: [
          {
            label: 'scroll (default)',
            height: 160,
            ownSurface: true,
            node: (
              <Screen>
                <Typo variant="headline-m">Scrollender Inhalt</Typo>
                <Typo variant="body-m" className="mt-s">
                  Mit der voreingestellten Polsterung px-m.
                </Typo>
              </Screen>
            ),
          },
          {
            label: 'scroll={false} noPadding',
            height: 160,
            ownSurface: true,
            node: (
              <Screen scroll={false} noPadding>
                {filler('noPadding')}
              </Screen>
            ),
          },
        ],
      },
      {
        name: 'ScreenHeader',
        note: 'The bar it draws on web, and on the two screens that keep the bar everywhere. On iOS and Android it configures the platform’s stack header instead and draws nothing (ADR 0030).',
        specimens: [
          {
            label: 'default',
            height: 72,
            ownSurface: true,
            node: <ScreenHeaderBar onBack={noop} />,
          },
          {
            label: 'backLabel="Abbrechen"',
            height: 72,
            ownSurface: true,
            node: <ScreenHeaderBar backLabel="Abbrechen" onBack={noop} />,
          },
          {
            label: 'with children, so back shrinks to the chevron',
            height: 72,
            ownSurface: true,
            node: (
              <ScreenHeaderBar onBack={noop}>
                <SearchEntry onPress={noop} />
              </ScreenHeaderBar>
            ),
          },
        ],
      },
      {
        name: 'SafeAreaView',
        note: 'react-native-safe-area-context, wrapped so a className reaches it. In the frame the inset is zero.',
        specimens: [
          {
            label: "edges={['top']}",
            height: 80,
            ownSurface: true,
            node: (
              <SafeAreaView edges={['top']} className="flex-1 bg-surface">
                <Typo variant="body-s" className="p-s">
                  Inside the safe area
                </Typo>
              </SafeAreaView>
            ),
          },
        ],
      },
      {
        name: 'BottomTabBar',
        note: "The phone's tab bar on the web: a glass pill that floats over the page, one cell per tab, the selected one on a rounded shape and in the accent. The tabs are the layout's navigation, so with nothing published this draws no cell.",
        specimens: [
          {
            label: 'active="home"',
            height: 120,
            ownSurface: true,
            node: <BottomTabBar active="home" onSelect={noop} />,
          },
        ],
      },
      {
        name: 'GlassButton',
        note: 'A round glass button with one glyph, in the same glass as the tab bar: the search and the account above the tabs (ADR 0089). 44 px, the smallest target iOS asks for.',
        specimens: [
          {
            label: 'icon="search"',
            height: 80,
            node: <GlassButton icon="search" label="Suche" onPress={noop} />,
          },
        ],
      },
      {
        name: 'GlassPill',
        note: 'Two glass buttons in one pill: the way back and the search, on a tab entered through a link from another screen. Each half is a button of its own.',
        specimens: [
          {
            label: 'back + search',
            height: 80,
            node: (
              <GlassPill
                start={{ icon: 'chevron-back', label: 'Zurück', onPress: noop }}
                end={{ icon: 'search', label: 'Suche', onPress: noop }}
              />
            ),
          },
        ],
      },
      {
        name: 'NavRail',
        note: 'The tab triggers for the tablet rail, plus the mini player pinned to its bottom. Width is 88 px — justified in sizes.ts.',
        specimens: [
          {
            label: 'active="home"',
            height: 480,
            ownSurface: true,
            node: (
              <NavRail
                active="home"
                onSelect={noop}
                insets={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            ),
          },
          {
            label: 'active="profil"',
            height: 480,
            ownSurface: true,
            node: (
              <NavRail
                active="profil"
                onSelect={noop}
                insets={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            ),
          },
        ],
      },
    ],
  },
  {
    folder: 'feed',
    entries: [
      {
        name: 'ArticleHero',
        block: 'article-hero',
        pick: pickArticle((item) => <ArticleHero item={item} onPress={noop} />),
        note: 'The lead item. Reads the reading time off the item, and falls back to a fetch when it is missing.',
        specimens: [
          {
            label: 'with image and readingMinutes',
            node: <ArticleHero item={ARTICLE} onPress={noop} />,
          },
          { label: 'imageUrl: null', node: <ArticleHero item={ARTICLE_BARE} onPress={noop} /> },
          {
            label: 'compact, as a lead inside a section',
            node: <ArticleHero item={ARTICLE} compact onPress={noop} />,
          },
        ],
      },
      {
        name: 'ArticleRow',
        block: 'latest-research',
        pick: pickArticle((item) => <ArticleRow item={item} onPress={noop} />),
        specimens: [
          { label: 'default', node: <ArticleRow item={ARTICLE} onPress={noop} /> },
          {
            label: 'long title, no image',
            node: <ArticleRow item={ARTICLE_BARE} onPress={noop} />,
          },
        ],
      },
      {
        name: 'FaktencheckRail',
        block: 'faktencheck-rail',
        specimens: [
          { label: 'three items', node: <FaktencheckRail items={FACTCHECKS} onPress={noop} /> },
          {
            label: 'list-rating',
            node: (
              <FaktencheckRail
                items={FACTCHECKS.map((item, i) => ({
                  ...item,
                  rating: (['falsch', 'teilweise-falsch', 'richtig'] as const)[i],
                }))}
                layout="list-rating"
                onPress={noop}
              />
            ),
          },
          { label: 'items={[]}', node: <FaktencheckRail items={[]} onPress={noop} /> },
        ],
      },
    ],
  },
  {
    folder: 'teaser',
    entries: [
      {
        name: 'Teaser',
        note: 'What every teaser is drawn with (ADR 0085). Plain values in, so the specimens need no model.',
        specimens: [
          {
            label: 'lead',
            node: (
              <Teaser
                layout="lead"
                title={ARTICLE.title}
                kicker="Recherche"
                excerpt={ARTICLE.teaser}
                imageUrl={ARTICLE.imageUrl}
                author="Vorname Nachname"
                date={formatMetaDate(ARTICLE.publishedAt, SHIPPED_LOCALE)}
                extra="9 Min. Lesezeit"
                onPress={noop}
              />
            ),
          },
          {
            label: 'list',
            node: (
              <Teaser
                layout="list"
                title={ARTICLE.title}
                author="Vorname Nachname"
                date={formatMetaDate(ARTICLE.publishedAt, SHIPPED_LOCALE)}
                onPress={noop}
              />
            ),
          },
          {
            label: 'list, title only',
            node: <Teaser layout="list" title={ARTICLE_BARE.title} onPress={noop} />,
          },
          {
            label: 'list-image',
            node: (
              <Teaser
                layout="list-image"
                title={ARTICLE.title}
                kicker="Russland/Ukraine"
                imageUrl={ARTICLE.imageUrl}
                date={formatMetaDate(ARTICLE.publishedAt, SHIPPED_LOCALE)}
                onPress={noop}
              />
            ),
          },
          {
            label: 'list-image, read',
            node: (
              <Teaser
                layout="list-image"
                title={ARTICLE.title}
                kicker="Russland/Ukraine"
                imageUrl={ARTICLE.imageUrl}
                date={formatMetaDate(ARTICLE.publishedAt, SHIPPED_LOCALE)}
                read
                onPress={noop}
              />
            ),
          },
          {
            label: 'list, new (lights up once on mount)',
            node: (
              <Teaser
                layout="list"
                title={ARTICLE.title}
                author="Vorname Nachname"
                date={formatMetaDate(ARTICLE.publishedAt, SHIPPED_LOCALE)}
                fresh
                onPress={noop}
              />
            ),
          },
          {
            label: 'list-image, no topic, no image',
            node: <Teaser layout="list-image" title={ARTICLE_BARE.title} onPress={noop} />,
          },
          {
            label: 'rail, square, no image',
            node: (
              <Teaser
                layout="rail"
                title={ARTICLE_BARE.title}
                author="Vorname Nachname"
                imageIcon="mic-outline"
                imageAspectRatio={1}
                width={160}
                onPress={noop}
              />
            ),
          },
          {
            label: 'clip, no image',
            node: (
              <Teaser
                layout="clip"
                title={ARTICLE_BARE.title}
                date="02.10.2026"
                imageIcon="videocam-outline"
                width={sizes.railClip}
                onPress={noop}
              />
            ),
          },
        ],
      },
    ],
  },
  {
    folder: 'home',
    entries: [
      {
        name: 'Masthead',
        block: 'screen-header',
        specimens: [
          { label: 'default', node: <Masthead instant={Date.now()} /> },
          { label: 'date={false}', node: <Masthead instant={Date.now()} date={false} /> },
        ],
      },
      {
        name: 'NewsStage',
        block: 'news-stage',
        note: 'One news post at a time, or as a list with `layout` list. Auto-play is off here so the picture stays still; the dots and the swipe are the real ones.',
        specimens: [
          { label: 'three posts', node: <NewsStage items={NEWS} onOpen={noop} autoPlay={false} /> },
          {
            label: 'one post',
            node: <NewsStage items={NEWS.slice(0, 1)} onOpen={noop} autoPlay={false} />,
          },
          { label: 'layout list', node: <NewsStage items={NEWS} onOpen={noop} layout="list" /> },
        ],
      },
      {
        name: 'SpotlightBriefing',
        block: 'spotlight-briefing',
        note: 'Loads the newsletter archive on first render, so this entry makes a request.',
        specimens: [{ label: 'default', node: <SpotlightBriefing onOpenArchive={noop} /> }],
      },
      {
        name: 'SpotlightGraphic',
        block: 'spotlight-graphic',
        specimens: [
          { label: 'wide', node: <SpotlightGraphic graphic={spotlightGraphic} onShare={noop} /> },
          {
            label: 'tall',
            node: (
              <SpotlightGraphic
                graphic={{ ...spotlightGraphic, width: 1954, height: 2560 }}
                onShare={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'LocalSpotlight',
        block: 'local-spotlight',
        specimens: [
          { label: 'default', node: <LocalSpotlight issue={localSpotlightIssue} onPress={noop} /> },
        ],
      },
      {
        name: 'DossierStack',
        block: 'dossier-stack',
        specimens: [
          { label: '5 sheets', node: <DossierStack stack={DOSSIER_STACK} onPress={noop} /> },
          {
            label: '1 sheet',
            node: (
              <DossierStack
                stack={{ ...DOSSIER_STACK, sheets: DOSSIER_STACK.sheets.slice(0, 1) }}
                onPress={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'TimeStage',
        block: 'time-stage',
        feature: 'reader',
        specimens: [
          {
            label: 'midday',
            node: <TimeStage cards={timeCardsAtMinute(timeBlock, 12 * 60 + 30)} onOpen={noop} />,
          },
        ],
      },
      {
        name: 'ParticipateStage',
        block: 'participate-stage',
        feature: 'callouts',
        specimens: [
          {
            label: 'all kinds',
            node: <ParticipateStage cards={participateStage} onPress={noop} />,
          },
        ],
      },
      {
        name: 'EventCalendar',
        block: 'event-calendar',
        specimens: [
          {
            label: 'two months',
            node: <EventCalendar events={GALLERY_EVENTS} onRegister={noop} now={GALLERY_NOW} />,
          },
        ],
      },
      {
        name: 'MediathekReihe',
        block: 'mediathek-reihe',
        feature: 'video',
        note: 'Loads a video channel on first render, so this entry makes a request.',
        specimens: [{ label: 'default', node: <MediathekReihe onOpenMediathek={noop} /> }],
      },
      {
        name: 'BackstageTeaser',
        block: 'backstage-teaser',
        feature: 'diary',
        specimens: [
          {
            label: 'default',
            node: <BackstageTeaser onOpenDiary={noop} onOpenBackstage={noop} />,
          },
        ],
      },
      {
        name: 'CalloutTeaser',
        block: 'callout-teaser',
        pick: pick<Callout>('callouts', (callout) => (
          <CalloutTeaser callout={callout} onPress={noop} />
        )),
        feature: 'callouts',
        specimens: [
          {
            label: 'kind="crowdnewsroom"',
            node: <CalloutTeaser callout={CROWDNEWSROOM} onPress={noop} />,
          },
          { label: 'kind="survey"', node: <CalloutTeaser callout={SURVEY} onPress={noop} /> },
          {
            label: 'headed brief',
            node: <CalloutTeaser callout={CROWDNEWSROOM} onPress={noop} headed brief />,
          },
        ],
      },
      {
        name: 'EarlyAccessCard',
        block: 'early-access-card',
        feature: 'early-access',
        specimens: [
          { label: 'onPress', node: <EarlyAccessCard onPress={noop} /> },
          { label: 'without onPress', node: <EarlyAccessCard /> },
        ],
      },
      {
        name: 'ImpactFooter',
        block: 'impact-footer',
        specimens: [{ label: 'default', node: <ImpactFooter /> }],
      },
    ],
  },
  {
    folder: 'discover',
    entries: [
      {
        name: 'SearchEntry',
        block: 'search-entry',
        specimens: [{ label: 'default', node: <SearchEntry onPress={noop} /> }],
      },
      {
        name: 'TopicRail',
        block: 'topic-rail',
        specimens: [{ label: 'default', node: <TopicRail onOpenTopic={noop} /> }],
      },
      {
        name: 'TopicAccordion',
        block: 'topic-accordion',
        specimens: [
          {
            label: 'default',
            node: <TopicAccordion groups={topicGroups.slice(0, 3)} onOpen={noop} />,
          },
        ],
      },
      {
        name: 'LinkList',
        block: 'link-list',
        specimens: [
          {
            label: 'with legal footer',
            node: <LinkList items={moreLinks.slice(0, 3)} footer={legalLinks} onOpen={noop} />,
          },
        ],
      },
      {
        name: 'ProjectRow',
        block: 'project-directory',
        specimens: [
          {
            label: 'default',
            node: <ProjectRow project={PROJECT} external={false} onPress={noop} />,
          },
        ],
      },
      {
        name: 'SampleHitRow',
        note: 'One row per kind, which is what picks the icon.',
        specimens: [
          ...SAMPLE_HITS.map((hit) => ({
            label: `kind="${hit.kind}"`,
            node: <SampleHitRow hit={hit} onPress={noop} />,
          })),
          {
            label: 'without onPress, so no chevron and no link role',
            node: <SampleHitRow hit={SAMPLE_HITS[0]} />,
          },
        ],
      },
    ],
  },
  {
    folder: 'media',
    entries: [
      {
        name: 'LiveBanner',
        block: 'live-radio-banner',
        note: 'Asks the station what is on air, so this entry makes a request.',
        specimens: [
          { label: 'default subtitle', node: <LiveBanner /> },
          { label: 'subtitle', node: <LiveBanner subtitle="Sondersendung aus Bottrop" /> },
          {
            // The case the component's one-line declaration is about: a stream
            // announces titles nobody chose, and this is one the station really
            // sent. It is here rather than in prose because the line is the only
            // place in the app where the text is neither ours nor a person's.
            label: 'subtitle, a title with no break in it',
            node: <LiveBanner subtitle="20260901_Gamescom_Laberpocast_Sophie_Amelie" />,
          },
        ],
      },
      {
        name: 'MediaCard',
        block: 'gespraech-rail',
        specimens: [
          {
            label: 'default',
            node: (
              <View style={{ width: sizes.railCardMedia }}>
                <MediaCard video={VIDEO} onPress={noop} />
              </View>
            ),
          },
          {
            label: 'clip',
            node: <MediaCard video={VIDEO_SHORT} onPress={noop} clip />,
          },
          {
            label: 'tile',
            node: <MediaCard video={VIDEO} onPress={noop} tile />,
          },
        ],
      },
      {
        name: 'ClipPage',
        block: 'clip-feed',
        specimens: [
          {
            label: 'first, sound off',
            node: (
              <View style={{ width: 280 }}>
                <ClipPage
                  video={VIDEO_SHORT}
                  height={500}
                  playing={false}
                  muted
                  first
                  onToggleMute={noop}
                  onFullscreen={noop}
                  onShare={noop}
                />
              </View>
            ),
          },
          {
            label: 'sound on, play mark',
            node: (
              <View style={{ width: 280 }}>
                <ClipPage
                  video={VIDEO_SHORT}
                  height={500}
                  playing={false}
                  muted={false}
                  showPlay
                  onPlay={noop}
                  onToggleMute={noop}
                  onFullscreen={noop}
                  onShare={noop}
                />
              </View>
            ),
          },
        ],
      },
      {
        name: 'SeriesTile',
        block: 'podcast-rail',
        pick: pick<PodcastSeries>('podcasts', (series) => (
          <SeriesTile series={series} onPress={noop} />
        )),
        specimens: [{ label: 'default', node: <SeriesTile series={SERIES} onPress={noop} /> }],
      },
      {
        name: 'ListenCard',
        block: 'listen-rail',
        specimens: [
          {
            label: 'default',
            node: (
              <ListenCard
                episodeId={SERIES.episodes[0].id}
                title={SERIES.episodes[0].title}
                onPlay={noop}
                queueTrack={{
                  title: SERIES.episodes[0].title,
                  url: SERIES.episodes[0].audio,
                  episodeId: SERIES.episodes[0].id,
                }}
              />
            ),
          },
        ],
      },
      {
        name: 'QueueButton',
        specimens: [
          {
            label: 'beside a play pill',
            node: (
              <QueueButton
                episodeId={SERIES.episodes[0].id}
                title={SERIES.episodes[0].title}
                track={{
                  title: SERIES.episodes[0].title,
                  url: SERIES.episodes[0].audio,
                  episodeId: SERIES.episodes[0].id,
                }}
              />
            ),
          },
        ],
      },
      {
        name: 'FollowShowButton',
        specimens: [
          {
            label: 'on the page',
            node: <FollowShowButton seriesId={SERIES.id} title={SERIES.title} />,
          },
          {
            label: 'on a show colour',
            node: <FollowShowButton seriesId={SERIES.id} title={SERIES.title} onColour />,
          },
        ],
      },
      {
        name: 'PodcastShow',
        block: 'podcast-shows',
        specimens: [
          { label: 'default', node: <PodcastShow series={SERIES} onPlay={noop} onOpen={noop} /> },
        ],
      },
      {
        name: 'EpisodeRow',
        block: 'bonus-audio-list',
        specimens: [
          {
            label: 'default',
            node: (
              <EpisodeRow
                episodeId="gallery-ep-1"
                title="Pausenbrot, Folge 214"
                meta="12. August · 8 Min"
                onPress={noop}
              />
            ),
          },
          {
            label: 'club',
            node: (
              <EpisodeRow
                episodeId="gallery-ep-2"
                title="Nur für Mitglieder mit Beitrag"
                meta="3. August · 22 Min"
                club
                onPress={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'VideoFrame',
        note: 'A foreign embed: an iframe on web, a WebView on native. This entry loads YouTube.',
        specimens: [
          {
            label: 'uri',
            height: 200,
            ownSurface: true,
            node: <VideoFrame uri={EMBED_URI} className="flex-1" />,
          },
        ],
      },
    ],
  },
  {
    folder: 'participate',
    entries: [
      {
        name: 'CalloutCard',
        block: 'callout-list',
        pick: pick<Callout>('callouts', (callout) => (
          <CalloutCard callout={callout} onPress={noop} />
        )),
        feature: 'callouts',
        specimens: [
          {
            label: 'kind="crowdnewsroom"',
            node: <CalloutCard callout={CROWDNEWSROOM} onPress={noop} />,
          },
          { label: 'kind="survey"', node: <CalloutCard callout={SURVEY} onPress={noop} /> },
        ],
      },
      {
        name: 'ClaimStatusTag',
        pick: pick<Claim>('claims', (claim) => <ClaimStatusTag claim={claim} />),
        feature: 'faktenforum',
        specimens: CLAIMS.map((claim) => ({
          label: `status="${claim.status}"`,
          node: <ClaimStatusTag claim={claim} />,
        })),
      },
      {
        name: 'RatingTag',
        feature: 'video',
        specimens: (['falsch', 'fehlender-kontext', 'richtig'] as const).map((rating) => ({
          label: `rating="${rating}"`,
          node: <RatingTag rating={rating} />,
        })),
      },
      {
        name: 'FormField',
        note: 'One field per component type in the callout schema. Nothing here submits.',
        specimens: FORM_FIELDS.map((component) => ({
          label: `type="${component.type}"`,
          node: (
            <FormField
              component={component}
              choice={component.type === 'radio' ? ['taeglich'] : []}
              text={component.type === 'textarea' ? 'Mehr Lokales.' : ''}
              fileAttached={false}
              onSelect={noop}
              onText={noop}
              onToggleFile={noop}
            />
          ),
        })),
      },
    ],
  },
  {
    folder: 'player',
    entries: [
      {
        name: 'ProgressBar',
        specimens: [
          {
            label: 'at the start',
            node: <ProgressBar positionSec={0} durationSec={600} onSeek={noop} />,
          },
          {
            label: 'part way through',
            node: <ProgressBar positionSec={252} durationSec={600} onSeek={noop} />,
          },
          {
            label: 'durationSec={0}, before anything is known',
            node: <ProgressBar positionSec={0} durationSec={0} onSeek={noop} />,
          },
        ],
      },
      {
        name: 'PlayerCover',
        specimens: [
          { label: 'playing, no artwork', node: <PlayerCover playing live={false} /> },
          { label: 'paused, no artwork', node: <PlayerCover playing={false} live={false} /> },
        ],
      },
      {
        name: 'SkipButton',
        specimens: [
          {
            label: 'back',
            node: (
              <SkipButton
                direction="back"
                seconds={15}
                label="Back 15 seconds"
                onPress={noop}
                color="#333333"
              />
            ),
          },
          {
            label: 'forward',
            node: (
              <SkipButton
                direction="forward"
                seconds={15}
                label="Forward 15 seconds"
                onPress={noop}
                color="#333333"
              />
            ),
          },
        ],
      },
      {
        name: 'MiniPlayer',
        note: 'A floating glass card. Draws nothing unless something is playing, so an empty box here is correct.',
        specimens: [
          { label: 'default', node: <MiniPlayer /> },
          { label: 'compact (rail)', node: <MiniPlayer compact /> },
        ],
      },
      {
        name: 'UpNext',
        note: 'A sheet over the player: it reads the listening queue and draws nothing until it is opened.',
        specimens: [{ label: 'open, empty queue', node: <UpNext visible onClose={noop} /> }],
      },
      {
        name: 'SpeedMenu',
        note: 'A menu of the six playback speeds with a check on the current one; it draws nothing until it is opened.',
        specimens: [
          {
            label: 'open, normal speed',
            node: <SpeedMenu visible speed={1} onSelect={noop} onClose={noop} />,
          },
        ],
      },
    ],
  },
  {
    folder: 'profile',
    entries: [
      {
        name: 'ClubCard',
        block: 'profile-club-card',
        specimens: [
          {
            label: 'with memberSince',
            node: (
              <ClubCard
                name="Alex Beispiel"
                tierLabel="Mitglied mit Beitrag"
                memberSince="2026-03-04T09:12:00.000Z"
              />
            ),
          },
          {
            label: 'memberSince={null}',
            node: <ClubCard name="Alex Beispiel" tierLabel="Testphase" memberSince={null} />,
          },
        ],
      },
      {
        name: 'NavCard',
        block: 'profile-area',
        specimens: [
          {
            label: 'default',
            node: (
              <NavCard
                icon="bookmark-outline"
                title="Gespeichert"
                subtitle="Artikel für später"
                onPress={noop}
              />
            ),
          },
          {
            label: 'club',
            node: (
              <NavCard
                icon="ticket-outline"
                title="Backstage"
                subtitle="Nur für Mitglieder"
                club
                onPress={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'GroupList',
        block: 'settings-group',
        specimens: [
          {
            label: 'chevron, value, external',
            node: (
              <GroupList
                heading="Gemerkt"
                hint="Ein Hinweis unter der Liste."
                rows={[
                  { id: 'a', label: 'Beiträge', value: '3', onPress: noop },
                  { id: 'b', label: 'Impressum', trailing: 'external', onPress: noop },
                ]}
              />
            ),
          },
          {
            label: 'switch, danger',
            node: (
              <GroupList
                heading="Mitteilungen"
                rows={[
                  { id: 'a', label: 'Eilmeldungen', trailing: 'switch', on: true, onToggle: noop },
                  { id: 'b', label: 'Abmelden', trailing: 'none', danger: true, onPress: noop },
                ]}
              />
            ),
          },
        ],
      },
      {
        name: 'AppSwitch',
        specimens: [
          { label: 'off', node: <AppSwitch value={false} onValueChange={noop} label="Aus" /> },
          { label: 'on', node: <AppSwitch value onValueChange={noop} label="An" /> },
        ],
      },
      {
        name: 'SettingRow',
        block: 'profile-newsletter',
        note: 'The switch reads two different props for its thumb on web; see TROUBLESHOOTING.md.',
        specimens: [
          {
            label: 'value={false}',
            node: <SettingRow label="Push-Nachrichten" value={false} onValueChange={noop} />,
          },
          {
            label: 'value with description',
            node: (
              <SettingRow
                label="Spotlight"
                description="Der Newsletter, jeden Freitag."
                value
                onValueChange={noop}
              />
            ),
          },
        ],
      },
    ],
  },
  {
    folder: 'reader',
    entries: [
      {
        name: 'ReaderView',
        note: 'A sandboxed document: an iframe on web, a WebView on native.',
        specimens: [
          {
            label: 'html',
            height: 220,
            ownSurface: true,
            node: <ReaderView html={READER_HTML} onNavigate={block} onScroll={noop} />,
          },
        ],
      },
    ],
  },
  {
    folder: 'dossier',
    entries: [
      {
        name: 'DossierHero',
        note: 'The top of a dossier page: picture, title, the two pills and the summary on black.',
        specimens: [
          {
            label: 'followed, with summary',
            ownSurface: true,
            node: (
              <DossierHero
                kicker={DOSSIER_STACK.kicker}
                title={DOSSIER_STACK.title}
                cover={DOSSIER_STACK.cover}
                updatedAt={DOSSIER_STACK.updatedAt}
                count={DOSSIER_STACK.count}
                summary="Hier findest du Hintergründe, Argumente und den Stand der Debatte."
                followed
                onFollow={noop}
                onShare={noop}
              />
            ),
          },
          {
            label: 'not followed, no summary',
            ownSurface: true,
            node: (
              <DossierHero
                kicker={DOSSIER_STACK.kicker}
                title={DOSSIER_STACK.title}
                cover={null}
                updatedAt={DOSSIER_STACK.updatedAt}
                count={DOSSIER_STACK.count}
                followed={false}
                onFollow={noop}
                onShare={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'DossierBento',
        note: 'The three newest pieces: one wide card, two beside each other. A piece without a picture is a plain card.',
        specimens: [
          {
            label: 'three pieces',
            node: <DossierBento items={[ARTICLE, ARTICLE_BARE, FACTCHECKS[0]!]} onPress={noop} />,
          },
        ],
      },
      {
        name: 'DossierScopeBar',
        note: 'The glass control that switches the dossiers screen between all and followed.',
        specimens: [{ label: 'all', node: <DossierScopeBar value="all" onChange={noop} /> }],
      },
      {
        name: 'DossierStatus',
        note: 'Under a followed dossier: what is new, and that it is followed.',
        specimens: [
          { label: 'new pieces', node: <DossierStatus updatedAt={DOSSIER_STACK.updatedAt} /> },
        ],
      },
      {
        name: 'DossierFollowedEmpty',
        note: 'What the followed list says when nothing is followed.',
        specimens: [{ label: 'empty list', node: <DossierFollowedEmpty /> }],
      },
      {
        name: 'DossierKindBar',
        note: 'The glass segments beside the back button.',
        specimens: [
          {
            label: 'research and fact checks',
            node: (
              <DossierKindBar kinds={['research', 'factcheck']} value="overview" onChange={noop} />
            ),
          },
        ],
      },
    ],
  },
  {
    folder: 'gate',
    entries: [
      {
        name: 'LoginGate',
        note: 'The door, which the root layout draws instead of the router. Boxed here.',
        specimens: [{ label: 'signed out', height: 420, ownSurface: true, node: <LoginGate /> }],
      },
    ],
  },
  {
    folder: 'recovery',
    entries: [
      {
        name: 'RecoveryScreen',
        // The only place anybody looks at this screen on purpose. In the app it
        // appears when a render has already failed, so nobody chooses to see it and
        // nobody notices when it drifts out of the scheme.
        note: 'What the error boundary shows. The app draws it only after a render failed.',
        specimens: [
          {
            label: 'a thrown Error',
            height: 460,
            ownSurface: true,
            node: (
              <RecoveryScreen
                detail="TypeError: Cannot read properties of undefined"
                onRetry={noop}
              />
            ),
          },
          {
            // The bounded case the screen's own markup is about: four lines, then
            // the retry button has to stay on screen.
            label: 'a message longer than the box',
            height: 460,
            ownSurface: true,
            node: <RecoveryScreen detail={LONG_ERROR} onRetry={noop} />,
          },
        ],
      },
    ],
  },
  {
    folder: 'sudoku',
    entries: [
      {
        name: 'SudokuCard',
        block: 'sudoku-card',
        feature: 'sudoku',
        specimens: [
          {
            label: 'state.kind="new"',
            node: (
              <SudokuCard
                givens={SUDOKU.givens}
                values={SUDOKU.givens}
                state={{ kind: 'new' }}
                onPress={noop}
              />
            ),
          },
          {
            label: 'state.kind="playing"',
            node: (
              <SudokuCard
                givens={SUDOKU.givens}
                values={SUDOKU_PLAYED.values}
                state={{ kind: 'playing', time: '4:12' }}
                onPress={noop}
              />
            ),
          },
          {
            label: 'state.kind="solved"',
            node: (
              <SudokuCard
                givens={SUDOKU.givens}
                values={SUDOKU.solution}
                state={{ kind: 'solved', points: 2364, time: '7:48' }}
                onPress={noop}
              />
            ),
          },
        ],
      },
      {
        name: 'SudokuBoard',
        feature: 'sudoku',
        specimens: [
          {
            label: 'onSelect, selected, notes, wrong',
            node: (
              <SudokuBoard
                givens={SUDOKU.givens}
                values={SUDOKU_PLAYED.values}
                notes={SUDOKU_PLAYED.notes}
                wrong={SUDOKU_PLAYED.wrong}
                selected={SUDOKU_PLAYED.selected}
                onSelect={noop}
              />
            ),
          },
          {
            label: 'compact',
            node: <SudokuBoard givens={SUDOKU.givens} values={SUDOKU.givens} compact />,
          },
        ],
      },
      {
        name: 'NumberPad',
        feature: 'sudoku',
        specimens: [
          {
            label: 'placed',
            node: <NumberPad placed={[0, 9, 4, 6, 9, 2, 5, 7, 3, 8]} onDigit={noop} />,
          },
          {
            label: 'disabled',
            node: <NumberPad placed={[0, 9, 4, 6, 9, 2, 5, 7, 3, 8]} onDigit={noop} disabled />,
          },
        ],
      },
    ],
  },
  {
    folder: 'keyboard',
    entries: [
      {
        name: 'KeyboardAvoiding',
        // There is nothing to look at, and that is worth an entry rather than an
        // exception: the gallery draws its specimens with no keyboard open, and
        // everything this component does happens while one is. The note points at
        // where the argument is written down instead.
        note: 'A layout wrapper with no appearance of its own: it pads its bottom while a software keyboard is open, which no still picture can show. The component file carries the reasoning.',
        specimens: [
          {
            label: 'around a box',
            node: <KeyboardAvoiding>{filler('KeyboardAvoiding')}</KeyboardAvoiding>,
          },
        ],
      },
    ],
  },
] as const satisfies readonly Folder[];

/**
 * **Nothing is forgotten, and it is a compile error rather than a test.**
 *
 * Three claims, each written as a type parameter whose DEFAULT must be `never`.
 * When one is not, TypeScript reports the offending address by name on the line
 * of the claim it broke — which is the point: the failure has to say which rule
 * broke and about what, or it is a red build somebody widens.
 *
 * `ComponentId` is generated from `src/components` by
 * `scripts/generate-component-ids.mjs`, so the closed set these are checked
 * against is the folder itself rather than a list anybody maintains. Forgetting
 * to regenerate it is the one hole left, and it is the drift check in
 * `__tests__/gallery-catalogue.test.ts` (ADR 0031, mechanism 2).
 *
 * What none of them can see: a component listed TWICE, which a union of
 * addresses silently folds into one, and every fact about `src/components` that
 * is not the set of addresses. Those stay in the test, and it says so at itself.
 */
type EveryComponentHasAnEntry<Missing extends never = Exclude<MustBeListed, IdsOf<typeof LISTED>>> =
  Missing;
/** Catches a deleted component, a renamed one, and an entry under the wrong folder. */
type EveryEntryHasAComponent<Stale extends never = Exclude<IdsOf<typeof LISTED>, ComponentId>> =
  Stale;
/** An excuse for a component that now has an entry is a leftover, not a rule. */
type NoExcusedComponentIsListed<
  Both extends never = Extract<IdsOf<typeof LISTED>, DrawnUnderScreenHeader>,
> = Both;

/**
 * The catalogue the gallery and the workbench read.
 *
 * Spread rather than aliased: `LISTED` is a readonly tuple and both readers type
 * against `Folder[]` — `Gallery.tsx`'s `shown()` returns one. The copy is twelve
 * references at module scope and buys the literal types above.
 */
export const CATALOGUE: Folder[] = [...LISTED];

/**
 * Exported so that the three claims above are not dead code.
 *
 * They are proofs rather than types anybody uses, and oxlint's `no-unused-vars`
 * is an ERROR on an unreferenced type alias — so without this line the check that
 * makes the catalogue complete is itself the thing a lint fix deletes. Nothing
 * imports them, and nothing should.
 */
export type { EveryComponentHasAnEntry, EveryEntryHasAComponent, NoExcusedComponentIsListed };
