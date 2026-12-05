import { callouts, type Callout } from './callouts';

/**
 * The cards of the participation stage: one per way to take part, side by side.
 *
 * Three of the five kinds are entry points the app already has (the open callouts,
 * the Faktenforum, the donation page) and need no content of their own beyond a picture.
 * Petitions and polls have no source yet, so the two entries below are SAMPLES in the shape
 * a source would fill: a petition names its cause and whether it still runs, a poll its
 * leading answer and that answer's share.
 */
export type ParticipateCard =
  | {
      readonly kind: 'callout';
      /** The callout this card opens, by its slug in `callouts.ts`. */
      readonly slug: string;
      /** A CrowdNewsroom asks for evidence, a survey for an opinion; the label says which. */
      readonly ask: Callout['kind'];
      readonly title: string;
      readonly image: string | null;
    }
  | {
      readonly kind: 'petition';
      readonly id: string;
      /** The cause, set large on the card's accent field. */
      readonly topic: string;
      readonly title: string;
      readonly status: 'running' | 'ended';
      readonly url: string;
    }
  | {
      readonly kind: 'poll';
      readonly id: string;
      /** The question, as the card's title. */
      readonly title: string;
      /** The answer most readers gave, and its share between 0 and 1. */
      readonly answer: string;
      readonly share: number;
      readonly url: string;
    }
  | { readonly kind: 'faktenforum'; readonly image: string | null }
  | { readonly kind: 'donate'; readonly image: string | null; readonly url: string };

/** Where the donation card leads: out of the app, and never a payment in it (ADR 0020). */
export const DONATE_URL = 'https://correctiv.org/unterstuetzen/';

/** Every open callout, CrowdNewsrooms first: they are what the stage leads with. */
function openCallouts(): ParticipateCard[] {
  const open = callouts.filter((entry) => entry.status === 'open');
  return [
    ...open.filter((entry) => entry.kind === 'crowdnewsroom'),
    ...open.filter((entry) => entry.kind !== 'crowdnewsroom'),
  ].map((entry) => ({
    kind: 'callout',
    slug: entry.slug,
    ask: entry.kind,
    title: entry.title,
    image: entry.image,
  }));
}

const SAMPLES: readonly ParticipateCard[] = [
  {
    kind: 'petition',
    id: 'sample-pressefreiheit',
    topic: 'Pressefreiheit',
    title: 'Meine Nachrichten schützen: Bundesregierung muss Versprechen halten',
    status: 'running',
    url: 'https://correctiv.org/?s=Pressefreiheit',
  },
  {
    kind: 'poll',
    id: 'sample-maskendeals',
    title: 'Finden Sie die Aufregung um Spahns Maskendeals gerechtfertigt?',
    answer: 'Ja',
    share: 0.91,
    url: 'https://correctiv.org/?s=Masken',
  },
];

export const participateStage: readonly ParticipateCard[] = [
  ...openCallouts(),
  ...SAMPLES,
  { kind: 'faktenforum', image: null },
  { kind: 'donate', image: null, url: DONATE_URL },
];
