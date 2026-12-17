import { useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { Bleed, Thumbnail, Typo, type ThumbnailProps } from '@/components/ui';
import { useFrameInset } from '@/components/ui/SectionFrame';
import type { RatingTone } from '@correctiv/app-core/articles/rating';
import { sizes, useColors } from '@/lib/theme';

/**
 * The layouts `Teaser` draws. A name joins with its first caller, never ahead of it
 * (ADR 0085 §2), and `DRAWINGS` below is a `Record` over this union so that a name
 * without a drawing does not compile.
 */
export type TeaserLayout =
  | 'lead'
  | 'list'
  | 'list-image'
  | 'list-rating'
  | 'rail'
  | 'clip'
  | 'tile';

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
  /** The picture's width over its height. Each layout has its own default. */
  imageAspectRatio?: number;
  /** Drawn over the picture, such as a play mark. It sits on a photograph, so `always-*`. */
  imageOverlay?: ReactNode;
  /** The verdict of a fact check, as the round badge `list-rating` puts on the picture. */
  ratingTone?: RatingTone;
  /** A fixed width, for a layout that stands in a horizontal rail. */
  width?: number;
  /** The link's spoken name. The title when absent, which is right for most teasers. */
  accessibilityLabel?: string;
  /** Opened before: the whole teaser is drawn at half strength. */
  read?: boolean;
  /**
   * New on this visit, and not shown before: the teaser lights up once as it appears and
   * then looks like any other. Read when the teaser mounts, so the caller decides once.
   */
  fresh?: boolean;
  onPress: () => void;
}

type Drawing = (props: TeaserProps) => ReactElement;

/**
 * The meta line every layout ends on: who, when, and what follows. `byline` is the
 * design's meta style, 14 px on a line of its own height, one muted colour.
 */
function Meta({ parts, className }: { parts: (string | null | undefined)[]; className?: string }) {
  const meta = parts.filter(Boolean).join(' · ');
  return meta ? (
    <Typo variant="byline" color="on-canvas-muted" className={className}>
      {meta}
    </Typo>
  ) : null;
}

/** A title and a meta line, no image: the "Neueste Recherchen" row. */
const list: Drawing = ({ title, author, date }) => (
  <>
    <Typo variant="headline-s" numberOfLines={3}>
      {title}
    </Typo>
    <Meta parts={[author, date]} className="mt-2xs" />
  </>
);

/** The width of the picture beside a `list-image` row, as the design draws it. */
const LIST_IMAGE_WIDTH = 96;

/**
 * A list row with its picture: the topic over the title and the meta line in a column,
 * and the picture on the right at 96 by 64, 16 px off the text. No hairline between
 * rows, which is why its padding is half the design's 16 px gap on each side.
 */
const listImage: Drawing = ({
  title,
  author,
  date,
  extra,
  kicker,
  imageUrl,
  imageIcon,
  imageAspectRatio,
}) => (
  <View className="flex-row gap-sm">
    <View className="flex-1">
      {kicker ? (
        <Typo variant="kicker-compact" color="accent" numberOfLines={2} className="mb-2xs">
          {kicker}
        </Typo>
      ) : null}
      <Typo variant="headline-s" numberOfLines={4}>
        {title}
      </Typo>
      <Meta parts={[author, date, extra]} className="mt-2xs" />
    </View>
    <View style={{ width: LIST_IMAGE_WIDTH }}>
      <Thumbnail uri={imageUrl} aspectRatio={imageAspectRatio ?? 3 / 2} icon={imageIcon} />
    </View>
  </View>
);

const RATING_FILL = {
  refuted: 'rating-false',
  qualified: 'rating-mixed',
  confirmed: 'rating-true',
} as const;

const RATING_GLYPH = {
  refuted: 'close',
  qualified: 'remove',
  confirmed: 'checkmark',
} as const;

