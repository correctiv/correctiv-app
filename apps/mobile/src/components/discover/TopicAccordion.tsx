import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { Pressable, View } from 'react-native';

import { Hairline, Typo } from '@/components/ui';
import type { Subtopic, TopicGroup } from '@correctiv/app-core/data/topic-groups';
import { useColors } from '@/lib/theme';

/** The head's floor: title and the summary line fit, a larger text size only grows it. */
const HEAD_MIN_HEIGHT = 68;

/** A subtopic row's floor. */
const ROW_MIN_HEIGHT = 46;

const COPY = defineMessages({
  hint: {
    id: 'discover.topicAccordion.hint',
    defaultMessage: 'Shows or hides the subtopics',
  },
});

/**
 * Topics that open into their subtopics, one at a time: opening a topic closes the one that
 * was open. The head is a button that says whether it is expanded; the subtopics are links.
 *
 * Takes finished fields and never picks its own source, so a taxonomy the CMS supplies later
 * draws the same way. No animation: the turn of the chevron is the whole motion, so there is
 * nothing for Reduce Motion to switch off.
 */
export function TopicAccordion({
  groups,
  onOpen,
}: {
  groups: readonly TopicGroup[];
  onOpen: (subtopic: Subtopic) => void;
}) {
  const intl = useIntl();
  const colors = useColors();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <View>
      {groups.map((group) => {
        const expanded = group.id === openId;
        return (
          <View key={group.id}>
            <Pressable
              onPress={() => setOpenId(expanded ? null : group.id)}
              accessibilityRole="button"
              accessibilityLabel={group.title}
              accessibilityHint={intl.formatMessage(COPY.hint)}
              accessibilityState={{ expanded }}
              className="flex-row items-center py-s active:opacity-70"
              style={{ minHeight: HEAD_MIN_HEIGHT }}
            >
              <View className="flex-1 pr-xs">
                <Typo variant="headline-xs" leading="snug">
                  {group.title}
                </Typo>
                <Typo variant="body-s" color="on-canvas-muted" numberOfLines={1}>
                  {group.summary}
                </Typo>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors['on-canvas-muted']}
                style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}
              />
            </Pressable>
            <Hairline />
            {expanded
              ? group.subtopics.map((subtopic) => (
                  <View key={subtopic.id}>
                    <Pressable
                      onPress={() => onOpen(subtopic)}
                      accessibilityRole="link"
                      accessibilityLabel={subtopic.title}
                      className="flex-row items-center py-s pl-sm active:opacity-70"
                      style={{ minHeight: ROW_MIN_HEIGHT }}
                    >
                      <Typo variant="body-m" className="flex-1 pr-xs">
                        {subtopic.title}
                      </Typo>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={colors['on-canvas-muted']}
                      />
                    </Pressable>
                    <Hairline />
                  </View>
                ))
              : null}
          </View>
        );
      })}
    </View>
  );
}
