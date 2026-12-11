import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { Hairline, Typo } from '@/components/ui';
import type { MoreLink } from '@correctiv/app-core/data/more-links';
import { sizes, useColors } from '@/lib/theme';

/** Separates the footer links. */
const DOT = '·';

/** The row's floor: title and an optional line fit, a longer line only grows it. */
const ROW_MIN_HEIGHT = 68;

/**
 * Rows that lead out of the app, each a title, an optional one-line description and an
 * "external" glyph, divided by a line, with a footer of smaller links under them.
 *
 * Takes finished fields and never picks its own source, so a list a page or a feed
 * supplies later draws the same way.
 */
export function LinkList({
  items,
  footer = [],
  onOpen,
}: {
  items: readonly MoreLink[];
  /** Small links in one line under the list, joined by a dot. */
  footer?: readonly MoreLink[];
  onOpen: (link: MoreLink) => void;
}) {
  const colors = useColors();
  return (
    <View>
      {items.map((item) => (
        <View key={item.id}>
          <Pressable
            onPress={() => onOpen(item)}
            accessibilityRole="link"
            accessibilityLabel={item.title}
            className="flex-row items-center py-s active:opacity-70"
            style={{ minHeight: ROW_MIN_HEIGHT }}
          >
            <View className="flex-1 pr-s">
              <Typo variant="headline-xs" leading="snug">
                {item.title}
              </Typo>
              {item.description ? (
                <Typo variant="body-s" color="on-canvas-muted" numberOfLines={1}>
                  {item.description}
                </Typo>
              ) : null}
            </View>
            <Ionicons name="open-outline" size={18} color={colors['on-canvas-muted']} />
          </Pressable>
          <Hairline />
        </View>
      ))}
      {footer.length > 0 ? (
        <View className="flex-row flex-wrap items-center pb-s pt-2xs">
          {footer.map((link, index) => (
            <View key={link.id} className="flex-row items-center">
              {index > 0 ? (
                <Typo variant="body-s" color="on-canvas-muted" className="mx-2xs">
                  {DOT}
                </Typo>
              ) : null}
              <Pressable
                onPress={() => onOpen(link)}
                accessibilityRole="link"
                accessibilityLabel={link.title}
                className="flex-row items-center active:opacity-70"
                style={{ minHeight: sizes.tapTarget }}
              >
                <Typo variant="body-s" color="on-canvas-muted">
                  {link.title}
                </Typo>
                <Ionicons
                  name="open-outline"
                  size={9}
                  color={colors['on-canvas-muted']}
                  style={{ marginLeft: 2 }}
                />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
