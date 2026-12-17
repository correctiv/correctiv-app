import type { FactcheckRating } from '../articles/types';

/**
 * The verdict of a fact check in a list of them — SAMPLE.
 *
 * A feed item carries no verdict: the RSS and REST feeds name the category and not the
 * rating, and the article page that does is not fetched per row. Until a feed brings it,
 * a list that draws a verdict beside each fact check takes one from here, in turn, one
 * per tone, so every colour is on screen. It says nothing about the article it sits on.
 */
const SAMPLE_RATINGS: readonly FactcheckRating[] = ['falsch', 'teilweise-falsch', 'richtig'];

export function sampleRatingFor(index: number): FactcheckRating {
  return SAMPLE_RATINGS[index % SAMPLE_RATINGS.length]!;
}
