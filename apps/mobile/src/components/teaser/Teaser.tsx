import type { ReactElement } from 'react';
import { Pressable, View } from 'react-native';

import { Typo } from '@/components/ui';

/**
 * The layouts `Teaser` draws. A name joins with its first caller, never ahead of it
 * (ADR 0085 §2), and `DRAWINGS` below is a `Record` over this union so that a name
 * without a drawing does not compile.
 */
export type TeaserLayout = 'list';

export interface TeaserProps {
  layout: TeaserLayout;
  title: string;
  /** Who did the work, ahead of the date and in a different colour. */
  author?: string | null;
  /** Already formatted. The teaser knows no locale, so the caller writes the date. */
  date?: string | null;
  /** The link's spoken name. The title when absent, which is right for most teasers. */
  accessibilityLabel?: string;
  onPress: () => void;
}

type Drawing = (props: TeaserProps) => ReactElement;

/** A title and a meta line, no image: the "Neueste Recherchen" row. */
const list: Drawing = ({ title, author, date }) => (
  <>
    <Typo variant="headline-s" numberOfLines={3}>
      {title}
    </Typo>
    {/* Two colours, so this cannot be one string like the other meta lines
        (`[a, b].join(' · ')`). The separator therefore has to carry its own
        spacing: a flex `gap` sits only BEFORE it, which left 6px on one side of the
        middot and the 4px of a space character on the other — visibly off-centre.
        Row gap only, and a space either side inside the text. */}
    <View className="mt-3xs flex-row flex-wrap items-center gap-y-2xs">
      {author ? (
        <Typo variant="text-s" color="on-canvas-muted">
          {author}
        </Typo>
      ) : null}
      {date ? (
        <Typo variant="text-s" color="grey-500">
          {author ? ' · ' : ''}
          {date}
        </Typo>
      ) : null}
    </View>
  </>
);

const DRAWINGS: Record<TeaserLayout, Drawing> = { list };

/** Pressable padding per layout, which is the one part of the link a layout owns. */
const PRESSABLE_CLASS: Record<TeaserLayout, string> = { list: 'py-s active:opacity-70' };

/**
 * Every teaser in the app: a piece of content drawn as a link to it (ADR 0085).
 *
 * It takes plain values and a layout, and knows no model. The components named for
 * a model (`feed/ArticleRow` and, as they move, the others) read their model into
 * these props, which is where the model's knowledge stays.
 */
export function Teaser(props: TeaserProps) {
  const { layout, title, accessibilityLabel, onPress } = props;
  return (
    <Pressable
      onPress={onPress}
      /*
       * A LINK, and named by its headline. Without the role TalkBack reads the
       * lines of a teaser as text and offers no "double tap to activate", and the
       * rotor does not list it at all — a whole section of Home that a screen
       * reader passes over on its way down (#102).
       *
       * The name is the headline alone: the author and the date below it are
       * spoken after it as the teaser's own content, and folding them into the
       * name would say them twice.
       */
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? title}
      className={PRESSABLE_CLASS[layout]}
    >
      {DRAWINGS[layout](props)}
    </Pressable>
  );
}
