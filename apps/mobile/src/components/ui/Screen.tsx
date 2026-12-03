import { createContext, useContext, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { useFloatingBarInset } from '@/lib/navigation/floatingBar';
import { useHeaderButtons, type HeaderButton } from '@/lib/navigation/headerButtons';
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
  const nav = buttons.start !== null || buttons.end !== null ? <NavButtons {...buttons} /> : null;
  if (scroll) {
    return (
      <SafeAreaView edges={['top']} className={page}>
        {nav}
        <ScrollView
          className="flex-1"
          contentContainerClassName={[pad, nav ? 'pt-s' : 'pt-m', 'pb-2xl', className ?? ''].join(
            ' ',
          )}
          contentContainerStyle={
            barInset > 0 ? { paddingBottom: spacingPx['2xl'] + barInset } : undefined
          }
          showsVerticalScrollIndicator={false}
        >
          <ContentColumn>
            <Tone.Provider value={tone}>{children}</Tone.Provider>
          </ContentColumn>
        </ScrollView>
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
 * ([ADR 0089](../../../../../adr/0089-the-navigation-names-the-header-buttons.md)). It stays
 * put while the page scrolls, and an empty side keeps its place so the other button does not
 * move.
 */
function NavButtons({
  start,
  end,
}: {
  readonly start: HeaderButton | null;
  readonly end: HeaderButton | null;
}) {
  const side = (button: HeaderButton | null) =>
    button === null ? (
      <View style={{ width: GLASS_BUTTON_SIZE }} />
    ) : (
      <GlassButton
        icon={button.icon.ionicon.active}
        label={button.label}
        onPress={button.onPress}
      />
    );
  return (
    <ContentColumn className="flex-row px-m pt-xs">
      {side(start)}
      <View className="flex-1" />
      {side(end)}
    </ContentColumn>
  );
}