/** The verdict as a small round badge: the fill says which, the glyph says it without colour. */
function RatingBadge({ tone }: { tone: RatingTone }) {
  const colors = useColors();
  return (
    <View
      testID="rating-badge"
      className="absolute items-center justify-center rounded-full"
      style={{
        width: sizes.ratingBadge,
        height: sizes.ratingBadge,
        left: -sizes.ratingBadge / 4,
        top: -sizes.ratingBadge / 4,
        backgroundColor: colors[RATING_FILL[tone]],
      }}
    >
      <Ionicons name={RATING_GLYPH[tone]} size={18} color={colors['canvas']} />
    </View>
  );
}

/**
 * A fact check in a list: the picture on the left with the verdict badge on its top corner,
 * and the topic, the title and the date in a column on the right. The same row as
 * `list-image` turned round, so a list of verdicts reads from the badge to the words.
 */
const listRating: Drawing = ({
  title,
  date,
  extra,
  kicker,
  imageUrl,
  imageIcon,
  imageAspectRatio,
  ratingTone,
}) => (
  <View className="flex-row gap-sm">
    <View style={{ width: LIST_IMAGE_WIDTH }}>
      <Thumbnail uri={imageUrl} aspectRatio={imageAspectRatio ?? 3 / 2} icon={imageIcon} />
      {ratingTone ? <RatingBadge tone={ratingTone} /> : null}
    </View>
    <View className="flex-1">
      {kicker ? (
        <Typo variant="kicker-compact" color="accent" numberOfLines={2} className="mb-2xs">
          {kicker}
        </Typo>
      ) : null}
      <Typo variant="headline-s" numberOfLines={4}>
        {title}
      </Typo>
      <Meta parts={[date, extra]} className="mt-2xs" />
    </View>
  </View>
);

/**
 * The lead's picture: to the screen edge on a page, and inside the padding on a section's
 * own surface, where the design keeps it in line with the words under it.
 */
function LeadPicture({
  uri,
  icon,
}: {
  uri: string | null | undefined;
  icon: TeaserProps['imageIcon'];
}) {
  const picture = <Thumbnail uri={uri} aspectRatio={3 / 2} icon={icon} />;
  return useFrameInset() === null ? <Bleed>{picture}</Bleed> : picture;
}

/**
 * The lead item, read as an article opening rather than as a card. From the design: a
 * picture at 3:2 with square corners, the topic as plain accent type (`kicker-compact`)
 * rather than a badge or capitals, then the title, and 6 px between each of the lines.
 */
const lead: Drawing = ({ title, author, date, extra, kicker, excerpt, imageUrl, imageIcon }) => (
  <>
    <LeadPicture uri={imageUrl} icon={imageIcon} />
    {kicker ? (
      <Typo variant="kicker-compact" color="accent" numberOfLines={2} className="mt-s">
        {kicker}
      </Typo>
    ) : null}
    <Typo variant="headline-l" className="mt-2xs">
      {title}
    </Typo>
    {excerpt ? (
      <Typo variant="body-m" color="on-canvas-muted" className="mt-2xs" numberOfLines={3}>
        {excerpt}
      </Typo>
    ) : null}
    <Meta parts={[author, date, extra]} className="mt-2xs" />
  </>
);

/**
 * One item of a horizontal rail: a picture with square corners, as every teaser
 * picture in the design has, a short title and the meta line under it. The rail
 * decides the width, the content the picture's shape.
 */
const rail: Drawing = ({
  title,
  author,
  date,
  extra,
  imageUrl,
  imageIcon,
  imageAspectRatio,
  imageOverlay,
}) => (
  <>
    <Thumbnail
      uri={imageUrl}
      aspectRatio={imageAspectRatio ?? 16 / 9}
      icon={imageIcon}
      overlay={imageOverlay}
    />
    <Typo variant="body-s" weight="semibold" numberOfLines={2} className="mt-2xs">
      {title}
    </Typo>
    <Meta parts={[author, date, extra]} className="mt-3xs" />
  </>
);

