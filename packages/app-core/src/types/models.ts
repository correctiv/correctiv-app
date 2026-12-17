import type { FactcheckRating } from '../articles/types';

export type FeedKey =
  | 'recherchen'
  | 'faktencheck'
  | 'klima'
  | 'schweiz'
  | 'lokal'
  | 'salon5'
  /** Category feed is currently empty upstream — usable as a teaser only. */
  | 'europe';

export interface FeedItem {
  /** guid from the feed */
  id: string;
  feed: FeedKey;
  title: string;
  url: string;
  teaser: string;
  /**
   * From <dc:creator>, singular on purpose. The Expo app modelled this as
   * `authors: string[]` on the assumption that co-bylines produce several
   * elements. Checked against 200 live items (main feed + faktencheck): all 200
   * carry exactly one <dc:creator>, and none of those values is a composite
   * ("A und B", "A, B"). The array was speculative, so this stays a string —
   * see the note in lib/rss-parse.ts before changing it back.
   */
  author?: string;
  /** ISO-8601 */
  publishedAt: string;
  categories: string[];
  /**
   * The lead image. RSS carries none, so on that path this is filled in later;
   * the REST path (`services/wp.service.ts`) brings it in the same response.
   */
  imageUrl?: string | null;
  /**
   * Reading time in minutes, as correctiv.org prints it.
   *
   * Absent on the RSS path, which knows nothing about it. It is here because the
   * alternative was measurably worse: `ArticleHero` fetched the entire article
   * page per lead item — about 115 KB — for this one number, and in a browser that
   * request is blocked outright, so the hero's byline lost its reading time on the
   * web target and logged a CORS error while doing it. Found by opening the export
   * in a browser, which is the only place it shows.
   */
  readingMinutes?: number;
  /** The verdict of a fact check, from the REST path; the RSS path carries none. */
  rating?: FactcheckRating;
}

/**
 * The article model lives in `articles/types.ts` — it used to be a second,
 * differently-cut `ArticleDetail` here. Re-exported so `types/models` stays the
 * one place to look for "what shape is a thing in this app".
 */
export type { Article, FactcheckRating } from '../articles/types';

/** The media library's channels. See MEDIA_SOURCE for which platform each streams from. */
export type MediaChannel = 'gespraech' | 'funfacts' | 'hauptkanal' | 'clips';

export interface VideoProvider {
  label: string;
  /** A brand the app has an icon for, such as `youtube`. An unknown key draws no icon. */
  icon?: string;
}

export interface Video {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
  description?: string;
  /** Which channel this came from — the feed itself does not say. */
  channel?: MediaChannel;
  /** Source platform — drives playback (native PeerTube player vs YouTube WebView). */
  source?: 'youtube' | 'peertube';
  /**
   * Where the video is hosted, as the reader sees it: a label and an optional brand key for
   * the icon. Absent means the source is not named. Unlike `source`, which drives playback,
   * this is display only, so a video from another host needs no change in the components.
   */
  provider?: VideoProvider;
  /** Duration in seconds (PeerTube only — YouTube Atom feed has none). */
  durationSec?: number;
  /** View count (PeerTube only). */
  views?: number;
  /**
   * The picture's width over its height, where the source says: PeerTube answers it for
   * every video, and a YouTube feed says it only by addressing a Short as one (9:16).
   * Absent means the landscape video every source assumed before.
   */
  aspectRatio?: number;
  /** HLS master playlist for the native player (PeerTube; set on detail fetch). */
  hlsMasterUrl?: string;
}

export interface AudioTrack {
  kind: 'radio' | 'episode';
  title: string;
  subtitle?: string;
  artworkUrl?: string;
  url: string;
  episodeId?: string;
  /** The page the player's share button sends; without one the button is hidden. */
  shareUrl?: string;
}

// --- the account, and what it is entitled to ------------------------------------

/**
 * The membership tiers the scope names: a 0 € membership that is the website's
 * login wall, a paid one, and "Soli" above it. The amount is deliberately NOT here.
 * A trial reduces the contribution to 0 € for a month and keeps the paid tier, so a
 * tier read off an amount would lock out exactly the people being courted.
 */
export type MembershipTier = 'free' | 'paid' | 'soli';

/**
 * Why an account has the app. `paid` is the ordinary case; `local-bundle` is a
 * local-newsletter subscription that includes the app without being an app
 * membership; `trial` is a paid tier at a reduced contribution, with an end date.
 */
export type EntitlementSource = 'paid' | 'local-bundle' | 'trial';

/**
 * What the membership system answers at sign-in, and the only thing the app's door
 * reads. Server-decided end to end: the app respects `appAccess`, it never derives
 * it, because the rules behind it (trials, bundles, a contribution set to 0 € for a
 * month) live in beabee and change without an app release.
 */
export interface Entitlement {
  tier: MembershipTier;
  /** Whether this membership includes the app. */
  appAccess: boolean;
  /** Why it does; null when it does not. */
  source: EntitlementSource | null;
  /** ISO timestamp after which the entitlement lapses; null for open-ended. */
  validUntil: string | null;
  /**
   * The local newsletters this account pays for, the second access level. Printed
   * verbatim on the profile, so these are the areas' names as the membership system
   * labels them, not ids. Nothing selects content by them yet.
   */
  localAreas: string[];
  /**
   * When the membership started, ISO-8601, or null when the membership system did
   * not say.
   *
   * Here rather than in a slice of its own because it is an answer, not a setting:
   * beabee knows the date, the app only prints it. It used to live in `membership`
   * beside a contribution the app simulated, and that slice is gone with
   * [ADR 0020](../../../../adr/0020-no-contribution-in-the-app.md).
   *
   * Nullable for a reason that is already on devices: `session` persists the
   * entitlement as it was answered, and every entitlement stored before this field
   * existed has none. `refreshEntitlement` re-dispatches the held answer rather than
   * rebuilding it, so such an entitlement stays as it is until the next sign-in. The
   * profile prints the tier without a date in that case, and the type says so rather
   * than promising a string that hydration cannot keep.
   */
  memberSince: string | null;
}

/** Who is signed in. The same account as on correctiv.org. */
export interface Account {
  email: string;
  name: string;
}

/** What a dossier's articles are, as far as the data says so. */
export type DossierKind = 'research' | 'factcheck';

/**
 * One dossier as its teaser draws it: the newest article's picture on top, the pictures of
 * the next newest behind it, and what the line under the title says.
 */
export interface DossierStack {
  /** The id of the definition in `data/dossiers.ts`. */
  id: string;
  title: string;
  kicker: string;
  /** The newest article's picture, or `null` when it has none. */
  cover: string | null;
  /** The pictures of the next newest articles, newest first, at most five. */
  sheets: string[];
  /** ISO-8601, the newest article's date. */
  updatedAt: string;
  /** Every article under the dossier's term, not only the ones read for the teaser. */
  count: number;
  kinds: DossierKind[];
}
