import { router } from 'expo-router';

/**
 * Opens a clip's own page.
 *
 * The id travels as a search parameter and not as a path segment: video ids come out of a
 * feed at runtime, so the static web export cannot emit a file per clip. `/clip?id=…` is
 * one file that reads its parameter, like `/folge`.
 */
export function openClipArticle(videoId: string): void {
  router.push({ pathname: '/clip', params: { id: videoId } });
}
