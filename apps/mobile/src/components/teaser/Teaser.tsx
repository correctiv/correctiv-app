import type { ReactElement } from 'react';
import { Pressable, View } from 'react-native';

import { Bleed, Overline, Thumbnail, Typo, type ThumbnailProps } from '@/components/ui';

/**
 * The layouts `Teaser` draws. A name joins with its first caller, never ahead of it
 * (ADR 0085 §2), and `DRAWINGS` below is a `Record` over this union so that a name
 * without a drawing does not compile.
 */
export type TeaserLayout = 'lead' | 'list';

export interface TeaserProps {
  layout: TeaserLayout;
  title: string;
  /** Who did the work, ahead of the date and in a different colour. */
  author?: string | null;
  /** Already formatted. The teaser knows no locale, so the caller writes the date. */
  date?: string | null;
  /** What follows the date on the meta line, such as a reading time. Formatted too. */
  extra?: string | null;
  /** The overline above the title. */
  kicker?: string;
  /** The sentences under the title. */
  excerpt?: string;
  /** The picture. A layout with an image draws its placeholder when this is missing. */
  imageUrl?: string | null;
  /** The placeholder's symbol, which says what kind of content is missing its picture. */
  imageIcon?: ThumbnailProps['icon'];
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

/**
 * The lead item, read as an article opening rather than as a card. Three details come
 * from the design draft: the image runs to the screen edge, the kicker is set type
 * rather than a filled badge (the coral surface competed with the headline), and the
 * byline says who did the work.
 */
const lead: Drawing = ({ title, author, date, extra, kicker, excerpt, imageUrl, imageIcon }) => {
  const byline = [author, date, extra].filter(Boolean).join(' · ');
  return (
    <>
      <Bleed>
        <Thumbnail uri={imageUrl} aspectRatio={16 / 9} icon={imageIcon} />
      </Bleed>
      {kicker ? <Overline label={kicker} color="accent" className="mt-s" /> : null}
      <Typo variant="headline-l" className="mt-2xs">
        {title}
      </Typo>
      {excerpt ? (
        <Typo variant="text-m" color="on-canvas-muted" className="mt-2xs" numberOfLines={3}>
          {excerpt}
        </Typo>
      ) : null}
      {byline ? (
        <Typo variant="text-s" color="grey-500" className="mt-2xs">
          {byline}
        </Typo>
      ) : null}
    </>
  );
};

const DRAWINGS: Record<TeaserLayout, Drawing> = { lead, list };

/** The pressed state and the padding, which are the part of the link a layout owns. */
const PRESSABLE_CLASS: Record<TeaserLayout, string> = {
  lead: 'active:opacity-90',
  list: 'py-s active:opacity-70',
};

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
