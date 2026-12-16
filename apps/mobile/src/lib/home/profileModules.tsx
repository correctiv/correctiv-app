import { router } from 'expo-router';
import { defineMessages, useIntl, type IntlShape, type MessageDescriptor } from 'react-intl';
import { Pressable, View } from 'react-native';

import { choiceOf, flagSet } from '@correctiv/app-core/lib/home-settings';
import { accountGroups, type GroupRow } from '@correctiv/app-core/data/account-groups';
import { quarterlyReport } from '@correctiv/app-core/data/quartalsbericht';
import { formatDateShort } from '@correctiv/app-core/lib/format';
import type { NewsletterKey } from '@correctiv/app-core/stores/settings';
import type { Entitlement } from '@correctiv/app-core/types/models';

import { ClubCard } from '@/components/profile/ClubCard';
import { GroupList, type GroupListRow } from '@/components/profile/GroupList';
import { NavCard } from '@/components/profile/NavCard';
import { SettingRow } from '@/components/profile/SettingRow';
import { Button, Hairline, Overline, SectionCard, SplitRow, Typo } from '@/components/ui';
import { AREA_HIDE_SAVED, GROUP_ID } from '@/lib/home/settings';
import { Place, type HomeModule } from '@/lib/home/place';
import { screenIds } from '@/lib/home/layout';
import { useInvestigations } from '@/lib/feeds/useFeed';
import { TIER_LABELS } from '@/lib/membership/tierLabel';
import { openArticle } from '@/lib/openArticle';
import { openExternal } from '@/lib/openExternal';
import { screenHref } from '@/lib/navigation/screenHref';
import {
  useCoreActions,
  useFollowedDossiers,
  useFollowedShows,
  usePodcastLibrary,
  useSavedEpisodes,
  useLocale,
  useReachable,
  useSavedArticles,
  useSelectedInterests,
  useSession,
  useSettings,
} from '@/lib/store/core';
import { sizes } from '@/lib/theme';

/*
 * Words and tables the profile's blocks share, moved from the screen unchanged.
 */

