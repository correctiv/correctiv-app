/**
 * What each block IS — the family it belongs to — declared where the blocks are written.
 *
 * [ADR 0073](../../../../../adr/0073-every-screen-takes-every-block-and-a-block-declares-its-category.md)
 * §1 replaced the table this file used to hold. Until then every block named the screens
 * it was allowed on, `MODULE_SCREENS`, and the palette offered a screen what that table
 * let it offer: Home could not be given the Mediathek's live radio because a row in a
 * table said so. The newsroom's answer is that every block may be placed on every
 * configurable screen, so the table is gone rather than grown.
 *
 * ## What is left, and why each half is here
 *
 * **A category** (§2), because a palette of thirty-two blocks is a list nobody reads.
 * It is the app's vocabulary, like the id and the settings, so it is declared here and
 * carried into the core by `scripts/generate-home-settings.mjs`; the WORDS for it are the
 * workbench's, in `apps/workbench/src/preview/home/document.ts`, which is ADR 0054 §3
 * unchanged — the app declares what a thing is, the workbench says what it is called.
 *
 * **And nothing else.** §3 kept one exception, `SCREEN_BOUND_BLOCKS`: four blocks each
 * printed one screen's name, and "Mediathek" at the top of Home would have been a heading
 * that lies about where the reader is. ADR 0075 §6 replaced all four with `screen-header`,
 * which prints the title of whatever screen it is on and therefore cannot lie, so the
 * table and the parser's refusal under it are gone and §1 holds with no exception left.
 *
 * This file is also the app's roll-call of blocks: `MODULE_CATEGORIES` has an entry per
 * block, asserted against `modules.tsx` in both directions by
 * `__tests__/home-layout.test.tsx`, which is what ADR 0054 §2 bought and this record
 * keeps.
 *
 * ## Why it is a file of its own, beside `settings.ts` rather than inside it
 *
 * `settings.ts` gives the reason about itself: a declaration a generator reads by
 * importing it must hold no React and import nothing at a path Node cannot resolve. This
 * file imports one type and nothing else, which is what keeps that door open.
 */

import type { BlockCategory } from '@correctiv/app-core/lib/block-category';
import type { DataSourceId } from '@correctiv/app-core/features/sources';

/**
 * Block name, as the document writes it, to the family it belongs to.
 *
 * Keyed by a string for the reason `settings.ts` gives: typing it against `HOME_MODULES`
 * would mean importing that file and the React Native tree under it.
 *
 * One category per block and never a list. A block in two families is a block whose
 * tab a person has to guess at, and the question the picker answers is "where do I look
 * for the video row", which has one answer or it is not worth asking. Where a block could
 * honestly go in two, the one it is filed under is the one somebody arranging a screen
 * would reach for first: the fact-check rail is a `faktencheck` before it is a feed, the
 * tip card is the fact-check desk's line before it is a way to take part.
 *
 * The order here is the order the picker draws within a category, and the order of the
 * categories themselves is `BLOCK_CATEGORIES` in the core.
 */
export const MODULE_CATEGORIES: Readonly<Record<string, BlockCategory>> = {
  'screen-header': 'struktur',
  'feed-status': 'struktur',
  'search-entry': 'struktur',
  'impact-footer': 'struktur',
  'screen-link': 'struktur',
  'link-list': 'struktur',
  'topic-accordion': 'struktur',

  'article-hero': 'recherche',
  'latest-research': 'recherche',
  'news-stage': 'recherche',
  'time-stage': 'recherche',
  'spotlight-briefing': 'recherche',
  'local-spotlight': 'recherche',
  'spotlight-graphic': 'recherche',
  'topic-rail': 'recherche',
  'project-directory': 'recherche',
  'dossier-stack': 'recherche',

  'faktencheck-rail': 'faktencheck',
  'faktenforum-card': 'faktencheck',
  'tip-card': 'faktencheck',

  'mediathek-reihe': 'medien',
  'live-radio-banner': 'medien',
  'podcast-rail': 'medien',
  'listen-rail': 'medien',
  'podcast-shows': 'medien',
  'gespraech-rail': 'medien',
  'funfacts-rail': 'medien',
  'clip-rail': 'medien',
  'clip-feed': 'medien',
  'youtube-rail': 'medien',
  'bonus-audio-list': 'medien',

  'callout-teaser': 'mitmachen',
  'callout-list': 'mitmachen',
  'participate-stage': 'mitmachen',
  'event-calendar': 'mitmachen',
  'atlas-card': 'mitmachen',
  'community-note': 'mitmachen',
  'sudoku-card': 'mitmachen',

  'early-access-card': 'club',
  'backstage-teaser': 'club',
  'profile-club-card': 'club',
  'profile-membership': 'club',
  'profile-impact': 'club',
  'profile-area': 'club',
  'profile-newsletter': 'club',
  'settings-group': 'club',
};

/**
 * Block name to the data sources it shows, by the id the source inventory gives them.
 *
 * Every block has an entry, and `[]` is an answer: a block that draws only the app's own
 * words and controls reads nothing. The workbench marks a block whose list holds a
 * `sample` source, so a new demo block cannot reach a newsroom unmarked;
 * `__tests__/home-layout.test.tsx` fails for a block without an entry.
 *
 * Offline floors and seeds that only stand in while a live source is down are left out:
 * the block is then live, and marking it would cry wolf.
 */
export const MODULE_SOURCES: Readonly<Record<string, readonly DataSourceId[]>> = {
  'screen-header': [],
  'feed-status': ['articles'],
  'search-entry': [],
  'impact-footer': [],
  'screen-link': [],
  'link-list': ['more-links'],
  'topic-accordion': ['topic-groups'],

  'article-hero': ['articles'],
  'latest-research': ['articles'],
  'news-stage': ['articles'],
  'spotlight-briefing': ['newsletter'],
  'local-spotlight': ['local-spotlight'],
  'spotlight-graphic': ['newsletter'],
  'topic-rail': [],
  'project-directory': ['projects'],
  'dossier-stack': ['dossiers'],

  'faktencheck-rail': ['articles', 'factcheck-ratings'],
  'faktenforum-card': ['claims'],
  'tip-card': [],

  'mediathek-reihe': ['peertube'],
  'live-radio-banner': ['radio'],
  'podcast-rail': ['podcasts'],
  'listen-rail': ['podcasts'],
  'podcast-shows': ['podcasts'],
  'gespraech-rail': ['youtube'],
  'funfacts-rail': ['peertube'],
  'clip-rail': ['youtube'],
  'time-stage': ['time-blocks', 'podcasts'],
  'clip-feed': ['youtube'],
  'youtube-rail': ['youtube'],
  'bonus-audio-list': ['backstage'],

  'callout-teaser': ['callouts'],
  'callout-list': ['callouts'],
  'participate-stage': ['participate-stage'],
  'event-calendar': ['events-sample'],
  'atlas-card': ['abriss-atlas'],
  'community-note': [],
  'sudoku-card': [],

  'early-access-card': [],
  'backstage-teaser': ['backstage'],
  'profile-club-card': [],
  'profile-membership': [],
  'profile-impact': ['articles'],
  'profile-area': ['quartalsbericht'],
  'profile-newsletter': [],
  'settings-group': ['account-groups'],
};
