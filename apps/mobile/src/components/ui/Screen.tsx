import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { useFloatingBarInset } from '@/lib/navigation/floatingBar';
import { useHeaderButtons, type HeaderButton } from '@/lib/navigation/headerButtons';
import {
  createScrollTicks,
  ScrollTicksContext,
  ViewportHeightContext,
} from '@/lib/navigation/scrollTicks';
import { spacingPx } from '@/lib/theme';

import { ContentColumn } from './ContentColumn';
import { GlassButton, GLASS_BUTTON_SIZE } from './GlassButton';
import { SafeAreaView } from './SafeAreaView';

export type ScreenProps = {
  children: ReactNode;
  /** Scrolling content (the default), or a fixed screen. */
  scroll?: boolean;
  /** Drop the default horizontal padding (px-m) — for edge-to-edge lists and heroes. */
  noPadding?: boolean;
  className?: string;
  /**
   * The page's colour. `canvas` everywhere but under a document screen's sections, which
   * are framed in `canvas` themselves and need the page to show between them.
   */
  tone?: 'canvas' | 'background';
};

type PageTone = NonNullable<ScreenProps['tone']>;

const Tone = createContext<PageTone>('canvas');

/**
 * The colour of the page under the caller. A fill that is `surface` on a `canvas` page is
 * the page's own colour on a `background` one, since the two share a value, so a component
 * that draws a filled field asks here which of the two it is on.
 */
export function usePageTone(): PageTone {
  return useContext(Tone);
}

/**
 * The height of the band the round buttons float in: their gap to the top, the buttons,
 * and the gap to the first section below. The page scrolls under it.
 */
const NAV_BAND = spacingPx.xs + GLASS_BUTTON_SIZE + spacingPx.s;

const Band = createContext(0);

/**
 * How far the page's first section sits below the top because the round buttons float
 * above it, and 0 where there are none. The mark of `screen-header` is drawn in that band,
 * between the two buttons, and pulls itself up into it by this much.
 */
export function useNavBand(): number {
  return useContext(Band);
}

/**
 * The screen scaffold: page surface, top safe area, optionally scrolling. Under a floating
 * tab bar the page ends above it (`useFloatingBarInset`), so the last row is not hidden.
 */
export function Screen({
  children,
  scroll = true,
  noPadding = false,
  className,
  tone = 'canvas',
}: ScreenProps) {
  const pad = noPadding ? '' : 'px-m';
  const page = tone === 'background' ? 'flex-1 bg-background' : 'flex-1 bg-canvas';
  const barInset = useFloatingBarInset();
  const buttons = useHeaderButtons();
  const viewport = useRef<View>(null);
  const ticks = useMemo(() => createScrollTicks(viewport), []);
  const [viewportHeight, setViewportHeight] = useState(0);
  const nav = buttons.start !== null || buttons.end !== null ? <NavButtons {...buttons} /> : null;
  if (scroll) {
    const band = nav === null ? 0 : NAV_BAND;
    return (
      <SafeAreaView edges={['top']} className={page}>
        {/* Its own box, so that the floating row is placed under the safe area and not in it. */}
        <View
          ref={viewport}
          className="flex-1"
          onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        >
          <ScrollView
            className="flex-1"
            contentContainerClassName={[
              pad,
              band > 0 ? '' : 'pt-m',
              'pb-2xl',
              className ?? '',
            ].join(' ')}
            contentContainerStyle={{
              ...(band > 0 ? { paddingTop: band } : {}),
              ...(barInset > 0 ? { paddingBottom: spacingPx['2xl'] + barInset } : {}),
            }}
            showsVerticalScrollIndicator={false}
            onScroll={ticks.emit}
            onMomentumScrollEnd={ticks.emit}
            onScrollEndDrag={ticks.emit}
            scrollEventThrottle={50}
          >
            <ContentColumn>
              <Band.Provider value={band}>
                <ScrollTicksContext.Provider value={ticks}>
                  <ViewportHeightContext.Provider value={viewportHeight}>
                    <Tone.Provider value={tone}>{children}</Tone.Provider>
                  </ViewportHeightContext.Provider>
                </ScrollTicksContext.Provider>
              </Band.Provider>
            </ContentColumn>
          </ScrollView>
          {nav !== null && (
            <View pointerEvents="box-none" className="absolute inset-x-0 top-0">
              {nav}
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView
      edges={['top']}
      className={page}
      style={barInset > 0 ? { paddingBottom: barInset } : undefined}
    >
      {nav}
      <ContentColumn className={['flex-1', pad, className ?? ''].join(' ')}>
        <Tone.Provider value={tone}>{children}</Tone.Provider>
      </ContentColumn>
    </SafeAreaView>
  );
}

/**
 * The row above a tab screen with the navigation's two round buttons
 * ([ADR 0089](../../../../../adr/0089-the-navigation-names-the-header-buttons.md)). On a
 * scrolling page it floats and the page passes under its glass, as in the design; an empty
 * side keeps its place so the other button does not move.
 */
function NavButtons({
  start,
  end,
}: {
  readonly start: HeaderButton | null;
  readonly end: HeaderButton | null;
}) {
  return (
    <ContentColumn pointerEvents="box-none" className="flex-row px-m pt-xs">
      <NavSide button={start} />
      <View pointerEvents="none" className="flex-1" />
      <NavSide button={end} />
    </ContentColumn>
  );
}

function NavSide({ button }: { readonly button: HeaderButton | null }) {
  return button === null ? (
    <View style={{ width: GLASS_BUTTON_SIZE }} />
  ) : (
    <GlassButton icon={button.icon.ionicon.active} label={button.label} onPress={button.onPress} />
  );
}
