/**
 * Pages of correctiv.org the app points to from the explore screen ("More from
 * CORRECTIV"). Content, not behaviour: the order and the words are the editors' of this
 * file until a source supplies them, and the block that draws them takes finished
 * fields only (`title`, optional `description`, `url`).
 */
export interface MoreLink {
  id: string;
  title: string;
  /** One line under the title; the row draws none when it is missing. */
  description?: string;
  url: string;
}

export const moreLinks: MoreLink[] = [
  {
    id: 'about',
    title: 'Über uns',
    description: 'Wer wir sind und wofür wir arbeiten.',
    url: 'https://correctiv.org/ueber-uns/',
  },
  {
    id: 'support',
    title: 'Unterstützen',
    description: 'Spenden und Fördermitglied werden.',
    url: 'https://correctiv.org/unterstuetzen/',
  },
  {
    id: 'newsletter',
    title: 'Newsletter',
    description: 'Recherchen und Faktenchecks per E-Mail.',
    url: 'https://correctiv.org/newsletter/',
  },
  {
    id: 'tips',
    title: 'Hinweise geben',
    description: 'Sicher und vertraulich Material zusenden.',
    url: 'https://correctiv.org/kontakt/hinweise/',
  },
  {
    id: 'events',
    title: 'Veranstaltungen',
    url: 'https://correctiv.org/events/',
  },
  {
    id: 'media-literacy',
    title: 'Medienbildung',
    url: 'https://correctiv.org/medienbildung/',
  },
  {
    id: 'jobs',
    title: 'Stellenangebote',
    url: 'https://correctiv.org/stellenangebote/',
  },
  {
    id: 'shop',
    title: 'Shop',
    url: 'https://shop.correctiv.org/',
  },
];

/** The legal footer under the list, in the order it is read. */
export const legalLinks: MoreLink[] = [
  { id: 'press', title: 'Presse', url: 'https://correctiv.org/kontakt/presse/' },
  { id: 'imprint', title: 'Impressum', url: 'https://correctiv.org/kontakt/impressum/' },
  { id: 'privacy', title: 'Datenschutz', url: 'https://correctiv.org/kontakt/datenschutz/' },
];
