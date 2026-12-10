import { defineMessages, useIntl, type IntlShape } from 'react-intl';
import { Pressable, View } from 'react-native';

import { fontSizePx, leading } from '@correctiv/design-tokens/tokens.generated';
import type { ParticipateCard } from '@correctiv/app-core/data/participate-stage';

import { Rail, Thumbnail, Typo } from '@/components/ui';
import { calloutKicker, calloutStyle } from '@/lib/participate/calloutStyle';
import { sizes } from '@/lib/theme';

const COPY = defineMessages({
  petition: {
    id: 'participate.stage.petition',
    defaultMessage: '{status, select, running {Petition · running} other {Petition · closed}}',
    description:
      'The label on a petition card in the participation stage. {status} is `running` while the petition still collects signatures and anything else once it has closed.',
  },
  poll: {
    id: 'participate.stage.poll',
    defaultMessage: 'Poll · result',
    description:
      'The label on a poll card in the participation stage, which shows the answer most readers gave.',
  },
  donate: {
    id: 'participate.stage.donate',
    defaultMessage: 'Donate',
    description: 'The label on the donation card in the participation stage.',
  },
  forumTitle: {
    id: 'participate.stage.forumTitle',
    defaultMessage: 'Check facts together with us',
    description: "The title of the Faktenforum's card in the participation stage.",
  },
  donateTitle: {
    id: 'participate.stage.donateTitle',
    defaultMessage: 'Your donation makes investigations possible',
    description:
      'The title of the donation card in the participation stage. The card opens the donation page in the browser.',
  },
  cardLabel: {
    id: 'participate.stage.cardLabel',
    defaultMessage: '{label}: {title}',
    description:
      'The accessible name of a card in the participation stage, read aloud and never seen. {label} is the small label on its picture, {title} the line under it.',
  },
  pollLabel: {
    id: 'participate.stage.pollLabel',
    defaultMessage: '{label}: {title} {share} answered {answer}.',
    description:
      'The accessible name of a poll card, read aloud and never seen. {label} is its small label, {title} the question, {share} the share of readers as a percentage and {answer} the answer they gave.',
  },
});

const FAKTENFORUM = 'Faktenforum';

/** The design's 224 × 126 picture over a 58 band, as on the listening card. */
const PICTURE_RATIO = 224 / 126;
const TEXT_HEIGHT = 58;
/** The card title sits at the snug 1.3 line height, as the teaser titles do. */
const TITLE_LINE = Math.round(fontSizePx['body-s'] * leading.snug);
/** The poll's field, a dark grey that is not the scheme's: the same in both. */
const POLL_FIELD = '#1a1a1a';
const POLL_TRACK = 'rgba(255, 255, 255, 0.25)';

function labelOf(card: ParticipateCard, intl: IntlShape): string {
  switch (card.kind) {
    case 'callout':
      return calloutKicker(intl, calloutStyle({ kind: card.ask }));
    case 'petition':
      return intl.formatMessage(COPY.petition, { status: card.status });
    case 'poll':
      return intl.formatMessage(COPY.poll);
    case 'faktenforum':
      return FAKTENFORUM;
    case 'donate':
      return intl.formatMessage(COPY.donate);
  }
}

function titleOf(card: ParticipateCard, intl: IntlShape): string {
  switch (card.kind) {
    case 'faktenforum':
      return intl.formatMessage(COPY.forumTitle);
    case 'donate':
      return intl.formatMessage(COPY.donateTitle);
    default:
      return card.title;
  }
}

/** The small dark label in the picture's lower left corner. */
function StageLabel({ label }: { label: string }) {
  return (
    <View
      className="absolute rounded-md bg-always-dark"
      style={{ left: 6, bottom: 6, paddingHorizontal: 4, paddingVertical: 1 }}
    >
      <Typo variant="caption" weight="semibold" color="always-light" numberOfLines={1}>
        {label}
      </Typo>
    </View>
  );
}

