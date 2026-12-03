import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { seeThrough, useGlass } from './glass';
import { Typo } from './Typo';
import { sizes, useColors } from '@/lib/theme';

export type SectionHeaderProps = {
  title: string;
  /** What following the heading does ("Alle ansehen"). The words only; the arrow is this file's. */
  actionLabel?: string;
  onAction?: () => void;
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
export function SectionHeader({ title, actionLabel, onAction, className }: SectionHeaderProps) {
  if (!onAction) {
    return (
      <View className={className}>
        <Typo variant="headline-m">{title}</Typo>
      </View>
    );
  }
  return (
    <View className={['flex-row', className ?? ''].join(' ')}>
      <HeadingLink title={title} hint={actionLabel} onPress={onAction} />
    </View>
  );
}

function HeadingLink({
  title,
  hint,
  onPress,
}: {
  readonly title: string;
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
      accessibilityLabel={title}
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
      <Typo variant="headline-m">{title}</Typo>
      <Typo variant="headline-l" color="on-canvas-muted" className="ml-2xs" accessible={false}>
        →
      </Typo>
    </Pressable>
  );
}

/** One line of `headline-m`, which the target is measured from. */
const HEADING_LINE = 25;

/** How far the pressed glass reaches above and below the line (35 against 25 in the design). */
const GLASS_OVERHANG = 5;