/**
 * A short portrait video in a rail of them: the picture standing upright with rounded
 * corners, the title in the headline style under it and the date. Unlike `rail`, the
 * picture is the card's height, so the title gets three lines rather than two.
 *
 * The design rounds the picture at 8, which is not on the scale; `md` is the nearest
 * step under it and the question is open with the other off-scale radii.
 */
const clip: Drawing = ({ title, date, imageUrl, imageIcon, imageAspectRatio, imageOverlay }) => (
  <>
    <Thumbnail
      uri={imageUrl}
      aspectRatio={imageAspectRatio ?? 9 / 16}
      icon={imageIcon}
      overlay={imageOverlay}
      className="rounded-md"
    />
    <Typo variant="headline-s" numberOfLines={3} className="mt-xs">
      {title}
    </Typo>
    <Meta parts={[date]} className="mt-2xs" />
  </>
);

/**
 * A long video on a card of its own: the picture on top, the title in bold under it, all
 * of it on the `surface` with the corners rounded. Made for a rail on a dark screen, where
 * the card is what separates a tile from the page, so it carries no meta line.
 */
const tile: Drawing = ({ title, imageUrl, imageIcon, imageAspectRatio, imageOverlay }) => (
  <View className="overflow-hidden rounded-lg bg-surface">
    <Thumbnail
      uri={imageUrl}
      aspectRatio={imageAspectRatio ?? 16 / 9}
      icon={imageIcon}
      overlay={imageOverlay}
    />
    <View className="px-[10px] pb-[10px] pt-xs">
      <Typo variant="body-s" weight="bold" leading="snug" numberOfLines={2}>
        {title}
      </Typo>
    </View>
  </View>
);

const DRAWINGS: Record<TeaserLayout, Drawing> = {
  lead,
  list,
  'list-image': listImage,
  'list-rating': listRating,
  rail,
  clip,
  tile,
};

/** How long a new teaser's light takes to fade, as the design times it. */
const FRESH_FADE_MS = 2000;

/** What a read teaser keeps of its strength. */
const READ_OPACITY = 0.5;

/**
 * The light a new teaser comes up in: the highlighter colour over the whole teaser,
 * fading to nothing. Behind the drawing rather than over it, so the words stay at full
 * contrast while it lasts, and drawn once: a later render does not start it again.
 */
function Light() {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const fade = Animated.timing(opacity, {
      toValue: 0,
      duration: FRESH_FADE_MS,
      useNativeDriver: true,
    });
    fade.start();
    return () => fade.stop();
  }, [opacity]);
  return (
    <Animated.View
      pointerEvents="none"
      className="bg-accent-container"
      style={[StyleSheet.absoluteFill, { opacity }]}
    />
  );
}

/** The pressed state and the padding, which are the part of the link a layout owns. */
const PRESSABLE_CLASS: Record<TeaserLayout, string> = {
  lead: 'active:opacity-90',
  list: 'py-s active:opacity-70',
  'list-image': 'py-xs active:opacity-70',
  'list-rating': 'py-xs active:opacity-70',
  rail: 'active:opacity-80',
  clip: 'active:opacity-80',
  tile: 'active:opacity-80',
};

/**
 * Every teaser in the app: a piece of content drawn as a link to it (ADR 0085).
 *
 * It takes plain values and a layout, and knows no model. The components named for
 * a model (`feed/ArticleRow` and, as they move, the others) read their model into
 * these props, which is where the model's knowledge stays.
 */
export function Teaser(props: TeaserProps) {
  const { layout, title, accessibilityLabel, width, read = false, fresh = false, onPress } = props;
  // Held from the first render: `fresh` turns false once the teaser has been shown, and
  // the light that is already fading must not be cut off by that.
  const lit = useRef(fresh).current;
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
      style={width === undefined ? undefined : { width }}
    >
      {lit && <Light />}
      <View style={read ? { opacity: READ_OPACITY } : undefined}>{DRAWINGS[layout](props)}</View>
    </Pressable>
  );
}
