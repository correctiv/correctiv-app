import { defineMessages, useIntl } from 'react-intl';
import { View } from 'react-native';

import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import { Typo } from '@/components/ui';
import { useIsNew, useLocale } from '@/lib/store/core';

const COPY = defineMessages({
  new: {
    id: 'dossier.status.new',
    defaultMessage: 'New · {date}',
    description:
      'Under a followed dossier with pieces since the last visit. {date} is the date of its newest piece as digits.',
  },
  following: {
    id: 'dossier.status.following',
    defaultMessage: 'Following',
    description: 'Under a followed dossier with nothing new since the last visit.',
  },
  followingNew: {
    id: 'dossier.status.followingNew',
    defaultMessage: 'Following · new pieces',
    description: 'Under a followed dossier that has pieces since the last visit.',
  },
});

/** The line pair under a followed dossier: what is new, and that it is followed. */
export function DossierStatus({ updatedAt }: { updatedAt: string }) {
  const intl = useIntl();
  const locale = useLocale();
  const fresh = useIsNew(updatedAt);
  return (
    <View style={{ gap: 2, paddingTop: 0, paddingRight: 8, paddingBottom: 16, paddingLeft: 16 }}>
      {fresh ? (
        <Typo variant="byline" color="accent">
          {intl.formatMessage(COPY.new, { date: formatDateNumeric(updatedAt, locale) })}
        </Typo>
      ) : null}
      <Typo variant="byline" color="on-canvas-muted">
        {intl.formatMessage(fresh ? COPY.followingNew : COPY.following)}
      </Typo>
    </View>
  );
}
