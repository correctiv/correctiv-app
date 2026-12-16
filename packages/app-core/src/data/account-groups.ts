import { coreMessage, type CoreMessage } from '../i18n/messages';
import type { NotificationKey } from '../stores/settings';
import { legalLinks, moreLinks } from './more-links';

/**
 * The account screen as data: groups of rows, in the order the screen draws them. A row is
 * a label and what it does; the block that draws them picks up the live value (a count, a
 * switch) from the store and never decides what a row is.
 *
 * DEMO content, until a membership source supplies it: the two "Konto" rows and the "Lokal"
 * row point at stand-ins (the account page and the newsletter page on correctiv.org).
 * Everything that reads a store is real: the saved count, the followed dossiers, the chosen
 * interests, the four switches and the sign-out.
 */
export type RowTarget =
  | { kind: 'external'; url: string }
  | { kind: 'route'; path: '/gespeichert' }
  | { kind: 'screen'; id: string };

/** A number the row prints before its chevron, read from the store by the block. */
export type RowValue =
  | 'saved-count'
  | 'saved-episodes'
  | 'followed-dossiers'
  | 'followed-shows'
  | 'selected-interests';

export interface GroupRow {
  id: string;
  /** A message for the app's own words, a plain string for a name that is content. */
  title: string | CoreMessage;
  target?: RowTarget;
  value?: RowValue;
  /** The row is a switch on this push. */
  notification?: NotificationKey;
  /** The row ends the session; drawn in the warning colour. */
  action?: 'sign-out';
}

export interface AccountGroup {
  /** The value of the block's `group` setting. */
  id: string;
  heading?: CoreMessage;
  hint?: CoreMessage;
  /** The group is left out unless this holds: a signed-in account, or the saved feature. */
  needs?: 'account' | 'saved';
  rows: GroupRow[];
}

const ACCOUNT_URL = 'https://correctiv.org/unterstuetzen/';

const external = (url: string): RowTarget => ({ kind: 'external', url });

