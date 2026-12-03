import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Button, Thumbnail, Typo } from '@/components/ui';
import type { Callout } from '@correctiv/app-core/data/callouts';
import { calloutKicker, calloutStyle } from '@/lib/participate/calloutStyle';
import { useColors } from '@/lib/theme';

/**
 * The two words this module adds to what `lib/participate/calloutStyle.ts` already
 * answers, and both are two halves that a call site could have glued together
 * instead — which is why they are messages.
 *
 * `kicker`: on Home the kicker names the module before it names the callout, unless a
 * section heading above the card already does.
 *
 * `ctaAccessibility`: the card's button says "Mitmachen" and the card is about one
 * investigation, so the button's accessibility name has to carry the headline as
 * well. Which separator does that, and in which order, is a question about the
 * language and not about the card — the same shape `gespeichert.tsx`,
 * `MediaCard` and `EpisodeRow` already put in a message for the same reason.
 */
const COPY = defineMessages({
  kicker: {
    id: 'callout.teaser.kicker',
    defaultMessage: 'Take part · {kicker}',
    description:
      "The kicker above a callout teaser on the home screen. {kicker} is the callout's own kicker; the word before the separator is the app's.",
  },
  ctaAccessibility: {
    id: 'callout.teaser.ctaAccessibility',
    defaultMessage: '{cta}: {title}',
    description:
      "The accessible name of a callout teaser on the home screen, read aloud and never seen. {cta} is the button's own label and {title} the callout's headline.",
  },
});

/**
 * The participate module on Home: one open callout on a card of its own, the picture on
 * top when the callout has one, the kind in accent type, the headline, an accent button.
 *
 * **Light, where it used to be dark.** The earlier draft set the one block that asks the
 * reader for something apart by a dark card; the current design sets it apart by its
 * surface and its rounded corners, which nothing else on Home has, and by the button.
 *
 * `headed`: a section heading above the card says "Take part", so the kicker drops the
 * word and names the kind alone. `brief`: the design's card carries no excerpt and no
 * count, so a layout that follows it leaves both out.
 */
export function CalloutTeaser({
  callout,
  onPress,
  headed = false,
  brief = false,
}: {
  callout: Callout;
  onPress: (callout: Callout) => void;
  headed?: boolean;
  brief?: boolean;
}) {
  const intl = useIntl();
  const colors = useColors();
  const style = calloutStyle(callout);
  const cta = intl.formatMessage(style.cta);
  const kind = calloutKicker(intl, style);

  return (
    <Pressable
      onPress={() => onPress(callout)}
      accessibilityRole="link"
      accessibilityLabel={callout.title}
      className="overflow-hidden rounded-lg bg-surface active:opacity-90"
    >
      {callout.image ? <Thumbnail uri={callout.image} aspectRatio={335 / 172} /> : null}
      <View className="p-sm">
        <Typo variant="kicker-compact" color="accent" numberOfLines={2}>
          {headed ? kind : intl.formatMessage(COPY.kicker, { kicker: kind })}
        </Typo>
        <Typo variant="headline-l" className="mt-s">
          {callout.title}
        </Typo>
        {!brief && (
          <>
            <Typo variant="body-m" color="on-canvas-muted" className="mt-2xs" numberOfLines={3}>
              {callout.excerpt}
            </Typo>
            <View className="mt-s flex-row items-center">
              <Ionicons name="people-outline" size={16} color={colors['on-canvas-muted']} />
              <Typo variant="body-s" color="on-canvas-muted" className="ml-2xs">
                {intl.formatMessage(style.countSoFar, { count: callout.responseCount })}
              </Typo>
            </View>
          </>
        )}
        <Button
          title={cta}
          fullWidth
          className="mt-s"
          onPress={() => onPress(callout)}
          accessibilityLabel={intl.formatMessage(COPY.ctaAccessibility, {
            cta,
            title: callout.title,
          })}
        />
      </View>
    </Pressable>
  );
}
