import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { formatDateNumeric } from '@correctiv/app-core/lib/format';
import type { DossierKind, DossierStack as Stack } from '@correctiv/app-core/types/models';

import { Typo } from '@/components/ui';
import { useLocale } from '@/lib/store/core';
import { linearGradient, sizes, useColors } from '@/lib/theme';

/**
 * Everything a dossier teaser says, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/home.ts` (ADR 0026 §6).
 */
export const COPY = defineMessages({
  meta: {
    id: 'home.dossier.meta',
    defaultMessage: 'Last update {date} · {count, plural, one {# piece} other {# pieces}}',
    description:
      'The line under a dossier title. {date} is the date of its newest piece as digits, {count} how many pieces it holds in all.',
  },
  label: {
    id: 'home.dossier.label',
    defaultMessage:
      '{title}, {kicker}. Last update {date}, {count, plural, one {# piece} other {# pieces}}',
    description:
      "A dossier teaser's spoken name. {title} is the dossier's title, {kicker} its topic, {date} the date of its newest piece and {count} how many pieces it holds in all.",
  },
});

/** One sheet behind the teaser: how far it sits right and down, how tall, how much white lies on it. */
const SHEETS = [
  { dx: 7, dy: 8, height: 444, wash: 0.18 },
  { dx: 13, dy: 16, height: 428, wash: 0.36 },
  { dx: 17, dy: 24, height: 412, wash: 0.54 },
  { dx: 21, dy: 32, height: 396, wash: 0.72 },
  { dx: 24, dy: 40, height: 380, wash: 0.9 },
] as const;

/**
 * Black over the top for the icons, clear through the middle, nearly black under the text.
 * A stop's place is part of the design, so it is written as a percentage and not a height.
 */
const SHADE = linearGradient(
  'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.92) 100%)',
);

/** The field behind a picture that has not loaded, and the teaser when it has none. */
const PICTURE_FIELD = '#1a1a1a';

/** White on a photograph, in light and dark alike. */
const ON_PICTURE = 'always-light' as const;

const KIND_ICONS: Record<DossierKind, React.ComponentProps<typeof Ionicons>['name']> = {
  research: 'newspaper-outline',
  factcheck: 'checkmark-circle-outline',
};

const FILL = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } as const;

function Picture({ uri }: { uri: string | null }) {
  return (
    <View style={[FILL, { backgroundColor: PICTURE_FIELD }]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={FILL}
          alt=""
          accessible={false}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={uri}
        />
      ) : null}
    </View>
  );
}

/**
 * One dossier as a stack: the teaser on top, and behind it up to five sheets, each the
 * picture of an older article under a layer of white that thickens towards the back.
 *
 * The whole teaser is one button, named by title, topic, last update and count. The sheets
 * and the icons are decoration, and are kept from assistive technology: a sheet says
 * nothing a count does not, and the kinds are what the topic line already implies.
 *
 * The stack runs to the right by the reach of its last sheet, so the teaser is narrower than
 * the space it is given by exactly that.
 */
export function DossierStack({
  stack,
  onPress,
}: {
  stack: Stack;
  onPress: (stack: Stack) => void;
}) {
  const intl = useIntl();
  const locale = useLocale();
  const colors = useColors();
  const date = formatDateNumeric(stack.updatedAt, locale);
  const values = { date, count: stack.count };
  const sheets = SHEETS.slice(0, stack.sheets.length);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={intl.formatMessage(COPY.label, {
        title: stack.title,
        kicker: stack.kicker,
        ...values,
      })}
      onPress={() => onPress(stack)}
      style={{ minHeight: sizes.dossierHeight }}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={FILL}
      >
        {/* Back to front, so the palest sheet is drawn first. The index counts down rather
            than the list being turned round: `reverse` mutates and `toReversed` is not
            certain on Hermes (see `wp.service.ts`). */}
        {sheets
          .map((_, k) => sheets.length - 1 - k)
          .map((i) => ({ sheet: sheets[i], uri: stack.sheets[i] }))
          .map(({ sheet, uri }) => (
            <View
              key={sheet.dx}
              style={{
                position: 'absolute',
                top: sheet.dy,
                left: sheet.dx,
                right: sizes.dossierReach - sheet.dx,
                height: sheet.height,
                overflow: 'hidden',
              }}
            >
              <Picture uri={uri} />
              <View style={[FILL, { backgroundColor: colors[ON_PICTURE], opacity: sheet.wash }]} />
            </View>
          ))}
      </View>

      <View
        className="justify-end"
        style={{
          minHeight: sizes.dossierHeight,
          marginRight: sizes.dossierReach,
          overflow: 'hidden',
        }}
      >
        <Picture uri={stack.cover} />
        <View style={[FILL, SHADE]} />
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="absolute right-sm top-sm flex-row gap-xs"
        >
          {stack.kinds.map((kind) => (
            <Ionicons key={kind} name={KIND_ICONS[kind]} size={22} color={colors[ON_PICTURE]} />
          ))}
        </View>
        <View className="px-sm" style={{ paddingBottom: sizes.dossierBandBottom, gap: 1 }}>
          <Typo variant="kicker-compact" weight="semibold" color={ON_PICTURE} numberOfLines={1}>
            {stack.kicker}
          </Typo>
          <Typo variant="headline-xl" color={ON_PICTURE} numberOfLines={3}>
            {stack.title}
          </Typo>
          <Typo variant="byline" color={ON_PICTURE} className="mt-2xs">
            {intl.formatMessage(COPY.meta, values)}
          </Typo>
        </View>
      </View>
    </Pressable>
  );
}
