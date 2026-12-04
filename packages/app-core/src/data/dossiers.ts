/**
 * The dossiers: long-running investigations, each a WordPress term on correctiv.org.
 *
 * **This file is the seam.** The dossier is not a content type in WordPress yet; a plugin
 * will add one, with its own title, topic and cover. Until it exists the editorial title
 * and the kicker live here, because the term's own name is a tag's: `akten des
 * missbrauchs` is spelled in lower case upstream. When the plugin lands, the loader reads
 * its endpoint instead of this list and nothing above `lib/dossiers.ts` changes.
 *
 * The term ids were read off `wp/v2/tags` and `wp/v2/categories` on 2026-12-04, with the
 * post counts they carried: an id survives a rename and a slug does not. The kickers of
 * the last two are a guess at the topic the newsroom files them under.
 */
export interface DossierDefinition {
  id: string;
  title: string;
  /** The topic, printed over the title. */
  kicker: string;
  /** The term whose posts make up the dossier. */
  term: { taxonomy: 'tags' | 'categories'; id: number };
}

export const dossiers: readonly DossierDefinition[] = [
  {
    id: 'afd-verbot',
    title: 'Debatte um AfD-Verbot',
    kicker: 'Neue Rechte',
    term: { taxonomy: 'tags', id: 1871 }, // 20 posts
  },
  {
    id: 'kampf-um-wasser',
    title: 'Kampf um Wasser',
    kicker: 'Klima',
    term: { taxonomy: 'categories', id: 796 }, // 27 posts
  },
  {
    id: 'rezept-und-rausch',
    title: 'Zwischen Rezept und Rausch',
    kicker: 'Gesundheit',
    term: { taxonomy: 'tags', id: 3522 }, // 6 posts
  },
  {
    id: 'akten-des-missbrauchs',
    title: 'Akten des Missbrauchs',
    kicker: 'Kirche', // a guess
    term: { taxonomy: 'tags', id: 2917 }, // 15 posts
  },
  {
    id: 'spahn-netzwerk',
    title: 'Das Spahn-Netzwerk',
    kicker: 'Politik', // a guess
    term: { taxonomy: 'tags', id: 2244 }, // 9 posts
  },
];

export function resolveDossier(id: string): DossierDefinition | undefined {
  return dossiers.find((dossier) => dossier.id === id);
}
