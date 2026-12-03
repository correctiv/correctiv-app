/**
 * The newest posts under the tag „Nachrichten“, as they stood on 2026-12-03: what the news
 * stage draws when there is no network and nothing cached yet.
 *
 * Real posts and nothing else (title, date, link), read off
 * `wp/v2/posts?tags=2316`; a floor of invented news would be worse than an empty one. It
 * goes stale on purpose, as the bundled feed snapshots do, and the first answer from
 * WordPress replaces it.
 */
import type { FeedItem } from '../types/models';

const post = (id: number, title: string, publishedAt: string, url: string): FeedItem => ({
  id: `wp-${id}`,
  feed: 'recherchen',
  title,
  url,
  teaser: '',
  publishedAt,
  categories: [],
});

export const NEWS_FLOOR: readonly FeedItem[] = [
  post(
    300665,
    'Missbraucht unter dem „Deckmantel“ des Priesteramtes',
    '2026-11-26T16:19:40.000Z',
    'https://correctiv.org/aktuelles/missbrauch-in-der-katholischen-kirche/2026/11/26/missbraucht-unter-dem-deckmantel-des-priesteramtes/',
  ),
  post(
    300610,
    'Forschung mit China: FBI ließ sich über CORRECTIV-Recherchen unterrichten',
    '2026-11-26T14:05:57.000Z',
    'https://correctiv.org/aktuelles/china-science-investigation/2026/11/26/forschung-mit-china-fbi-liess-sich-ueber-correctiv-recherchen-unterrichten/',
  ),
  post(
    299965,
    '„Remigration“, Parteiausschluss, Listenstreit: Die NRW-AfD ringt um ihre Machtverhältnisse',
    '2026-11-23T16:12:59.000Z',
    'https://correctiv.org/aktuelles/afd/2026/11/23/afd-nrw-streit-wahlprogramm-2027/',
  ),
  post(
    299989,
    'KI in Asylverfahren: Werden Schutzsuchende zu gläsernen Menschen?',
    '2026-11-23T15:04:12.000Z',
    'https://correctiv.org/aktuelles/kuenstliche-intelligenz/2026/11/23/ki-in-asylverfahren-werden-schutzsuchende-zu-glaesernen-menschen/',
  ),
  post(
    299357,
    '„Ein menschliches Problem“: Streit um Papst-Worte, Einigkeit beim Mauern',
    '2026-11-19T07:00:27.000Z',
    'https://correctiv.org/aktuelles/akten-des-missbrauchs/2026/11/19/ein-menschliches-problem-streit-um-papst-worte-einigkeit-beim-mauern/',
  ),
];