const PROFILE_COPY = defineMessages({
  membershipSection: { id: 'profile.membership.section', defaultMessage: 'Your membership' },
  tierRow: { id: 'profile.membership.tier', defaultMessage: 'Tier' },
  sourceRow: { id: 'profile.membership.source', defaultMessage: 'Access through' },
  validUntilRow: { id: 'profile.membership.validUntil', defaultMessage: 'Runs until' },
  localAreasRow: { id: 'profile.membership.localAreas', defaultMessage: 'Local newsletters' },
  manageAccount: { id: 'profile.membership.manageAccount', defaultMessage: 'Manage account' },
  manageAccountNote: {
    id: 'profile.membership.note',
    defaultMessage:
      'You manage your contribution, your payment method and your data in your account on correctiv.org.',
  },

  impactSection: { id: 'profile.impact.section', defaultMessage: 'Your impact' },
  /**
   * The card's sentence when the entitlement carries no date, in two states.
   *
   * The clause about the list is a `select` INSIDE the message rather than a second
   * sentence appended to it: where it goes, and whether the language wants a colon
   * there at all, is the translator's question and not TypeScript's.
   */
  impactAnonymous: {
    id: 'profile.impact.anonymous',
    defaultMessage:
      'Your contribution makes these investigations possible.{articles, select, some { Among others, these:} other {}}',
    description:
      "The impact card's sentence when the membership carries no start date. {articles} is a choice and not a value: `some` when investigations are listed under the card, `other` when there are none. Where that clause goes, and whether the language wants a colon there at all, is the translator's decision.",
  },
  /**
   * The same sentence for somebody the app can count months for.
   *
   * A real ICU plural, not a ternary in disguise: German says "seit Kurzem" where
   * the count is one and "seit N Monaten" otherwise, so the `one` branch is a
   * PHRASE rather than a number, which is exactly what a plural form is for and
   * exactly what a second language would have had to undo. `months` is never
   * below 1 (see `impactLine`), so `one` is the short form and `other` counts.
   */
  impactSince: {
    id: 'profile.impact.since',
    defaultMessage:
      'You have been supporting CORRECTIV {months, plural, one {for a short while} other {for # months}}.{articles, select, some { Among others, these investigations were made possible:} other {}}',
    description:
      "The impact card's sentence when the membership's months can be counted. {months} is never below one, so the singular branch is the phrase for ‘not long’ and the plural branch counts. {articles} is a choice and not a value: `some` when investigations are listed under the card, `other` when there are none.",
  },

  areaSection: { id: 'profile.area.section', defaultMessage: 'Your area' },
  reportSubtitle: {
    id: 'profile.nav.reportSubtitle',
    defaultMessage: 'Where your contribution goes, broken down transparently.',
  },
  backstage: { id: 'profile.nav.backstage', defaultMessage: 'Your Backstage' },
  backstageSubtitle: {
    id: 'profile.nav.backstageSubtitle',
    defaultMessage: 'Diaries, bonus episodes, events',
  },
  saved: {
    id: 'profile.nav.saved',
    defaultMessage: 'Saved',
    description:
      'The row in the profile that leads to the saved articles and podcast episodes. profile.saved.title is the same words as the heading of the screen it opens.',
  },
  /**
   * How full the saved list is, as one message with three cases.
   *
   * `=0` is a state and not a count, which is why it says something else entirely;
   * `one` and `other` are German's two plural forms and the app's first. A language
   * with more of them adds a branch here and changes no code.
   */
  savedCount: {
    id: 'profile.nav.savedCount',
    defaultMessage: '{count, plural, =0 {Nothing saved yet} one {# item} other {# items}}',
    description:
      'The subtitle of the Saved row in the profile. {count} is how many articles and podcast episodes are saved together, and the zero case is a sentence rather than a number.',
  },
  settings: { id: 'profile.nav.settings', defaultMessage: 'App settings' },
  settingsSubtitle: {
    id: 'profile.nav.settingsSubtitle',
    defaultMessage: 'Notifications, text size, About CORRECTIV',
  },

  newsletterSection: { id: 'profile.newsletter.section', defaultMessage: 'Newsletter' },
  spotlight: {
    id: 'profile.newsletter.spotlight',
    defaultMessage: 'The most important stories, on weekday mornings',
  },
  spotlightCh: {
    id: 'profile.newsletter.spotlightCh',
    defaultMessage: 'Investigations from Switzerland',
  },
  klima: {
    id: 'profile.newsletter.klima',
    defaultMessage: 'The climate investigations of the week',
  },
});

/**
 * Where "Konto verwalten" goes, and why it is a constant rather than a literal.
 *
 * The address is provisional. beabee will own the account page and does not have one
 * yet, so this points at the only page the app knows. What the link may SAY, and how
 * it may LOOK, is the part with rules behind it: outside the US a link to one's own
 * site needs Apple's External Link Account Entitlement, which permits managing an
 * account, forbids naming a price, and wants the link formatted as a plain text link
 * that names the domain, shown behind Apple's own interstitial sheet. So the label is
 * `PROFILE_COPY.manageAccount` and never an invitation to raise a contribution; the button form
 * and the missing sheet are open together with the address, and ADR 0020 records all
 * three. Separate from
 * the door's own link, which is an upgrade offer to somebody who has no access, so
 * that the two can be decided apart.
 */
const ACCOUNT_URL = 'https://correctiv.org/unterstuetzen/';

/**
 * Why the app is open, in the reader's words. Mirrors `EntitlementSource`.
 *
 * Typed as the record rather than left to inference, so a fourth source fails to
 * compile here instead of leaving this row blank.
 */
const SOURCE_LABELS: Record<NonNullable<Entitlement['source']>, MessageDescriptor> = defineMessages(
  {
    paid: { id: 'profile.source.paid', defaultMessage: 'your contribution' },
    'local-bundle': { id: 'profile.source.localBundle', defaultMessage: 'your local subscription' },
    trial: { id: 'profile.source.trial', defaultMessage: 'your trial' },
  },
);

