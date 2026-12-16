/**
 * What the time stage on Aktuell shows: one item per window of the day, for today and for
 * yesterday.
 *
 * There is no source yet, so this is a SAMPLE in the shape one would answer with: a list of
 * windows, each with the time it starts and the item it leads with. Today's later windows
 * are listed as well, because the stage draws them locked; the app never shows their
 * content before their time. The audio items point at episodes of the demo library in
 * `podcasts.ts`, the article at a post of the news floor.
 */
export type TimeBlockItem =
  | {
      readonly kind: 'episode';
      readonly kicker: string;
      readonly title: string;
      readonly image: string | null;
      readonly durationLabel: string;
      /** The show and the episode in `podcasts.ts`. */
      readonly series: string;
      readonly episode: string;
    }
  | {
      readonly kind: 'article';
      readonly kicker: string;
      readonly title: string;
      readonly image: string | null;
      readonly url: string;
    }
  | {
      readonly kind: 'screen';
      readonly kicker: string;
      readonly title: string;
      readonly image: string | null;
      /** The screen it leads to, by the part it plays (`SCREEN_ROLES`). */
      readonly role: 'participate' | 'media';
    };

export type TimeBlockWindowId = 'morning' | 'midday' | 'evening';

export interface TimeBlockWindow {
  readonly id: TimeBlockWindowId;
  /** Berlin wall clock, `HH:MM`: the window runs from here to the next one's start. */
  readonly from: string;
  readonly item: TimeBlockItem;
}

export interface TimeBlockAnswer {
  readonly today: readonly TimeBlockWindow[];
  readonly yesterday: readonly TimeBlockWindow[];
}

export const timeBlock: TimeBlockAnswer = {
  today: [
    {
      id: 'morning',
      from: '06:00',
      item: {
        kind: 'episode',
        kicker: 'Pausenbrot',
        title: 'Wenn ein Emoji den Hitlergruß symbolisiert',
        image: null,
        durationLabel: '9 Min.',
        series: 'pausenbrot',
        episode: 'pb-emoji',
      },
    },
    {
      id: 'midday',
      from: '12:00',
      item: {
        kind: 'screen',
        kicker: 'Mitmachen',
        title: 'Recherchieren Sie mit uns: Ihre Erfahrungen zählen',
        image: null,
        role: 'participate',
      },
    },
    {
      id: 'evening',
      from: '18:00',
      item: {
        kind: 'episode',
        kicker: 'Deeptalk',
        title: 'Zukunftsangst: was dagegen hilft',
        image: null,
        durationLabel: '42 Min.',
        series: 'deeptalk',
        episode: 'dt-zukunftsangst',
      },
    },
  ],
  yesterday: [
    {
      id: 'morning',
      from: '06:00',
      item: {
        kind: 'article',
        kicker: 'Recherche',
        title: 'Missbraucht unter dem „Deckmantel“ des Priesteramtes',
        image:
          'https://correctiv.org/wp-content/uploads/2026/11/20261126_Melanie-E.-Oberlandesgericht-Koeln-Erzbistum-Koeln-sexueller-Missbrauch_2-1445x790.jpg',
        url: 'https://correctiv.org/aktuelles/missbrauch-in-der-katholischen-kirche/2026/11/26/missbraucht-unter-dem-deckmantel-des-priesteramtes/',
      },
    },
    {
      id: 'midday',
      from: '12:00',
      item: {
        kind: 'screen',
        kicker: 'Mitmachen',
        title: 'Mehr zum Mitmachen',
        image: null,
        role: 'participate',
      },
    },
    {
      id: 'evening',
      from: '18:00',
      item: {
        kind: 'episode',
        kicker: 'CORRECTIV Podcast',
        title: 'Pension um jeden Preis: Die Spur des Geldes',
        image: null,
        durationLabel: '34 Min.',
        series: 'correctiv-podcast',
        episode: 'cp-pensionskassen',
      },
    },
  ],
};
