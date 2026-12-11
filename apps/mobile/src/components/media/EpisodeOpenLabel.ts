import { defineMessages } from 'react-intl';

/**
 * The spoken name of whatever opens an episode's own page, shared by every surface that
 * does: the listening card, the episode rows and the teasers on the page itself. One id,
 * because it is one action; the German ships in `packages/catalogue/src/de/episode.ts`.
 */
export const OPEN_EPISODE_COPY = defineMessages({
  open: {
    id: 'episode.openEpisode',
    defaultMessage: 'Open episode {title}',
    description:
      "The accessible name of a control that opens an episode's own page, read aloud and never seen. {title} is the episode's title.",
  },
});