/**
 * The three newsletters from the concept. State lives in the core store, so a
 * choice survives a restart.
 *
 * A newsletter's NAME is its name in every language — the same exception the door
 * makes for the wordmark — so only the line under it is a message.
 */
const NEWSLETTERS: Array<{ key: NewsletterKey; label: string; description: MessageDescriptor }> = [
  { key: 'spotlight', label: 'Spotlight', description: PROFILE_COPY.spotlight },
  { key: 'spotlightCh', label: 'Spotlight Schweiz', description: PROFILE_COPY.spotlightCh },
  { key: 'klima', label: 'Klima', description: PROFILE_COPY.klima },
];

/** How many investigations the impact card names. */
const PROFILE_IMPACT_COUNT = 3;

/**
 * How long they have been aboard — rough, but never "for 0 months".
 *
 * Tolerates a missing date, because one is reachable: an entitlement persisted by a
 * build before `memberSince` existed hydrates without it and is kept until the next
 * sign-in (see `Entitlement.memberSince`). An empty card is worse than a sentence
 * that does not count months.
 *
 * `hasArticles` exists because the list is loaded rather than bundled at module
 * scope: for the moment before the feed answers there is nothing to introduce, and
 * a sentence ending in a colon over an empty card reads as a defect. It reaches the
 * message as a `select` argument rather than as a choice between two ids, so the
 * clause it turns on stays inside the sentence it belongs to.
 *
 * Takes the `IntlShape` rather than calling the hook, because it is not a component
 * and the two states it answers for are the caller's to know.
 */
function impactLine(intl: IntlShape, memberSince: string | null, hasArticles: boolean): string {
  const articles = hasArticles ? 'some' : 'none';
  if (!memberSince) return intl.formatMessage(PROFILE_COPY.impactAnonymous, { articles });
  const months = Math.max(
    1,
    Math.round((Date.now() - new Date(memberSince).getTime()) / (30 * 864e5)),
  );
  return intl.formatMessage(PROFILE_COPY.impactSince, { months, articles });
}

/**
 * One label/value line in the membership card.
 *
 * `shrink text-right` is the guard against a value wider than the whole row, and
 * not a way of keeping it on the label's line: `SplitRow` wraps, and a flex line
 * breaks before anything on it is shrunk. At 200 % system font this card reads
 * with "Stufe" over its value, left aligned, and "Zugang über" beside its own,
 * right aligned, because only the first one is too long for the row — one card,
 * two readings, both whole. Photographed in both appearance settings as
 * `screens/evidence/158-membership-rows-at-200-light.webp` and its dark twin;
 * `ui/SplitRow`'s docblock carries the argument.
 */
function MembershipRow({ label, value }: { label: string; value: string }) {
  return (
    <SplitRow align="baseline">
      <Typo variant="body-m" color="on-canvas-muted">
        {label}
      </Typo>
      <Typo variant="body-m" weight="semibold" className="shrink text-right">
        {value}
      </Typo>
    </SplitRow>
  );
}

/*
 * The profile's blocks. The screen keeps its heading and draws these in the document's
 * order; the margin each section carried moved from the element to its `Place`. The
 * Settings row is not a block of its own because it is the last row of the list the area
 * block draws, and splitting one list in two would change its pixels.
 */

export const ProfileClubCardModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const { account, entitlement } = useSession();
  return (
    <Place section={section}>
      <ClubCard
        name={account?.name ?? ''}
        tierLabel={intl.formatMessage(TIER_LABELS[entitlement?.tier ?? 'paid'])}
        memberSince={entitlement?.memberSince ?? null}
      />
    </Place>
  );
};

