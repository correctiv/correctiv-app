import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { AppSwitch } from '@/components/profile/AppSwitch';
import { Typo } from '@/components/ui';
import { useColors } from '@/lib/theme';

/** The row's floor, so a larger text size only grows it. */
const ROW_MIN_HEIGHT = 52;

export interface GroupListRow {
  id: string;
  label: string;
  /** Printed before the trailing mark, muted: a count. */
  value?: string;
  /** What stands at the end: a chevron into the app, the mark for a page outside, a switch. */
  trailing?: 'chevron' | 'external' | 'switch' | 'none';
  /** Only read when `trailing` is `'switch'`. */
  on?: boolean;
  onToggle?: (on: boolean) => void;
  onPress?: () => void;
  /** Drawn in the warning colour (ending the session). */
  danger?: boolean;
}

/**
 * A group of rows on a white list with rounded corners, under an optional heading and over
 * an optional hint. Takes finished fields only: what a row says and does is the data's, and
 * the block that draws the list reads the stores.
 *
 * The rows' dividers start at the label and run to the edge, as the list itself carries the
 * left padding.
 */
export function GroupList({
  heading,
  hint,
  rows,
}: {
  heading?: string;
  hint?: string;
  rows: readonly GroupListRow[];
}) {
  const colors = useColors();
  return (
    <View>
      {heading ? (
        <Typo variant="body-m" weight="semibold" color="on-canvas-muted" className="mb-2xs">
          {heading}
        </Typo>
      ) : null}
      <View className="overflow-hidden rounded-xl bg-canvas">
        {rows.map((row, index) => {
          const trailing = row.trailing ?? (row.onPress ? 'chevron' : 'none');
          const content = (
            <>
              <Typo
                variant="headline-xs"
                weight="normal"
                color={row.danger ? 'on-canvas-accent' : 'on-canvas'}
                className="flex-1 py-s pr-s"
              >
                {row.label}
              </Typo>
              {row.value !== undefined ? (
                <Typo
                  variant="headline-xs"
                  weight="normal"
                  color="on-canvas-muted"
                  className="pr-2xs"
                >
                  {row.value}
                </Typo>
              ) : null}
              {trailing === 'switch' ? (
                <View className="pr-sm">
                  <AppSwitch
                    value={row.on ?? false}
                    onValueChange={(on) => row.onToggle?.(on)}
                    label={row.label}
                  />
                </View>
              ) : null}
              {trailing === 'chevron' ? (
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors['on-canvas-muted']}
                  style={{ marginRight: 16 }}
                />
              ) : null}
              {trailing === 'external' ? (
                <Ionicons
                  name="open-outline"
                  size={16}
                  color={colors['on-canvas-muted']}
                  style={{ marginRight: 16 }}
                />
              ) : null}
            </>
          );
          return (
            <View key={row.id}>
              {index > 0 ? (
                <View className="ml-sm bg-surface-sunken" style={{ height: 1 }} />
              ) : null}
              {row.onPress && trailing !== 'switch' ? (
                <Pressable
                  onPress={row.onPress}
                  accessibilityRole={trailing === 'external' ? 'link' : 'button'}
                  accessibilityLabel={row.label}
                  className="flex-row items-center pl-sm active:opacity-70"
                  style={{ minHeight: ROW_MIN_HEIGHT }}
                >
                  {content}
                </Pressable>
              ) : (
                <View className="flex-row items-center pl-sm" style={{ minHeight: ROW_MIN_HEIGHT }}>
                  {content}
                </View>
              )}
            </View>
          );
        })}
      </View>
      {hint ? (
        <Typo variant="caption" color="on-canvas-muted" className="mt-2xs px-sm">
          {hint}
        </Typo>
      ) : null}
    </View>
  );
}