function PollField({ share, answer }: { share: number; answer: string }) {
  const intl = useIntl();
  return (
    <View style={{ aspectRatio: PICTURE_RATIO, backgroundColor: POLL_FIELD }}>
      <View
        className="absolute flex-row items-baseline"
        style={{ top: 8, left: 10, right: 10, gap: 6 }}
      >
        <Typo variant="headline-l" color="always-light">
          {intl.formatNumber(share, { style: 'percent', maximumFractionDigits: 0 })}
        </Typo>
        <Typo variant="body-s" weight="semibold" color="always-light" numberOfLines={1}>
          {answer}
        </Typo>
      </View>
      <View
        className="absolute overflow-hidden rounded-full"
        style={{ top: 80, left: 10, right: 10, height: 4, backgroundColor: POLL_TRACK }}
      >
        <View
          className="h-full rounded-full bg-accent"
          style={{ width: `${Math.round(Math.min(1, Math.max(0, share)) * 100)}%` }}
        />
      </View>
    </View>
  );
}

function Picture({ card }: { card: ParticipateCard }) {
  switch (card.kind) {
    case 'petition':
      return (
        <View className="bg-accent" style={{ aspectRatio: PICTURE_RATIO, padding: 10 }}>
          <Typo variant="headline-xs" color="always-light" numberOfLines={2}>
            {card.topic}
          </Typo>
        </View>
      );
    case 'poll':
      return <PollField share={card.share} answer={card.answer} />;
    case 'donate':
      return <Thumbnail uri={card.image} aspectRatio={PICTURE_RATIO} icon="heart-outline" />;
    case 'faktenforum':
      return <Thumbnail uri={card.image} aspectRatio={PICTURE_RATIO} icon="search-outline" />;
    case 'callout':
      return <Thumbnail uri={card.image} aspectRatio={PICTURE_RATIO} icon="people-outline" />;
  }
}

function keyOf(card: ParticipateCard): string {
  switch (card.kind) {
    case 'callout':
      return `callout-${card.slug}`;
    case 'petition':
    case 'poll':
      return `${card.kind}-${card.id}`;
    default:
      return card.kind;
  }
}

function StageCard({
  card,
  onPress,
}: {
  card: ParticipateCard;
  onPress: (card: ParticipateCard) => void;
}) {
  const intl = useIntl();
  const label = labelOf(card, intl);
  const title = titleOf(card, intl);
  const accessibilityLabel =
    card.kind === 'poll'
      ? intl.formatMessage(COPY.pollLabel, {
          label,
          title,
          answer: card.answer,
          share: intl.formatNumber(card.share, { style: 'percent', maximumFractionDigits: 0 }),
        })
      : intl.formatMessage(COPY.cardLabel, { label, title });
  return (
    <Pressable
      onPress={() => onPress(card)}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      className="overflow-hidden rounded-lg bg-surface active:opacity-80"
      style={{ width: sizes.participateCard }}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View>
          <Picture card={card} />
          <StageLabel label={label} />
        </View>
        <View style={{ height: TEXT_HEIGHT, paddingTop: 8, paddingHorizontal: 10 }}>
          <Typo variant="body-s" weight="bold" numberOfLines={2} style={{ lineHeight: TITLE_LINE }}>
            {title}
          </Typo>
        </View>
      </View>
    </Pressable>
  );
}

/**
 * The ways to take part as one row of compact cards that the reader swipes through: a
 * CrowdNewsroom, a petition, a poll with its result, the Faktenforum and the donation page.
 * What a tap does is the caller's, because three of them leave the app.
 */
export function ParticipateStage({
  cards,
  onPress,
}: {
  cards: readonly ParticipateCard[];
  onPress: (card: ParticipateCard) => void;
}) {
  if (cards.length === 0) return null;
  return (
    <Rail gap="xs">
      {cards.map((card) => (
        <StageCard key={keyOf(card)} card={card} onPress={onPress} />
      ))}
    </Rail>
  );
}