export const ProfileMembershipModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const locale = useLocale();
  const { entitlement } = useSession();
  const tierLabel = intl.formatMessage(TIER_LABELS[entitlement?.tier ?? 'paid']);
  return (
    <Place section={section} className="mt-l">
      <SectionCard label={intl.formatMessage(PROFILE_COPY.membershipSection)}>
        <MembershipRow label={intl.formatMessage(PROFILE_COPY.tierRow)} value={tierLabel} />
        {entitlement?.source && (
          <>
            <Hairline className="my-2xs" />
            <MembershipRow
              label={intl.formatMessage(PROFILE_COPY.sourceRow)}
              value={intl.formatMessage(SOURCE_LABELS[entitlement.source])}
            />
          </>
        )}
        {entitlement?.validUntil && (
          <>
            <Hairline className="my-2xs" />
            <MembershipRow
              label={intl.formatMessage(PROFILE_COPY.validUntilRow)}
              value={formatDateShort(entitlement.validUntil, locale)}
            />
          </>
        )}
        {entitlement && entitlement.localAreas.length > 0 && (
          <>
            <Hairline className="my-2xs" />
            <MembershipRow
              label={intl.formatMessage(PROFILE_COPY.localAreasRow)}
              value={entitlement.localAreas.join(', ')}
            />
          </>
        )}
        <Button
          title={intl.formatMessage(PROFILE_COPY.manageAccount)}
          variant="secondary"
          fullWidth
          onPress={() => openExternal(ACCOUNT_URL)}
          className="mt-s"
        />
        <Typo variant="body-s" color="on-canvas-muted" className="mt-s">
          {intl.formatMessage(PROFILE_COPY.manageAccountNote)}
        </Typo>
      </SectionCard>
    </Place>
  );
};

export const ProfileImpactModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const { entitlement } = useSession();
  /**
   * The impact card's investigations come through the store, not out of the generated
   * bundle (`web-target.test.ts` keeps the direct import from coming back). That
   * `recherchen` also carries fact checks is the core's to know.
   */
  const impactArticles = useInvestigations(PROFILE_IMPACT_COUNT);
  return (
    <Place section={section} className="mt-m">
      <SectionCard label={intl.formatMessage(PROFILE_COPY.impactSection)} tone="surface">
        <Typo variant="body-m">
          {impactLine(intl, entitlement?.memberSince ?? null, impactArticles.length > 0)}
        </Typo>
        {/*
          A LINK, not a paragraph that happens to be tappable: the Pressable carries the
          role, the name and the press state; the Typo keeps the type.
        */}
        {impactArticles.map((article) => (
          <Pressable
            key={article.url}
            onPress={() => openArticle(article)}
            accessibilityRole="link"
            accessibilityLabel={article.title}
            className="mt-s justify-center active:opacity-70"
            /*
             * One line of `body-m` is 23 dp, and these are stacked directly under one
             * another, which is the arrangement a thumb lands between (#102); the box
             * can grow because the gap between them is a margin.
             */
            style={{ minHeight: sizes.tapTarget }}
          >
            <Typo variant="body-m" weight="semibold" numberOfLines={2}>
              {article.title}
            </Typo>
          </Pressable>
        ))}
      </SectionCard>
    </Place>
  );
};

export const ProfileAreaModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const reachable = useReachable();
  const saved = useSavedArticles();
  const savedEpisodes = useSavedEpisodes();
  return (
    <Place section={section} className="mt-m">
      <Overline label={intl.formatMessage(PROFILE_COPY.areaSection)} />
      <View className="mt-2xs">
        {reachable('quarterly-report') && (
          <NavCard
            icon="document-text-outline"
            title={quarterlyReport.quarter}
            subtitle={intl.formatMessage(PROFILE_COPY.reportSubtitle)}
            club
            onPress={() => router.push('/bericht')}
          />
        )}
        {reachable('early-access') && (
          <NavCard
            icon="sparkles-outline"
            title={intl.formatMessage(PROFILE_COPY.backstage)}
            subtitle={intl.formatMessage(PROFILE_COPY.backstageSubtitle)}
            club
            onPress={() => router.push('/backstage')}
          />
        )}
        {reachable('saved') && !flagSet(section.settings, AREA_HIDE_SAVED) && (
          <NavCard
            icon="bookmark-outline"
            title={intl.formatMessage(PROFILE_COPY.saved)}
            subtitle={intl.formatMessage(PROFILE_COPY.savedCount, {
              count: saved.length + savedEpisodes.length,
            })}
            onPress={() => router.push('/gespeichert')}
          />
        )}
        <NavCard
          icon="settings-outline"
          title={intl.formatMessage(PROFILE_COPY.settings)}
          subtitle={intl.formatMessage(PROFILE_COPY.settingsSubtitle)}
          onPress={() => router.push('/einstellungen')}
        />
      </View>
    </Place>
  );
};

