/**
 * The topics of the search screen: nine parents, each opening into its subtopics.
 *
 * EDITORIAL DEMO DATA. The newsroom has no parent/subtopic taxonomy in the CMS yet, so the
 * grouping, the summary lines and the order are written here by hand until a source supplies
 * them (see `features/sources.ts`, `topic-groups`). The block that draws them takes the
 * finished fields only.
 *
 * Where a subtopic is a topic the app has a page for (`interests.ts`), it points there.
 * Every other one carries the address of its correctiv.org topic page, read off the
 * WordPress `link` of the matching category (else tag) on 2026-12-15, because the app's topic
 * page only opens ids from `interests`. A subtopic without a category or tag falls back to
 * the site's own search for its name, which always answers.
 */
export interface Subtopic {
  id: string;
  title: string;
  /** An id from `data/interests`; the app's own topic page opens. */
  interest?: string;
  /** A correctiv.org address, opened like any other link. */
  url?: string;
}

export interface TopicGroup {
  id: string;
  title: string;
  /** One line under the title, the first subtopics followed by an ellipsis. */
  summary: string;
  subtopics: Subtopic[];
}

export const topicGroups: TopicGroup[] = [
  {
    id: 'neue-rechte',
    title: 'Neue Rechte · Extremismus',
    summary: 'AfD, Neue Rechte, Rechtsextremismus …',
    subtopics: [
      { id: 'afd', title: 'AfD', url: 'https://correctiv.org/thema/aktuelles/afd/' },
      {
        id: 'afd-spendenskandal',
        title: 'AfD-Spendenskandal',
        url: 'https://correctiv.org/thema/aktuelles/afd-spendenskandal/',
      },
      {
        id: 'debatte-um-afd-verbot',
        title: 'Debatte um AfD-Verbot',
        url: 'https://correctiv.org/thema/aktuelles/debatte-um-afd-verbot/',
      },
      {
        id: 'neue-rechte',
        title: 'Neue Rechte',
        url: 'https://correctiv.org/thema/aktuelles/neue-rechte/',
      },
      {
        id: 'rechtsextremismus',
        title: 'Rechtsextremismus',
        url: 'https://correctiv.org/thema/aktuelles/rechtsextremismus/',
      },
      {
        id: 'weisse-woelfe',
        title: 'Weiße Wölfe',
        url: 'https://correctiv.org/thema/aktuelles/weisse-woelfe/',
      },
      {
        id: 'menschen-im-fadenkreuz',
        title: 'Menschen im Fadenkreuz',
        url: 'https://correctiv.org/thema/menschen-im-fadenkreuz/',
      },
    ],
  },
  {
    id: 'politik',
    title: 'Politik · Wirtschaft · Lobbyismus',
    summary: 'Lobbyismus, Parteispenden, Cum-Ex …',
    subtopics: [
      {
        id: 'asylpolitik',
        title: 'Asylpolitik',
        url: 'https://correctiv.org/thema/aktuelles/asylpolitik/',
      },
      {
        id: 'bundesrechnungshof',
        title: 'Bundesrechnungshof',
        url: 'https://correctiv.org/thema/aktuelles/bundesrechnungshof/',
      },
      { id: 'cum-ex', title: 'Cum-Ex', url: 'https://correctiv.org/meta/cum-ex/' },
      {
        id: 'das-spahn-netzwerk',
        title: 'Das Spahn-Netzwerk',
        url: 'https://correctiv.org/thema/aktuelles/das-spahn-netzwerk/',
      },
      {
        id: 'drogenpolitik',
        title: 'Drogenpolitik',
        url: 'https://correctiv.org/thema/drogenpolitik/',
      },
      {
        id: 'grand-theft-europe',
        title: 'Grand Theft Europe',
        url: 'https://correctiv.org/thema/aktuelles/grand-theft-europe/',
      },
      {
        id: 'grenzpolitik',
        title: 'Grenzpolitik',
        url: 'https://correctiv.org/thema/aktuelles/grenzpolitik/',
      },
      {
        id: 'infrastruktur',
        title: 'Infrastruktur',
        url: 'https://correctiv.org/thema/aktuelles/infrastruktur/',
      },
      {
        id: 'kandidierenden-check-sunlight',
        title: 'Kandidierenden-Check/Sunlight',
        url: 'https://correctiv.org/?s=Kandidierenden-Check%2FSunlight',
      },
      {
        id: 'lobbyismus',
        title: 'Lobbyismus',
        url: 'https://correctiv.org/thema/aktuelles/lobbyismus/',
      },
      {
        id: 'netzpolitik',
        title: 'Netzpolitik',
        url: 'https://correctiv.org/thema/aktuelles/netzpolitik/',
      },
      {
        id: 'korruption',
        title: 'Korruption',
        url: 'https://correctiv.org/thema/aktuelles/korruption/',
      },
      {
        id: 'migrationspolitik',
        title: 'Migrationspolitik',
        url: 'https://correctiv.org/thema/aktuelles/migrationspolitik/',
      },
      { id: 'parteien', title: 'Parteien', url: 'https://correctiv.org/thema/aktuelles/parteien/' },
      {
        id: 'parteispenden',
        title: 'Parteispenden',
        url: 'https://correctiv.org/thema/aktuelles/parteispenden/',
      },
      { id: 'politik', title: 'Politik', url: 'https://correctiv.org/thema/faktencheck/politik/' },
      {
        id: 'wirtschaft',
        title: 'Wirtschaft',
        url: 'https://correctiv.org/thema/aktuelles/wirtschaft/',
      },
      {
        id: 'bundeskanzleramt',
        title: 'Bundeskanzleramt',
        url: 'https://correctiv.org/thema/bundeskanzleramt/',
      },
      {
        id: 'buendnis-sahra-wagenknecht',
        title: 'Bündnis Sahra Wagenknecht',
        url: 'https://correctiv.org/thema/buendnis-sahra-wagenknecht/',
      },
      {
        id: 'frauenfeindliche-netzwerke',
        title: 'Frauenfeindliche Netzwerke',
        url: 'https://correctiv.org/thema/frauenfeindliche-netzwerke/',
      },
      {
        id: 'euros-fuer-aerzte',
        title: 'Euros für Ärzte',
        url: 'https://correctiv.org/thema/aktuelles/euros-fuer-aerzte/',
      },
      {
        id: 'kind-im-brunnen',
        title: 'Kind im Brunnen',
        url: 'https://correctiv.org/thema/ruhr/jugend-bildung/kind-im-brunnen/',
      },
    ],
  },
  {
    id: 'klima',
    title: 'Klima und Umwelt',
    summary: 'Klimawandel, Kampf um Wasser, Agrarindustrie …',
    subtopics: [
      {
        id: 'deutsche-bahn',
        title: 'Deutsche Bahn',
        url: 'https://correctiv.org/thema/aktuelles/deutsche-bahn/',
      },
      {
        id: 'kampf-um-wasser',
        title: 'Kampf um Wasser',
        url: 'https://correctiv.org/thema/aktuelles/kampf-um-wasser/',
      },
      { id: 'klimawandel', title: 'Klimawandel', interest: 'klima' },
      { id: 'divestment', title: 'Divestment', url: 'https://correctiv.org/?s=Divestment' },
      {
        id: 'steigende-meere',
        title: 'Steigende Meere',
        url: 'https://correctiv.org/thema/aktuelles/steigende-meere/',
      },
      {
        id: 'agrarindustrie',
        title: 'Agrarindustrie',
        url: 'https://correctiv.org/thema/aktuelles/wirtschaft/agrarindustrie/',
      },
      {
        id: 'faktencheck-klima',
        title: 'Faktencheck Klima',
        url: 'https://correctiv.org/?s=Faktencheck%20Klima',
      },
      { id: 'klima-blog', title: 'Klima-Blog', url: 'https://correctiv.org/thema/klima-blog/' },
      { id: 'muell', title: 'Müll', url: 'https://correctiv.org/thema/muell/' },
      {
        id: 'umweltverbrechen-in-nrw',
        title: 'Umweltverbrechen in NRW',
        url: 'https://correctiv.org/thema/umweltverbrechen-in-nrw/',
      },
      {
        id: 'versiegelungsmonitor',
        title: 'Versiegelungsmonitor',
        url: 'https://correctiv.org/thema/versiegelungsmonitor/',
      },
      {
        id: 'nitrat-nrw',
        title: 'Nitrat NRW',
        url: 'https://correctiv.org/thema/ruhr/nitrat-nrw/',
      },
    ],
  },
  {
    id: 'macht',
    title: 'Macht und Missbrauch',
    summary: 'Akten des Missbrauchs, Gewalt im Sport …',
    subtopics: [
      {
        id: 'akten-des-missbrauchs',
        title: 'Akten des Missbrauchs',
        url: 'https://correctiv.org/thema/aktuelles/akten-des-missbrauchs/',
      },
      {
        id: 'fussballdoping',
        title: 'Fußballdoping',
        url: 'https://correctiv.org/thema/aktuelles/fussballdoping/',
      },
      {
        id: 'gewalt-im-sport',
        title: 'Gewalt im Sport',
        url: 'https://correctiv.org/thema/aktuelles/gewalt-im-sport/',
      },
      {
        id: 'haeusliche-gewalt',
        title: 'Häusliche Gewalt',
        url: 'https://correctiv.org/thema/aktuelles/haeusliche-gewalt/',
      },
      {
        id: 'machtmissbrauch-im-profifussball',
        title: 'Machtmissbrauch im Profifußball',
        url: 'https://correctiv.org/thema/aktuelles/machtmissbrauch-im-profifussball/',
      },
      {
        id: 'missbrauch-in-der-katholischen-kirche',
        title: 'Missbrauch in der katholischen Kirche',
        url: 'https://correctiv.org/thema/aktuelles/missbrauch-in-der-katholischen-kirche/',
      },
      {
        id: 'sexueller-missbrauch',
        title: 'Sexueller Missbrauch',
        url: 'https://correctiv.org/meta/sexueller-missbrauch/',
      },
      {
        id: 'wdr-metoo',
        title: 'WDR #metoo',
        url: 'https://correctiv.org/thema/aktuelles/wdr-metoo/',
      },
      { id: 'metoo', title: 'MeToo', url: 'https://correctiv.org/thema/metoo/' },
      {
        id: 'alte-apotheke',
        title: 'Alte Apotheke',
        url: 'https://correctiv.org/thema/ruhr/alte-apotheke/',
      },
    ],
  },
  {
    id: 'justiz',
    title: 'Justiz und Kontrolle',
    summary: 'Justiz und Polizei, Mafia, Transparenz …',
    subtopics: [
      {
        id: 'islamistischer-terrorismus',
        title: 'Islamistischer Terrorismus',
        url: 'https://correctiv.org/thema/aktuelles/islamistischer-terrorismus/',
      },
      {
        id: 'justiz-und-polizei',
        title: 'Justiz und Polizei',
        url: 'https://correctiv.org/thema/ruhr/justiz-und-polizei/',
      },
      {
        id: 'leben-im-gefaengnis',
        title: 'Leben im Gefängnis',
        url: 'https://correctiv.org/thema/aktuelles/justiz-polizei/leben-im-gefaengnis/',
      },
      {
        id: 'extremismus',
        title: 'Extremismus',
        url: 'https://correctiv.org/thema/aktuelles/extremismus/',
      },
      {
        id: 'linksextremismus',
        title: 'Linksextremismus',
        url: 'https://correctiv.org/thema/aktuelles/linksextremismus/',
      },
      { id: 'mafia', title: 'Mafia', url: 'https://correctiv.org/thema/aktuelles/mafia/' },
      {
        id: 'sicherheit',
        title: 'Sicherheit',
        url: 'https://correctiv.org/thema/aktuelles/sicherheit/',
      },
      {
        id: 'spendengerichte',
        title: 'Spendengerichte',
        url: 'https://correctiv.org/thema/aktuelles/spendengerichte/',
      },
      {
        id: 'tierdiebe',
        title: 'Tierdiebe',
        url: 'https://correctiv.org/thema/aktuelles/tierdiebe/',
      },
      {
        id: 'faktencheck-justiz',
        title: 'Faktencheck Justiz',
        url: 'https://correctiv.org/?s=Faktencheck%20Justiz',
      },
      { id: 'transparenz', title: 'Transparenz', url: 'https://correctiv.org/thema/transparenz/' },
      {
        id: 'datenschutz',
        title: 'Datenschutz',
        url: 'https://correctiv.org/thema/aktuelles/datenschutz/',
      },
      {
        id: 'flucht-migration',
        title: 'Flucht & Migration',
        url: 'https://correctiv.org/?s=Flucht%20%26%20Migration',
      },
      {
        id: 'der-prozess',
        title: 'Der Prozess',
        url: 'https://correctiv.org/thema/ruhr/alte-apotheke/der-prozess/',
      },
      {
        id: 'kriminalitaet-und-sicherheit',
        title: 'Kriminalität und Sicherheit',
        url: 'https://correctiv.org/?s=Kriminalit%C3%A4t%20und%20Sicherheit',
      },
    ],
  },
  {
    id: 'international',
    title: 'Internationale Konflikte · Geopolitik',
    summary: 'Russland/Ukraine, USA, Europa …',
    subtopics: [
      {
        id: 'black-sites-turkey',
        title: 'Black Sites Turkey',
        url: 'https://correctiv.org/thema/aktuelles/black-sites-turkey/',
      },
      { id: 'europa', title: 'Europa', url: 'https://correctiv.org/thema/faktencheck/europa/' },
      {
        id: 'flug-mh17',
        title: 'Flug MH17',
        url: 'https://correctiv.org/thema/aktuelles/flug-mh17/',
      },
      {
        id: 'international',
        title: 'International',
        url: 'https://correctiv.org/thema/aktuelles/international/',
      },
      {
        id: 'russland-ukraine',
        title: 'Russland/Ukraine',
        url: 'https://correctiv.org/thema/faktencheck/russland-ukraine/',
      },
      {
        id: 'system-putin',
        title: 'System Putin',
        url: 'https://correctiv.org/thema/aktuelles/korruption/system-putin/',
      },
      {
        id: 'sicherheit-und-verteidigung',
        title: 'Sicherheit und Verteidigung',
        url: 'https://correctiv.org/thema/aktuelles/sicherheit-und-verteidigung/',
      },
      { id: 'tuerkei', title: 'Türkei', url: 'https://correctiv.org/thema/aktuelles/tuerkei/' },
      {
        id: 'china-science-investigation',
        title: 'China Science Investigation',
        url: 'https://correctiv.org/?s=China%20Science%20Investigation',
      },
      { id: 'the-insider', title: 'The Insider', url: 'https://correctiv.org/?s=The%20Insider' },
      {
        id: 'trump-und-europa',
        title: 'Trump und Europa',
        url: 'https://correctiv.org/thema/aktuelles/trump-und-europa/',
      },
      { id: 'ttip', title: 'TTIP', url: 'https://correctiv.org/thema/aktuelles/ttip/' },
      { id: 'usa', title: 'USA', url: 'https://correctiv.org/thema/aktuelles/usa/' },
      {
        id: 'voelkerrecht',
        title: 'Völkerrecht',
        url: 'https://correctiv.org/thema/aktuelles/voelkerrecht/',
      },
      {
        id: 'hybride-kriegsfuehrung',
        title: 'Hybride Kriegsführung',
        url: 'https://correctiv.org/thema/aktuelles/hybride-kriegsfuehrung/',
      },
      { id: 'islamismus', title: 'Islamismus', url: 'https://correctiv.org/thema/islamismus/' },
      { id: 'krieg', title: 'Krieg', url: 'https://correctiv.org/thema/krieg/' },
      { id: 'russland', title: 'Russland', url: 'https://correctiv.org/thema/aktuelles/russland/' },
      { id: 'terrorismus', title: 'Terrorismus', url: 'https://correctiv.org/thema/terrorismus/' },
    ],
  },
  {
    id: 'bildung',
    title: 'Bildung',
    summary: 'Bildung, Unterrichtsausfall …',
    subtopics: [
      { id: 'bildung', title: 'Bildung', url: 'https://correctiv.org/thema/aktuelles/bildung/' },
      {
        id: 'ruhr-jugend-und-bildung',
        title: 'Ruhr Jugend und Bildung',
        url: 'https://correctiv.org/?s=Ruhr%20Jugend%20und%20Bildung',
      },
      {
        id: 'unterrichtsausfall',
        title: 'Unterrichtsausfall',
        url: 'https://correctiv.org/thema/ruhr/unterrichtsausfall/',
      },
    ],
  },
  {
    id: 'gesellschaft',
    title: 'Gesellschaft',
    summary: 'Gesundheit, Wohnen, Künstliche Intelligenz …',
    subtopics: [
      { id: 'abriss', title: 'Abriss', url: 'https://correctiv.org/thema/aktuelles/abriss/' },
      {
        id: 'demolition-atlas-europe',
        title: 'Demolition Atlas Europe',
        url: 'https://correctiv.org/thema/aktuelles/demolition-atlas-europe/',
      },
      {
        id: 'gesellschaft',
        title: 'Gesellschaft',
        url: 'https://correctiv.org/thema/faktencheck/gesellschaft/',
      },
      {
        id: 'gesundheit',
        title: 'Gesundheit',
        url: 'https://correctiv.org/thema/aktuelles/gesundheit/',
      },
      {
        id: 'pflege',
        title: 'Pflege',
        url: 'https://correctiv.org/thema/aktuelles/gesundheit/pflege/',
      },
      {
        id: 'integration-und-gesellschaft',
        title: 'Integration und Gesellschaft',
        url: 'https://correctiv.org/?s=Integration%20und%20Gesellschaft',
      },
      {
        id: 'kuenstliche-intelligenz',
        title: 'Künstliche Intelligenz',
        url: 'https://correctiv.org/thema/aktuelles/kuenstliche-intelligenz/',
      },
      {
        id: 'leichte-sprache',
        title: 'Leichte Sprache',
        url: 'https://correctiv.org/thema/aktuelles/leichte-sprache/',
      },
      { id: 'medien', title: 'Medien', url: 'https://correctiv.org/thema/aktuelles/medien/' },
      { id: 'protest', title: 'Protest', url: 'https://correctiv.org/thema/aktuelles/protest/' },
      {
        id: 'ungerechte-arbeit',
        title: 'Ungerechte Arbeit',
        url: 'https://correctiv.org/thema/aktuelles/ungerechte-arbeit/',
      },
      {
        id: 'wem-gehoert-die-stadt',
        title: 'Wem gehört die Stadt?',
        url: 'https://correctiv.org/thema/aktuelles/wem-gehoert-die-stadt/',
      },
      {
        id: 'wem-gehoert-berlin',
        title: 'Wem gehört Berlin?',
        url: 'https://correctiv.org/thema/aktuelles/wem-gehoert-berlin/',
      },
      {
        id: 'wem-gehoert-hamburg',
        title: 'Wem gehört Hamburg?',
        url: 'https://correctiv.org/thema/aktuelles/wem-gehoert-hamburg/',
      },
      {
        id: 'barrierefreiheit',
        title: 'Barrierefreiheit',
        url: 'https://correctiv.org/thema/barrierefreiheit/',
      },
      { id: 'wohnen', title: 'Wohnen', url: 'https://correctiv.org/thema/wohnen/' },
      {
        id: 'corona-crowdprojekt',
        title: 'Corona CrowdProjekt',
        url: 'https://correctiv.org/thema/aktuelles/gesundheit/corona-crowdprojekt/',
      },
      {
        id: 'corona-report',
        title: 'Corona Report',
        url: 'https://correctiv.org/?s=Corona%20Report',
      },
      {
        id: 'gefaehrliche-keime',
        title: 'Gefährliche Keime',
        url: 'https://correctiv.org/thema/aktuelles/gesundheit/gefaehrliche-keime/',
      },
    ],
  },
  {
    id: 'faktencheck',
    title: 'Faktencheck',
    summary: 'Politik, Gesundheit, Migration …',
    subtopics: [
      {
        id: 'aus-der-community',
        title: 'Aus der Community',
        url: 'https://correctiv.org/thema/faktencheck/aus-der-community/',
      },
      { id: 'tipps', title: 'Tipps', url: 'https://correctiv.org/?s=Tipps' },
      { id: 'geruechte', title: 'Gerüchte', url: 'https://correctiv.org/?s=Ger%C3%BCchte' },
      {
        id: 'hintergrund',
        title: 'Hintergrund',
        url: 'https://correctiv.org/thema/faktencheck/hintergrund/',
      },
      {
        id: 'medizin-und-gesundheit',
        title: 'Medizin und Gesundheit',
        url: 'https://correctiv.org/thema/faktencheck/medizin-und-gesundheit/',
      },
      {
        id: 'migration',
        title: 'Migration',
        url: 'https://correctiv.org/thema/faktencheck/migration/',
      },
      {
        id: 'militaer',
        title: 'Militär',
        url: 'https://correctiv.org/thema/faktencheck/militaer/',
      },
      { id: 'mpox', title: 'Mpox', url: 'https://correctiv.org/thema/faktencheck/affenpocken/' },
      {
        id: 'naher-osten',
        title: 'Naher Osten',
        url: 'https://correctiv.org/thema/faktencheck/naher-osten/',
      },
      { id: 'politik', title: 'Politik', url: 'https://correctiv.org/thema/faktencheck/politik/' },
      { id: 'polizei', title: 'Polizei', url: 'https://correctiv.org/thema/faktencheck/polizei/' },
      {
        id: 'russische-desinformation',
        title: 'Russische Desinformation',
        url: 'https://correctiv.org/thema/faktencheck/russische-desinformation/',
      },
      {
        id: 'russland-ukraine',
        title: 'Russland/Ukraine',
        url: 'https://correctiv.org/thema/faktencheck/russland-ukraine/',
      },
      { id: 'faq', title: 'FAQ', url: 'https://correctiv.org/meta/faq/' },
      {
        id: 'wirtschaft-und-umwelt',
        title: 'Wirtschaft und Umwelt',
        url: 'https://correctiv.org/thema/faktencheck/wirtschaft-und-umwelt/',
      },
      {
        id: 'bundestagswahl-2025',
        title: 'Bundestagswahl 2025',
        url: 'https://correctiv.org/thema/faktencheck/bundestagswahl-2025/',
      },
      { id: 'europa', title: 'Europa', url: 'https://correctiv.org/thema/faktencheck/europa/' },
      {
        id: 'gesellschaft',
        title: 'Gesellschaft',
        url: 'https://correctiv.org/thema/faktencheck/gesellschaft/',
      },
      {
        id: 'gesundheit',
        title: 'Gesundheit',
        url: 'https://correctiv.org/thema/aktuelles/gesundheit/',
      },
    ],
  },
];
