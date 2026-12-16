/**
 * The local Spotlight newsletter of one city: the issue the Aktuell screen leads with.
 *
 * SAMPLE. The archive the app reads (`data/spotlight.ts`) holds the national newsletter
 * only, and no local edition is published as a feed yet, so there is nothing to ask for
 * "the newest issue for this reader's area". One issue is written out here, in the shape
 * the national archive uses, so that the block and its tap target can be built and judged.
 * When a local edition has an endpoint, the loader reads it and this file goes.
 */

import type { SpotlightIssue } from './spotlight';

/** One local issue, with the city it is for and the subject line over its title. */
export interface LocalSpotlightIssue extends SpotlightIssue {
  /** The city the edition is written for; it is the mark's second word. */
  city: string;
  /** The subject area, over the title. */
  kicker: string;
}

export const localSpotlightIssue: LocalSpotlightIssue = {
  id: 'local-ge-sample',
  city: 'Gelsenkirchen',
  kicker: 'Bildung',
  date: '2026-11-23T06:00:00.000Z',
  subject: 'Realschule trotz anderer Empfehlung',
  teaser:
    'Die geplante Schule am Junkerweg soll eine Realschule werden. Was das für Kinder bedeutet, die mit anderer Empfehlung kommen.',
  url: 'https://correctiv.org/spotlight-newsletter/',
  imageUrl: 'https://correctiv.org/wp-content/uploads/2026/08/113018943-scaled.jpg',
};