export const ProfileNewsletterModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const actions = useCoreActions();
  const settings = useSettings();
  return (
    <Place section={section} className="mt-m">
      <SectionCard label={intl.formatMessage(PROFILE_COPY.newsletterSection)}>
        {NEWSLETTERS.map((newsletter, i) => (
          <View key={newsletter.key}>
            {i > 0 && <Hairline className="my-2xs" />}
            <SettingRow
              label={newsletter.label}
              description={intl.formatMessage(newsletter.description)}
              value={settings.newsletter[newsletter.key]}
              onValueChange={(value) => actions.settings.setNewsletter(newsletter.key, value)}
            />
          </View>
        ))}
      </SectionCard>
    </Place>
  );
};

/**
 * One group of the account screen: a list of rows on a white surface, from
 * `data/account-groups`. The document names the group; this block reads the stores the
 * rows point at (saved count, follows, the push switches, the session) and leaves a row or
 * a whole group out when its source is not there.
 */
export const SettingsGroupModule: HomeModule = ({ section }) => {
  const intl = useIntl();
  const actions = useCoreActions();
  const settings = useSettings();
  const reachable = useReachable();
  const { account } = useSession();
  const saved = useSavedArticles();
  const followed = useFollowedDossiers();
  const shows = useFollowedShows();
  const savedEpisodes = useSavedEpisodes();
  const library = usePodcastLibrary();
  const interests = useSelectedInterests();

  const id = choiceOf(section.settings, GROUP_ID);
  const group = accountGroups.find((candidate) => candidate.id === id);
  if (!group) return null;
  if (group.needs === 'account' && !account) return null;
  if (group.needs === 'saved' && !reachable('saved')) return null;

  const say = (text: GroupRow['title']) =>
    typeof text === 'string' ? text : intl.formatMessage(text);
  const counts = {
    'saved-count': saved.length,
    'saved-episodes': savedEpisodes.length,
    'followed-dossiers': followed.length,
    'followed-shows': shows.length,
    'selected-interests': interests.length,
  };
  const screens = screenIds();

  const rows: GroupListRow[] = [];
  for (const row of group.rows) {
    const base = { id: row.id, label: say(row.title) };
    const value = row.value ? String(counts[row.value]) : undefined;
    if (row.notification) {
      const key = row.notification;
      rows.push({
        ...base,
        trailing: 'switch',
        on: settings.notifications[key],
        onToggle: (on) => actions.settings.setNotification(key, on),
      });
    } else if (row.action === 'sign-out') {
      rows.push({
        ...base,
        trailing: 'none',
        danger: true,
        onPress: () => actions.session.signOut(),
      });
    } else if (row.target?.kind === 'external') {
      const url = row.target.url;
      rows.push({ ...base, value, trailing: 'external', onPress: () => openExternal(url) });
    } else if (row.target?.kind === 'route') {
      const path = row.target.path;
      rows.push({ ...base, value, onPress: () => router.push(path) });
    } else if (row.target?.kind === 'screen') {
      const target = row.target.id;
      if (!screens.includes(target)) continue;
      rows.push({ ...base, value, onPress: () => router.navigate(screenHref(target) as never) });
      if (row.value === 'followed-shows') {
        for (const id of shows) {
          const show = library.series.find((s) => s.id === id);
          if (!show) continue;
          rows.push({
            id: `show-${id}`,
            label: show.title,
            onPress: () => router.push({ pathname: '/serie/[id]', params: { id } }),
          });
        }
      }
    }
  }
  if (rows.length === 0) return null;

  return (
    <Place section={section} className="mt-m">
      <GroupList
        heading={group.heading ? intl.formatMessage(group.heading) : undefined}
        hint={group.hint ? intl.formatMessage(group.hint) : undefined}
        rows={rows}
      />
    </Place>
  );
};