export const accountGroups: readonly AccountGroup[] = [
  {
    id: 'account',
    hint: coreMessage({
      id: 'profile.group.accountHint',
      defaultMessage: 'You manage your data and your membership in your account on correctiv.org.',
      description: 'The line under the first list of the account screen.',
    }),
    rows: [
      {
        id: 'personal-data',
        title: coreMessage({
          id: 'profile.row.personalData',
          defaultMessage: 'Personal data',
          description: 'A row of the account screen that opens the account page on correctiv.org.',
        }),
        target: external(ACCOUNT_URL),
      },
      {
        id: 'membership',
        title: coreMessage({
          id: 'profile.row.membership',
          defaultMessage: 'Membership',
          description: 'A row of the account screen that opens the account page on correctiv.org.',
        }),
        target: external(ACCOUNT_URL),
      },
    ],
  },
  {
    id: 'saved',
    needs: 'saved',
    heading: coreMessage({
      id: 'profile.group.saved',
      defaultMessage: 'Saved',
      description: 'The heading of the list on the account screen that holds saved articles.',
    }),
    rows: [
      {
        id: 'articles',
        title: coreMessage({
          id: 'profile.row.articles',
          defaultMessage: 'Articles',
          description:
            'The row on the account screen that opens the saved articles; the number beside it is how many there are.',
        }),
        target: { kind: 'route', path: '/gespeichert' },
        value: 'saved-count',
      },
      {
        id: 'episodes',
        title: coreMessage({
          id: 'profile.row.episodes',
          defaultMessage: 'Episodes',
          description:
            'The row on the account screen that opens the saved list; the number beside it is how many podcast episodes are saved.',
        }),
        target: { kind: 'route', path: '/gespeichert' },
        value: 'saved-episodes',
      },
    ],
  },
  {
    id: 'following',
    heading: coreMessage({
      id: 'profile.group.following',
      defaultMessage: 'Following',
      description: 'The heading of the list on the account screen about what the reader follows.',
    }),
    rows: [
      {
        id: 'dossiers',
        title: coreMessage({
          id: 'profile.row.dossiers',
          defaultMessage: 'Dossiers',
          description:
            'The row on the account screen that opens the dossiers; the number beside it is how many are followed.',
        }),
        target: { kind: 'screen', id: 'dossiers' },
        value: 'followed-dossiers',
      },
      {
        id: 'shows',
        title: coreMessage({
          id: 'profile.row.shows',
          defaultMessage: 'Podcasts',
          description:
            'The row on the account screen that opens the audio screen; the number beside it is how many podcast shows are followed. The followed shows are listed under it.',
        }),
        target: { kind: 'screen', id: 'mediathek' },
        value: 'followed-shows',
      },
      {
        id: 'topics',
        title: coreMessage({
          id: 'profile.row.topics',
          defaultMessage: 'Topics',
          description:
            'The row on the account screen that opens the explore screen; the number beside it is how many topics the reader chose.',
        }),
        target: { kind: 'screen', id: 'entdecken' },
        value: 'selected-interests',
      },
    ],
  },
  {
    id: 'notifications',
    heading: coreMessage({
      id: 'profile.group.notifications',
      defaultMessage: 'Notifications',
      description: 'The heading of the list of push switches on the account screen.',
    }),
    rows: [
      {
        id: 'breaking',
        title: coreMessage({
          id: 'profile.row.breaking',
          defaultMessage: 'Breaking news',
          description: 'A push switch on the account screen.',
        }),
        notification: 'breaking',
      },
      {
        id: 'morning',
        title: coreMessage({
          id: 'profile.row.morning',
          defaultMessage: 'Mornings',
          description: 'A push switch on the account screen: the morning briefing.',
        }),
        notification: 'morning',
      },
      {
        id: 'noon',
        title: coreMessage({
          id: 'profile.row.noon',
          defaultMessage: 'Noon',
          description: 'A push switch on the account screen: the midday briefing.',
        }),
        notification: 'noon',
      },
      {
        id: 'evening',
        title: coreMessage({
          id: 'profile.row.evening',
          defaultMessage: 'Evenings',
          description: 'A push switch on the account screen: the evening briefing.',
        }),
        notification: 'evening',
      },
    ],
  },
  {
    id: 'local',
    heading: coreMessage({
      id: 'profile.group.local',
      defaultMessage: 'Local',
      description: 'The heading of the list on the account screen about the reader’s region.',
    }),
    rows: [
      {
        id: 'spotlight-region',
        // A name, not a sentence. DEMO: one region until the membership system names them.
        title: 'Spotlight Gelsenkirchen',
        target: external('https://correctiv.org/newsletter/'),
      },
    ],
  },
  {
    id: 'more',
    heading: coreMessage({
      id: 'profile.group.more',
      defaultMessage: 'More from CORRECTIV',
      description: 'The heading of the list of pages on correctiv.org on the account screen.',
    }),
    rows: moreLinks
      .filter((link) => ['about', 'support', 'newsletter', 'tips'].includes(link.id))
      .map((link) => ({ id: link.id, title: link.title, target: external(link.url) })),
  },
  {
    id: 'legal',
    heading: coreMessage({
      id: 'profile.group.legal',
      defaultMessage: 'Legal',
      description: 'The heading of the list of legal pages on the account screen.',
    }),
    rows: legalLinks
      .filter((link) => link.id !== 'press')
      .map((link) => ({ id: link.id, title: link.title, target: external(link.url) })),
  },
  {
    id: 'sign-out',
    needs: 'account',
    rows: [
      {
        id: 'sign-out',
        title: coreMessage({
          id: 'profile.row.signOut',
          defaultMessage: 'Sign out',
          description:
            'The last row of the account screen, in the warning colour. It ends the session, like the same words in the settings.',
        }),
        action: 'sign-out',
      },
    ],
  },
];

/** The ids a document may name in the block's `group` setting. */
export const ACCOUNT_GROUP_IDS: readonly string[] = accountGroups.map((group) => group.id);
