import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable } from 'react-native';

import { Typo } from '@/components/ui';
import { useCoreActions, useIsFollowingShow } from '@/lib/store/core';
import { sizes, useColors } from '@/lib/theme';

const COPY = defineMessages({
  follow: {
    id: 'series.follow',
    defaultMessage: 'Follow',
    description: 'The label of the pill that follows a podcast show.',
  },
  following: {
    id: 'series.following',
    defaultMessage: 'Following',
    description: 'The label of the pill on a podcast show that is already followed.',
  },
  followShow: {
    id: 'series.followShow',
    defaultMessage: 'Follow {title}',
    description:
      "The accessible name of the follow pill while the show is not followed, read aloud. {title} is the show's title.",
  },
  unfollowShow: {
    id: 'series.unfollowShow',
    defaultMessage: 'Stop following {title}',
    description:
      "The accessible name of the follow pill while the show is followed, read aloud. {title} is the show's title.",
  },
});

/**
 * The pill that follows a podcast show, kept on this device only. `onColour` is the white
 * pill on a show's gradient; otherwise it is the page's strong colour.
 */
export function FollowShowButton({
  seriesId,
  title,
  onColour = false,
}: {
  seriesId: string;
  title: string;
  onColour?: boolean;
}) {
  const intl = useIntl();
  const colors = useColors();
  const actions = useCoreActions();
  const followed = useIsFollowingShow(seriesId);
  const fg = onColour ? colors['always-dark'] : colors.surface;

  return (
    <Pressable
      onPress={() => actions.following.toggleShow(seriesId)}
      accessibilityRole="button"
      accessibilityLabel={intl.formatMessage(followed ? COPY.unfollowShow : COPY.followShow, {
        title,
      })}
      accessibilityState={{ selected: followed }}
      className={`flex-row items-center justify-center self-start rounded-full active:opacity-80 ${
        onColour ? 'bg-always-light' : 'bg-on-surface'
      }`}
      style={{ minHeight: sizes.tapTarget, gap: 6, paddingHorizontal: 16 }}
    >
      <Ionicons name={followed ? 'checkmark' : 'add'} size={18} color={fg} />
      <Typo variant="body-m" weight="bold" color={onColour ? 'always-dark' : 'surface'}>
        {intl.formatMessage(followed ? COPY.following : COPY.follow)}
      </Typo>
    </Pressable>
  );
}
