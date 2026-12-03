import { createContext, useContext, type ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { ContentColumn } from './ContentColumn';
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

/** The screen scaffold: page surface, top safe area, optionally scrolling. */
export function Screen({
  children,
  scroll = true,
  noPadding = false,
  className,
  tone = 'canvas',
}: ScreenProps) {
  const pad = noPadding ? '' : 'px-m';
  const page = tone === 'background' ? 'flex-1 bg-background' : 'flex-1 bg-canvas';
  if (scroll) {
    return (
      <SafeAreaView edges={['top']} className={page}>
        <ScrollView
          className="flex-1"
          contentContainerClassName={[pad, 'pt-m pb-2xl', className ?? ''].join(' ')}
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
    <SafeAreaView edges={['top']} className={page}>
      <ContentColumn className={['flex-1', pad, className ?? ''].join(' ')}>
        <Tone.Provider value={tone}>{children}</Tone.Provider>
      </ContentColumn>
    </SafeAreaView>
  );
}
