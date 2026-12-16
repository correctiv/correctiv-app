import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useIntl } from 'react-intl';
import { Platform, ScrollView, View, type ScrollViewProps } from 'react-native';

import { goBack } from '@/lib/navigation/goBack';
import { useFloatingBarInset } from '@/lib/navigation/floatingBar';
import { useHeaderButtons, type HeaderButton } from '@/lib/navigation/headerButtons';
import {
  createScrollTicks,
  ScrollTicksContext,
  SNAP_SCROLLER,
  ViewportHeightContext,
} from '@/lib/navigation/scrollTicks';
import { linearGradient, spacingPx } from '@/lib/theme';

import { ContentColumn } from './ContentColumn';
import { GlassButton, GLASS_BUTTON_SIZE } from './GlassButton';
import { GlassPill } from './GlassPill';
import { HEADER_COPY } from './ScreenHeaderBar';
import { SafeAreaView } from './SafeAreaView';

export type ScreenProps = {
  children: ReactNode;
  /** Scrolling content (the default), or a fixed screen. */
  scroll?: boolean;
  /** Drop the page margin (`px-sm`, `sizes.pageGutter`) — for edge-to-edge lists and heroes. */
  noPadding?: boolean;
  className?: string;
  /**
   * The page's colour. `canvas` everywhere but under a document screen's sections, which
   * are framed in `canvas` themselves and need the page to show between them.
   */
  tone?: 'canvas' | 'background';
  /** Joins a way back to the first round button in one glass pill, for a tab entered from another. */
  backPill?: boolean;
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

const NavCenter = createContext<(node: ReactNode) => void>(() => {});

/**
 * Puts `node` between the two round buttons above the page while the caller is mounted, as
 * the segmented control of a screen does. Nothing is drawn where the screen has no buttons.
 */
export function useNavCenter(node: ReactNode): void {
  const set = useContext(NavCenter);
  useEffect(() => {
    set(node);
    return () => set(null);
  }, [set, node]);
}

/**
 * The shade the page scrolls under at the top, so the round buttons stay legible over a
 * photograph. It stays put while the page moves. The design draws it 68 px tall, a little
 * deeper than the band, and blurs what is behind it by 3 px; the blur is left out, because
 * a plain view cannot blur what is behind it on a device and web alone would differ.
 */
const SCRIM_HEIGHT = 68;
const SCRIM = linearGradient(
  'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.08) 45%, rgba(0,0,0,0) 100%)',
);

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
  backPill = false,
}: ScreenProps) {
  const pad = noPadding ? '' : 'px-sm';
  const page = tone === 'background' ? 'flex-1 bg-background' : 'flex-1 bg-canvas';
  const barInset = useFloatingBarInset();
  const buttons = useHeaderButtons();
  const viewport = useRef<View>(null);
  const content = useRef<View>(null);
  const [snapPoints, setSnapPoints] = useState<readonly number[]>([]);
  const ticks = useMemo(() => createScrollTicks(viewport, content, setSnapPoints), []);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [center, setCenter] = useState<ReactNode>(null);
  const nav =
    buttons.start !== null || buttons.end !== null ? (
      <NavButtons {...buttons} center={center} backPill={backPill} />
    ) : null;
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
            style={SNAP_SCROLLER}
            {...nativeSnapping(content, snapPoints)}
            onScroll={ticks.emit}
            onMomentumScrollEnd={ticks.emit}
            onScrollEndDrag={ticks.emit}
            scrollEventThrottle={50}
          >
            <ContentColumn>
              <Band.Provider value={band}>
                <ScrollTicksContext.Provider value={ticks}>
                  <ViewportHeightContext.Provider value={viewportHeight}>
                    <NavCenter.Provider value={setCenter}>
                      <Tone.Provider value={tone}>{children}</Tone.Provider>
                    </NavCenter.Provider>
                  </ViewportHeightContext.Provider>
                </ScrollTicksContext.Provider>
              </Band.Provider>
            </ContentColumn>
          </ScrollView>
          {nav !== null && (
            <View pointerEvents="box-none" className="absolute inset-x-0 top-0">
              <View
                pointerEvents="none"
                className="absolute inset-x-0 top-0"
                style={[{ height: SCRIM_HEIGHT }, SCRIM]}
              />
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
 * The scroller's snapping on a device: rest at the offsets the blocks named, and scroll
 * freely above the first and below the last, so only the stretch between them snaps.
 * `fast` only while there are offsets, since it changes how every fling on the screen ends.
 * On web the scroller snaps by CSS (`SNAP_SCROLLER`) and gets none of this.
 */
function nativeSnapping(
  content: RefObject<View | null>,
  points: readonly number[],
): Partial<ScrollViewProps> {
  if (Platform.OS === 'web') return {};
  return {
    innerViewRef: content as RefObject<View>,
    ...(points.length > 0
      ? {
          snapToOffsets: [...points],
          snapToStart: false,
          snapToEnd: false,
          decelerationRate: 'fast',
        }
      : {}),
  };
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
  center,
  backPill,
}: {
  readonly start: HeaderButton | null;
  readonly end: HeaderButton | null;
  readonly center?: ReactNode;
  readonly backPill: boolean;
}) {
  return (
    <ContentColumn pointerEvents="box-none" className="flex-row px-sm pt-xs">
      <NavSide button={start} backPill={backPill} />
      <View pointerEvents="box-none" className="flex-1 items-center">
        {center}
      </View>
      <NavSide button={end} />
    </ContentColumn>
  );
}

function NavSide({
  button,
  backPill = false,
}: {
  readonly button: HeaderButton | null;
  readonly backPill?: boolean;
}) {
  const intl = useIntl();
  if (backPill && button !== null) {
    return (
      <GlassPill
        start={{
          icon: 'chevron-back',
          label: intl.formatMessage(HEADER_COPY.back),
          onPress: goBack,
        }}
        end={{ icon: button.icon.ionicon.active, label: button.label, onPress: button.onPress }}
      />
    );
  }
  return button === null ? (
    <View style={{ width: GLASS_BUTTON_SIZE }} />
  ) : (
    <GlassButton icon={button.icon.ionicon.active} label={button.label} onPress={button.onPress} />
  );
}
