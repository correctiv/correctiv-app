import { defineMessages, useIntl } from 'react-intl';
import { View } from 'react-native';

import { Typo } from '@/components/ui';

const COPY = defineMessages({
  emptyTitle: {
    id: 'dossier.followed.emptyTitle',
    defaultMessage: 'You are not following any dossier yet',
    description: 'The heading shown on the followed list when it is empty.',
  },
  emptyHint: {
    id: 'dossier.followed.emptyHint',
    defaultMessage: 'Open a dossier and tap "Follow". It will appear here.',
    description:
      'The hint under the heading of an empty followed list. "Follow" is the name of the button on a dossier page.',
  },
});

/** What the followed list says when nothing is followed, and how to change that. */
export function DossierFollowedEmpty() {
  const intl = useIntl();
  return (
    <View className="items-center px-sm py-l" style={{ gap: 4 }}>
      <Typo variant="headline-s" className="text-center">
        {intl.formatMessage(COPY.emptyTitle)}
      </Typo>
      <Typo variant="body-m" color="on-canvas-muted" className="text-center">
        {intl.formatMessage(COPY.emptyHint)}
      </Typo>
    </View>
  );
}
