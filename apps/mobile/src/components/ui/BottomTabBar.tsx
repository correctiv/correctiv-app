import { Ionicons } from '@expo/vector-icons';
import { Pressable, useWindowDimensions, View, type ViewStyle } from 'react-native';

import { useTabs } from '@/lib/navigation/tabWords';
import { spacingPx, useColors } from '@/lib/theme';

import { ScaledText } from './ScaledText';

/**
 * The pill's height, explicit because the mini player has to sit exactly on top of the bar and
 * needs a value both sides agree on. Left unset the bar would be as tall as its tallest label,
 * which grows with the text size. What lies around the pill is `TAB_BAR_GAP` and the caller's.
 */
export const TAB_BAR_HEIGHT = 62;

/** The room between the pill and the screen's edges, and above the pill to the mini player. */
export const TAB_BAR_GAP = spacingPx.sm;

/** The pill's inner padding, which is the ring the selected tab's shape keeps to the edge. */
const PILL_INSET = spacingPx['3xs'];

/**
 * The system font scale up to which five labels still fit across the bar, and the one
 * number in this file that was measured rather than chosen.
 *
 * Photographed on `Medium_Phone_API_36`, 1080x2400 at 420dpi, one shot per step of Android's
 * own slider, **on the platform's bar that this one replaced**
 * ([ADR 0079](../../../../../adr/0079-the-app-draws-its-tabs-from-the-layout.md)), which
 * laid five items out at a fifth of the width each, as this does:
 *
 *  - **1.0, 1.15** — five labels, whole, with clear space between them.
 *  - **1.3** — five labels, whole, the gap down to about two pixels. The last step that is
 *    legible.
 *  - **1.5** — two labels touching and a third truncated into the fourth.
 *  - **2.0** — `Entde…Media…Mitm…`, the picture in
 *    [#158](https://github.com/correctiv/correctiv-app/issues/158).
 *
 * **Carried over and not re-measured on this bar**, which is the open question the ADR
 * names. `__tests__/tab-bar-labels.test.ts` pins the inputs (the five German words, this
 * number as written here, one shipped language), and when it goes red the answer is
 * `OUT=out/a11y bash screens/tools/tour-a11y.sh`, not an edit to the test. The web has no
 * system font scale (`fontScale` is 1 there), so on that target this never fires. The system's
 * bar on iOS and Android reads the same number (`app/(tabs)/_layout.tsx`).
 */
export const LABELS_FIT_UP_TO = 1.3;

export type BottomTabBarProps = {
  /** The active tab's id, or null when the address is on none. */
  active: string | null;
  /** Called with the tab's id when it is pressed. */
  onSelect: (tab: string) => void;
};

/**
 * `#rrggbb` with an alpha. The bar's fills are the page's own colours seen through, so they
 * follow the scheme where a fixed grey would not.
 */
function seeThrough(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/**
 * The tab bar on a phone: one control, drawn by the app on the web.
 *
 * A pill that floats over the page, as the design draft has it: the page scrolls on under it
 * and shows through, the selected tab sits on a rounded shape of its own, and every tab shows
 * its filled glyph, the accent marking the selected one. The draft's glass is a translucent
 * `canvas` with a blur behind it; the browser draws the blur, and a host that cannot sees the
 * translucent fill alone. The caller places it (`app/(tabs)/_layout.web.tsx`) and keeps the
 * page clear of it through `FloatingBarInset`.
 *
 * The same words as the rail's (`useTabs`), and a one-line label in
 * `SourceSans3_600SemiBold`. It is the app's own because the tabs are screens now and a screen
 * is an address ([ADR 0079](../../../../../adr/0079-the-app-draws-its-tabs-from-the-layout.md)):
 * the platform's bar needs one route file per tab. On iOS the system's bar is the floating
 * glass one already, which is why the native shell keeps it.
 */
export function BottomTabBar({ active, onSelect }: BottomTabBarProps) {
  const colors = useColors();
  const { bar, words } = useTabs();
  const { fontScale } = useWindowDimensions();
  // Above the measured scale only the selected tab keeps its label, which the platform's bar
  // did too: the others are a glyph, and TalkBack still announces them by name.
  const labelsFit = fontScale <= LABELS_FIT_UP_TO;
  const glass = {
    backgroundColor: seeThrough(colors.canvas, 0.82),
    borderColor: seeThrough(colors['on-canvas'], 0.1),
    boxShadow: '0 8px 15px rgba(0, 0, 0, 0.06)',
    // Read by the web only; the native style types do not know it.
    backdropFilter: 'blur(16px) saturate(1.6)',
  } as ViewStyle;
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row rounded-full border"
      style={[{ height: TAB_BAR_HEIGHT, padding: PILL_INSET }, glass]}
    >
      {bar.tabs.map((tab) => {
        const word = words[tab]!;
        const selected = active === tab;
        const tint = selected ? colors.accent : colors['on-canvas'];
        return (
          <Pressable
            key={tab}
            onPress={() => onSelect(tab)}
            className="flex-1 items-center justify-center rounded-full"
            style={{
              paddingHorizontal: spacingPx['3xs'],
              backgroundColor: selected ? seeThrough(colors['on-canvas'], 0.08) : undefined,
            }}
            accessibilityRole="tab"
            accessibilityLabel={word.label}
            accessibilityState={{ selected }}
          >
            <Ionicons name={word.icon.ionicon.active} size={24} color={tint} />
            {labelsFit || selected ? (
              <ScaledText
                numberOfLines={1}
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={{
                  color: tint,
                  fontFamily: 'SourceSans3_600SemiBold',
                  fontSize: 11,
                  marginTop: spacingPx['4xs'],
                  textAlign: 'center',
                }}
              >
                {word.label}
              </ScaledText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
