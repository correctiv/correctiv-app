import type { FactcheckRating } from '../articles/types';

/**
 * The article a clip belongs to — SAMPLE.
 *
 * No source says which article a clip in the Shorts playlist was cut from, so these
 * pair a few clips with an invented fact-check entry: the verdict, a short text and the
 * address of the full article. Keyed by the clip's video id. A clip with no entry here
 * has no article page, and its feed page shows no way into one.
 */
export interface ClipArticle {
  readonly videoId: string;
  readonly rating: FactcheckRating;
  /** Two or three sentences, the way the article opens. */
  readonly text: string;
  /** The full article, opened in the reader. */
  readonly url: string;
}

export const clipArticles: readonly ClipArticle[] = [
  {
    videoId: 'sISaw-YHNhk',
    rating: 'irrefuehrend',
    text: 'Alte Zeitungsausschnitte über heiße Sommer kursieren als angeblicher Beleg, der Klimawandel sei erfunden. Der Vergleich hält nicht stand: Einzelne Hitzewellen früherer Jahrzehnte sagen nichts über den Trend der globalen Temperatur.',
    url: 'https://correctiv.org/faktencheck/',
  },
  {
    videoId: 'Z-osqhPbm4w',
    rating: 'fehlender-kontext',
    text: 'Ein Video soll zeigen, dass beim Christopher Street Day in Dresden weit weniger Menschen waren als gemeldet. Es zeigt aber nur eine Momentaufnahme an einer Stelle der Route, nicht den gesamten Zug.',
    url: 'https://correctiv.org/faktencheck/',
  },
  {
    videoId: 'LeruTbtTlHU',
    rating: 'falsch',
    text: 'In sozialen Netzwerken heißt es, eine Statistik belege eine Zahl, die sich in der Quelle nicht findet. Die Behauptung beruht auf einer falsch gelesenen Tabelle.',
    url: 'https://correctiv.org/faktencheck/',
  },
  {
    videoId: 'ZwdHJMDeKHo',
    rating: 'groesstenteils-richtig',
    text: 'Eine Aussage über die Sprache in der Migrationsdebatte lässt sich weitgehend belegen. Einzelne Zahlen sind jedoch älter als dargestellt.',
    url: 'https://correctiv.org/faktencheck/',
  },
];

export function clipArticleFor(videoId: string): ClipArticle | undefined {
  return clipArticles.find((entry) => entry.videoId === videoId);
}
