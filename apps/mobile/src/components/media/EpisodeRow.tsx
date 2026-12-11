import { Ionicons } from '@expo/vector-icons';
import { defineMessages, useIntl } from 'react-intl';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { OPEN_EPISODE_COPY } from '@/components/media/EpisodeOpenLabel';
import { Badge, Typo } from '@/components/ui';
import { useEpisodeStatus } from '@/lib/audio/useAudio';
import { sizes, useColors } from '@/lib/theme';

/**
 * The row's spoken names, in ENGLISH; the German ships in
 * `packages/catalogue/src/de/mediathek.ts` (ADR 0026 §6). The row shows no words of
 * its own — these two are what a screen reader says instead of "button".
 */
const COPY = defineMessages({
  pause: {
    id: 'mediathek.pauseEpisode',
    defaultMessage: 'Pause {title}',
    description:
      "The accessible name of a whole episode row, which is itself the pause control; the row shows no words of its own. Read aloud and never seen. {title} is the episode's title.",
  },
  play: {
    id: 'mediathek.playEpisode',
    defaultMessage: 'Play {title}',
    description:
      "The accessible name of a whole episode row, which is itself the play control; the row shows no words of its own. Read aloud and never seen. {title} is the episode's title.",
  },
});

/** A mark, not a sentence: the club keeps its name in every language. */
const CLUB = 'Club';

/**
 * One episode in a list: play/pause on the left, title and meta, club mark on the
 * right.
 *
 * With `onOpen` the row is two controls side by side, the play mark and the title, and
 * not one button around both: a link inside a button is a nested interactive element.
 *
 * The state arrives through `useEpisodeStatus(id)` — a primitive value, so that a
 * ticking position does not re-render every row in the list twice a second.
 */
export function EpisodeRow({
  episodeId,
  title,
  meta,
  club = false,
  onPress,
  onOpen,
}: {
  episodeId: string;
  title: string;
  meta: string;
  club?: boolean;
  onPress: () => void;
  /** Opens the episode's page; the title then does that, and only the play mark plays. */
  onOpen?: () => void;
}) {
  const intl = useIntl();
  const colors = useColors();
  const status = useEpisodeStatus(episodeId);
  const playing = status === 'playing';
  const loading = status === 'loading';

  const mark = (
    <View
      className="mr-s items-center justify-center rounded-full bg-surface"
      style={{ width: sizes.iconButtonSmall, height: sizes.iconButtonSmall }}
    >
      {loading ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <Ionicons
          name={playing ? 'pause' : 'play'}
          size={16}
          color={status === 'off' ? colors['on-canvas'] : colors.accent}
        />
      )}
    </View>
  );
  const words = (
    <View className="flex-1 pr-s">
      <Typo variant="body-m" weight="semibold" numberOfLines={2}>
        {title}
      </Typo>
      <Typo variant="body-s" color="grey-500" className="mt-4xs">
        {meta}
      </Typo>
    </View>
  );
  const playLabel = intl.formatMessage(playing ? COPY.pause : COPY.play, { title });

  if (onOpen) {
    return (
      <View className="flex-row items-center border-b border-stroke py-s">
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={playLabel}
          className="active:opacity-70"
        >
          {mark}
        </Pressable>
        <Pressable
          onPress={onOpen}
          accessibilityRole="link"
          accessibilityLabel={intl.formatMessage(OPEN_EPISODE_COPY.open, { title })}
          className="flex-1 flex-row items-center active:opacity-70"
        >
          {words}
        </Pressable>
        {club && <Badge label={CLUB} tone="club" />}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={playLabel}
      className="flex-row items-center border-b border-stroke py-s active:opacity-70"
    >
      {mark}
      {words}
      {club && <Badge label={CLUB} tone="club" />}
    </Pressable>
  );
}
