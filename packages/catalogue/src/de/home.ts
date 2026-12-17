/** German for the `home.*` ids: the home tab, the Spotlight card and the Spotlight archive. */
export const home: Record<string, string> = {
  'home.timeStage.since': 'Seit {hour} Uhr',
  'home.timeStage.locked': 'Ab {hour} Uhr',
  'home.timeStage.yesterday': 'Gestern ab {hour} Uhr',
  'home.timeStage.cardLabel': '{label}: {title}',
  'home.timeStage.lockedLabel': '{label}: noch nicht verfügbar',
  'home.timeStage.play': '{title} abspielen',
  'home.timeStage.pause': '{title} pausieren',
  'home.offlineArticles': 'Ohne Verbindung. Sie sehen gespeicherte Artikel.',
  'home.header.news': '{count, plural, one {# neuer Beitrag} other {# neue Beiträge}}',
  'home.latestResearch': 'Neueste Recherchen',
  'home.news': 'Nachrichten',
  'home.factChecks': 'Faktenchecks',
  'home.participate': 'Mitmachen',
  'home.currentDossiers': 'Aktuelle Dossiers',
  'home.localSpotlight.issue': 'Ausgabe {date}',
  'home.localSpotlight.newsletter': 'Newsletter vom {date}',
  'home.localSpotlight.label': '{kicker}: {title}. Spotlight {city}, Newsletter vom {date}',
  'home.clips': 'Clips',
  'home.dossier.meta':
    'Letztes Update {date} · {count, plural, one {# Beitrag} other {# Beiträge}}',
  'home.dossier.label':
    '{title}, {kicker}. Letztes Update {date}, {count, plural, one {# Beitrag} other {# Beiträge}}',
  'home.newOnYoutube': 'Neu auf',
  'home.openOnYoutube': 'Öffnet die Playlist auf YouTube',
  'home.listenTitle': 'Neu zum Hören',
  'home.topicsHeading': 'Themen',
  'home.moreFromCorrectiv': 'Mehr von CORRECTIV',
  'home.graphic.heading': 'Grafik des Tages',
  'home.graphic.from': 'aus',
  'home.graphic.fullscreen': 'Vollbild',
  'home.graphic.share': 'Teilen',
  'home.graphic.close': 'Grafik schließen',
  'home.viewAll': 'Alle ansehen',
  'home.viewEverything': 'Alles ansehen',
  'home.factCheckBadge': 'Faktencheck',
  'home.factCheckVerdictLabel': '{title}, {verdict}',
  'home.spotlightLead': 'Das Wichtigste des Tages, jeden Morgen im Newsletter.',
  'home.spotlightOfflineArchive':
    'Ohne Verbindung. Sie sehen gespeicherte Ausgaben vom Ende des Sommers.',
  'home.spotlightOffline': 'Ohne Verbindung. Sie sehen gespeicherte Ausgaben.',
  'home.allIssues': 'Alle Ausgaben',
  'home.allSpotlightIssues': 'Alle Spotlight-Ausgaben',
  'home.impactHeadline': 'Ermöglicht durch Unterstützer:innen wie Sie',
  'home.impactBody':
    'CORRECTIV ist gemeinnützig. Ihr Beitrag finanziert die Recherchen, die hier stehen.',
  // What each family of blocks is called, declared in `lib/home/category-labels.ts`
  // beside the blocks (ADR 0073 §2). These six were the workbench's until the component
  // gallery began grouping by the same families, and a second copy of a word is the
  // thing that goes stale quietly.
  'home.category.struktur': 'Aufbau und Hinweise',
  'home.category.recherche': 'Nachrichten und Recherchen',
  'home.category.faktencheck': 'Faktencheck',
  'home.category.medien': 'Audio und Video',
  'home.category.mitmachen': 'Mitmachen und Community',
  'home.category.club': 'Club und Profil',
};
