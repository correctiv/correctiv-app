import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Typo } from '@/components/ui';
import { useGlass } from '@/components/ui/glass';
import { sizes } from '@/lib/theme';

const COPY = defineMessages({
  all: {
    id: 'dossier.scope.all',
    defaultMessage: 'All',
    description: 'The segment that lists every dossier on the dossiers screen.',
  },
  followed: {
    id: 'dossier.scope.followed',
    defaultMessage: 'Following',
    description: 'The segment that lists only the dossiers the reader follows.',
  },
});

export type DossierScope = 'all' | 'followed';

const SCOPES: readonly DossierScope[] = ['all', 'followed'];

/** The glass segmented control between the two round buttons: all dossiers, or the followed ones. */
export function DossierScopeBar({
  value,
  onChange,
}: {
  value: DossierScope;
  onChange: (scope: DossierScope) => void;
}) {
  const intl = useIntl();
  const glass = useGlass();
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row rounded-full border"
      style={[{ padding: 4, minHeight: sizes.tapTarget }, glass]}
    >
      {SCOPES.map((scope) => {
        const selected = scope === value;
        return (
          <Pressable
            key={scope}
            onPress={() => onChange(scope)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            className="items-center justify-center"
            style={{ minWidth: 116, minHeight: sizes.tapTarget }}
          >
            <View
              className="items-center justify-center"
              style={{
                minWidth: 116,
                minHeight: 36,
                borderRadius: 18,
                backgroundColor: selected ? 'rgba(0,0,0,0.08)' : 'transparent',
              }}
            >
              <Typo variant="body-s" weight={selected ? 'semibold' : 'normal'} numberOfLines={1}>
                {intl.formatMessage(COPY[scope])}
              </Typo>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
