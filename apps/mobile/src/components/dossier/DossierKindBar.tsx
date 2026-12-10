import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, ScrollView, View } from 'react-native';

import type { DossierKind } from '@correctiv/app-core/types/models';
import { useGlass } from '@/components/ui/glass';
import { sizes, useColors } from '@/lib/theme';

import { KIND_ICONS } from './kinds';

const COPY = defineMessages({
  overview: {
    id: 'dossier.segment.overview',
    defaultMessage: 'Overview',
    description: 'The segment that shows a dossier page as a whole, not filtered by type.',
  },
  research: {
    id: 'dossier.segment.research',
    defaultMessage: 'Investigations',
    description: 'The segment that shows only the research pieces of a dossier.',
  },
  factcheck: {
    id: 'dossier.segment.factcheck',
    defaultMessage: 'Fact checks',
    description: 'The segment that shows only the fact checks of a dossier.',
  },
});

export type DossierSegment = 'overview' | DossierKind;

const ICONS: Record<DossierSegment, React.ComponentProps<typeof Ionicons>['name']> = {
  overview: 'layers-outline',
  ...KIND_ICONS,
};

/**
 * The glass bar of icon-only segments beside the back button: the overview, then one segment
 * for each kind of piece the dossier holds. It scrolls sideways, as it may hold more.
 */
export function DossierKindBar({
  kinds,
  value,
  onChange,
}: {
  kinds: readonly DossierKind[];
  value: DossierSegment;
  onChange: (segment: DossierSegment) => void;
}) {
  const intl = useIntl();
  const glass = useGlass();
  const colors = useColors();
  const segments: DossierSegment[] = ['overview', ...kinds];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="rounded-full border"
      style={[{ flexGrow: 0, flexShrink: 1, width: segments.length * 44 + 8 }, glass]}
      contentContainerStyle={{ paddingHorizontal: 4, alignItems: 'center' }}
      accessibilityRole="tablist"
    >
      {segments.map((segment) => {
        const selected = segment === value;
        return (
          <Pressable
            key={segment}
            onPress={() => onChange(segment)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={intl.formatMessage(COPY[segment])}
            className="items-center justify-center"
            style={{ minWidth: 44, minHeight: sizes.tapTarget }}
          >
            <View
              className="items-center justify-center"
              style={{
                width: 44,
                height: 36,
                borderRadius: 18,
                backgroundColor: selected ? 'rgba(0,0,0,0.08)' : 'transparent',
              }}
            >
              <Ionicons
                name={ICONS[segment]}
                size={22}
                color={selected ? colors.accent : colors['on-canvas']}
              />
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
