/**
 * The dossier stacks as they stood on 2026-12-04: what the Dossiers tab draws when there is
 * no network and nothing cached yet.
 *
 * Real pictures, dates and counts read off `wp/v2/posts` for each term, and nothing
 * invented. It goes stale on purpose, as `news-floor.ts` does, and the first answer from
 * WordPress replaces it. The titles and kickers are the definitions' own, so a floor entry
 * cannot disagree with `dossiers.ts` about what a dossier is called.
 */
import type { DossierStack } from '../types/models';
import { dossiers } from './dossiers';

const UPLOADS = 'https://correctiv.org/wp-content/uploads/';

type Measured = Pick<DossierStack, 'cover' | 'sheets' | 'updatedAt' | 'count'>;

const MEASURED: Readonly<Record<string, Measured>> = {
  'afd-verbot': {
    cover: `${UPLOADS}2026/10/20250511-demo-gegen-afd-berlin-scaled-e1793192993633-706x386.jpg`,
    sheets: [
      `${UPLOADS}2026/10/622525729-706x386.jpg`,
      `${UPLOADS}2026/07/20260707-afd-bundesvorstand_09-706x386.jpg`,
      `${UPLOADS}2026/02/afd-nrw-machtkampf-matthias-helferich-vincentz-706x386.jpg`,
      `${UPLOADS}2025/08/afd-parteiverbotsverfahren-antraege-gutachten-gerichtsentscheidungen-706x386.jpg`,
      `${UPLOADS}2026/03/500272343-706x386.jpg`,
    ],
    updatedAt: '2026-10-28T14:10:59.000Z',
    count: 20,
  },
  'kampf-um-wasser': {
    cover: `${UPLOADS}2026/10/589286045-706x386.jpg`,
    sheets: [
      `${UPLOADS}2026/07/310861241-706x386.jpg`,
      `${UPLOADS}2026/04/581269157-706x386.jpg`,
      `${UPLOADS}2026/02/Tagebaugrube-Garzweiler-706x386.jpg`,
      `${UPLOADS}2026/02/Rhein_260203-706x386.webp`,
      `${UPLOADS}2025/12/feuerloescher-umweltverschmutzung-trinkwasser_2-706x386.jpg`,
    ],
    updatedAt: '2026-10-08T05:00:00.000Z',
    count: 27,
  },
  'rezept-und-rausch': {
    cover: `${UPLOADS}2026/11/Lyrica-opiode-261126-706x386.jpg`,
    sheets: [
      `${UPLOADS}2026/11/261126-Opioid-Missbrauch-706x386.png`,
      `${UPLOADS}2026/10/261019_AZ_Spiegel_Drogenabhaengigkeit_080-706x386.jpg`,
      `${UPLOADS}2026/10/Research_Chemicals_261015-706x386.png`,
      `${UPLOADS}2026/07/opioide_03-706x386.jpg`,
      `${UPLOADS}2026/06/kv-Opiode-TB-1-706x386.png`,
    ],
    updatedAt: '2026-11-27T09:00:00.000Z',
    count: 6,
  },
  'akten-des-missbrauchs': {
    cover: `${UPLOADS}2026/11/20261119_papst-leo-georg-baetzing-kirche-sexueller-missbrauch-706x386.jpg`,
    sheets: [
      `${UPLOADS}2026/10/AdM-Jetzt-im-Stream-706x386.png`,
      `${UPLOADS}2026/06/20260626_franz-hengsbach-missbrauch-katkolische-kirche-706x386.jpg`,
      `${UPLOADS}2026/05/Hinweis_AdM-706x386.jpg`,
      `${UPLOADS}2026/05/Standbild-Der-Vorhang-zerreisst-706x386.jpg`,
      `${UPLOADS}2026/05/Akten-des-Missbrauchs-Filmverleih-Kino-706x386.png`,
    ],
    updatedAt: '2026-11-19T07:00:27.000Z',
    count: 15,
  },
  'spahn-netzwerk': {
    cover: `${UPLOADS}2026/06/20260414-jens-spahn-bundestag-dpa-scaled-e1781788636432-706x386.jpg`,
    sheets: [
      `${UPLOADS}2025/11/julia-kloeckner-socialmedia-cdu-bundestagspraesidentin-posts-1-706x386.jpg`,
      `${UPLOADS}2025/09/budesrechnungshof-gesundheitsministerium-jens-spahn-706x386.jpg`,
      `${UPLOADS}2025/09/jens-spahn-corona-medikament-cdu-706x386.jpg`,
      `${UPLOADS}2025/09/jens-spahn-corona-medikament-cdu-706x386.jpg`,
      `${UPLOADS}2025/04/518231150-706x386.jpg`,
    ],
    updatedAt: '2026-06-18T13:20:11.000Z',
    count: 9,
  },
};

export const DOSSIERS_FLOOR: readonly DossierStack[] = dossiers.flatMap((definition) => {
  const measured = MEASURED[definition.id];
  return measured
    ? [
        {
          id: definition.id,
          title: definition.title,
          kicker: definition.kicker,
          kinds: ['research' as const],
          ...measured,
        },
      ]
    : [];
});
