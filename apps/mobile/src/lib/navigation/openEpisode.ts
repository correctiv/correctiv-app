import { router } from 'expo-router';

/**
 * Opens an episode's own page.
 *
 * Both ids travel as search parameters and not as a path segment: episode ids come
 * out of a feed at runtime, so the static web export cannot emit a file per episode
 * the way it does per series. `/folge?series=…&episode=…` is one file that reads
 * its parameters, like `/artikel?url=…`.
 */
export function openEpisode(seriesId: string, episodeId: string): void {
  router.push({ pathname: '/folge', params: { series: seriesId, episode: episodeId } });
}
