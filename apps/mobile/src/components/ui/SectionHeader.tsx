import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { Pressable, View } from 'react-native';

import { seeThrough, useGlass } from './glass';
import { Typo } from './Typo';
import { sizes, useColors } from '@/lib/theme';

export type SectionHeaderProps = {
  title: string;
  /** What following the heading does ("Alle ansehen"). The words only; the arrow is this file's. */
  actionLabel?: string;
  onAction?: () => void;
  /**
   * A platform's logo and name after the title ("Neu auf ▶ YouTube"). The name is
   * part of the heading's spoken name; the logo is decoration beside it.
   */
  brand?: { icon: ComponentProps<typeof Ionicons>['name']; name: string };
  /** The action leaves the app: the arrow points up and out instead of along. */
  external?: boolean;
  className?: string;
};

/** How far the pressed glass reaches past the words, sideways; the design's 10 px. */
const REACH = 10;

/**
 * Section heading, and with an action the heading is the link: the title and an arrow
 * beside it ("Nachrichten →"), as the design draws every section that leads somewhere.
 *
 * **The arrow is drawn here and is not part of `actionLabel`.** It is decoration
 * on a link, so it belongs to whoever draws the link rather than to the words, and
 * that settles two things at once: a translator is never handed a glyph to carry,
 * and the accessibility name is the sentence without it, so a screen reader says
 * the words instead of "right arrow". The three cards on Home that draw their own
 * link — `SpotlightBriefing`, `BackstageTeaser`, `EarlyAccessCard` — put it beside
 * the message in their markup for exactly that reason; here the markup is this
 * file's, so the arrow is too. It used to arrive glued to the label in a template
 * literal at two call sites on Home, which is the same decoration in the one place
 * it could not be told apart from the copy.
 *
 * **The action's words are the hint, not a second link.** The design has no "see all"
 * beside the heading; the heading itself is what is tapped, so a screen reader names
 * the section and adds `actionLabel` as what tapping it does. While pressed, a glass
 * pill shows under the heading (the tab bar's glass, `useGlass`), reaching 10 px past
 * the words on each side as in the design.
 */
export function SectionHeader({
  title,
  actionLabel,
  onAction,
  brand,
  external = false,
  className,
}: SectionHeaderProps) {
  if (!onAction) {
    return (
      <View className={['flex-row', className ?? ''].join(' ')}>
        <Heading title={title} brand={brand} grouped />
      </View>
    );
  }
  return (
    <View className={['flex-row', className ?? ''].join(' ')}>
      <HeadingLink
        title={title}
        brand={brand}
        external={external}
        hint={actionLabel}
        onPress={onAction}
      />
    </View>
  );
}

/**
 * The words, and a brand's logo and name after them. The design's 6 px between the
 * three, and the logo at the line's 20 px. `grouped` when nothing around it names the
 * heading already: inside the link the `Pressable` does, and a second accessible
 * element in it would be read twice.
 */
function Heading({
  title,
  brand,
  grouped = false,
}: {
  readonly title: string;
  readonly brand: SectionHeaderProps['brand'];
  readonly grouped?: boolean;
}) {
  const colors = useColors();
  if (!brand) return <Typo variant="headline-m">{title}</Typo>;
  return (
    <View
      className="flex-row items-center gap-2xs"
      accessible={grouped}
      accessibilityRole={grouped ? 'header' : undefined}
      accessibilityLabel={grouped ? `${title} ${brand.name}` : undefined}
    >
      <Typo variant="headline-m">{title}</Typo>
      <Ionicons name={brand.icon} size={20} color={colors['on-canvas']} />
      <Typo variant="headline-m">{brand.name}</Typo>
    </View>
  );
}

function HeadingLink({
  title,
  brand,
  external,
  hint,
  onPress,
}: {
  readonly title: string;
  readonly brand: SectionHeaderProps['brand'];
  readonly external: boolean;
  readonly hint: string | undefined;
  readonly onPress: () => void;
}) {
  const glass = useGlass();
  const colors = useColors();
  const [pressed, setPressed] = useState(false);
  /*
   * The target grows to the tap size around the words and gives the growth back as
   * negative margin, so the heading sits where a plain one does. `hitSlop` would not
   * do: the browser ignores it (#102).
   */
  const lift = Math.max(0, (sizes.tapTarget - HEADING_LINE) / 2);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="link"
      accessibilityLabel={brand ? `${title} ${brand.name}` : title}
      accessibilityHint={hint}
      className="flex-row items-center"
      style={{
        marginVertical: -lift,
        paddingVertical: lift,
        marginHorizontal: -REACH,
        paddingHorizontal: REACH,
      }}
    >
      {pressed && (
        <View
          pointerEvents="none"
          className="absolute inset-x-0 rounded-full border"
          style={[
            glass,
            {
              // The design's grey (#efeff2 at 70 %): the bar's glass is the page's own
              // colour and would vanish on the section it sits on.
              backgroundColor: seeThrough(colors['on-canvas'], 0.07),
              top: lift - GLASS_OVERHANG,
              bottom: lift - GLASS_OVERHANG,
            },
          ]}
        />
      )}
      <Heading title={title} brand={brand} />
      <Typo variant="headline-l" color="on-canvas-muted" className="ml-2xs" accessible={false}>
        {external ? '↗' : '→'}
      </Typo>
    </Pressable>
  );
}

/** One line of `headline-m`, which the target is measured from. */
const HEADING_LINE = 25;

/** How far the pressed glass reaches above and below the line (35 against 25 in the design). */
const GLASS_OVERHANG = 5;
