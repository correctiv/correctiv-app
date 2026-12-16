import { router, Slot, usePathname } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabBar, TAB_BAR_GAP, TAB_BAR_HEIGHT } from '@/components/ui/BottomTabBar';
import { NavRail } from '@/components/ui/NavRail';
import { MiniPlayer, MINI_PLAYER_SPACE } from '@/components/player/MiniPlayer';
import { useAudioIsActive } from '@/lib/audio/useAudio';
import { FloatingBarInset } from '@/lib/navigation/floatingBar';
import { HeaderButtonsProvider } from '@/lib/navigation/headerButtons';
import { useForgetLinkEntriesOnLeave } from '@/lib/navigation/linkEntry';
import { activeTabOf, tabHref } from '@/lib/navigation/tabRoutes';
import { useTabs } from '@/lib/navigation/tabWords';
import { sizes, spacingPx } from '@/lib/theme';

/**
 * The shell around every screen: the bar, the rail on a tablet, and the mini player.
 *
 * **One file for every platform, and a bar the app draws.** The system's tab bar needs a
 * route file per tab, and a tab is a screen now, an address `/s/<id>` that a document
 * brings and a document takes away
 * ([ADR 0079](../../../../../adr/0079-the-app-draws-its-tabs-from-the-layout.md)). What the
 * platform's bar gave, and this one does not, is listed there. The design draft's own bar is
 * what the web always had, so the three targets are one product now.
 *
 * What it draws follows `kind`: no screen is the empty state with no bar, one screen is that
 * screen with no bar, and two or more is the bar, or the rail from `sizes.railBreakpoint` up.
 * A screen the layout carries is a tab, a row behind "Mehr", or an address that leads
 * nowhere, and nothing here knows which; the core's arrangement does.
 *
 * `Slot` and no navigator, so a tab press is a navigation to an address and the history,
 * the back button and the URL are the router's. A tab does not keep its scroll position,
 * which the navigator did and this does not: the screens are documents and re-draw cheaply.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  useForgetLinkEntriesOnLeave();
  const tabs = useTabs();
  const { bar } = tabs;
  const drawn = bar.kind === 'tabs';
  const rail = drawn && width >= sizes.railBreakpoint;
  const active = activeTabOf(pathname, bar);
  const select = (tab: string) => {
    if (tab !== active) router.navigate(tabHref(tab) as never);
  };
  // The pill floats: on the home indicator's inset where the device has one, a short gap
  // above the edge where it does not.
  const barBottom = Math.max(insets.bottom, spacingPx.s);
  const barInset = drawn && !rail ? TAB_BAR_HEIGHT + barBottom : 0;
  // The card floats over the page too, so the page ends above it while something is loaded.
  const playing = useAudioIsActive();
  const miniSpace = playing && !rail ? MINI_PLAYER_SPACE : 0;

  return (
    <View className="flex-1 flex-row">
      {rail ? <NavRail active={active} onSelect={select} insets={insets} /> : null}
      <View className="flex-1">
        <View className="flex-1">
          <FloatingBarInset.Provider value={barInset + miniSpace}>
            {/* Over a tab only: a screen opened from a button is not one, and draws a way back. */}
            <HeaderButtonsProvider tabs={tabs} off={active === null}>
              <Slot />
            </HeaderButtonsProvider>
          </FloatingBarInset.Provider>
        </View>
        {drawn && !rail ? (
          <View
            pointerEvents="box-none"
            className="absolute left-0 right-0"
            style={{ bottom: barBottom, paddingHorizontal: TAB_BAR_GAP }}
          >
            <BottomTabBar active={active} onSelect={select} />
          </View>
        ) : null}
        {/*
          The mini player sits ABOVE the tab bar, the arrangement the design draft uses,
          as an overlay and NOT through a navigator's `tabBar` prop: importing
          `BottomTabBar` from `expo-router/tabs` pulled a second React instance into the bundle
          and the app died on startup with React error #321 (ADR 0004). On the rail it lives in
          the rail. `box-none` lets taps through while nothing is playing, when MiniPlayer
          renders null and this is an empty, invisible row.
        */}
        {rail ? null : (
          <View
            pointerEvents="box-none"
            className="absolute left-0 right-0"
            style={{
              bottom: barInset > 0 ? barInset + spacingPx.xs : Math.max(insets.bottom, spacingPx.s),
              paddingHorizontal: sizes.pageGutter,
            }}
          >
            <MiniPlayer />
          </View>
        )}
      </View>
    </View>
  );
}
