import type { ReactNode } from 'react';
import { View } from 'react-native';

import { SectionHeader } from './SectionHeader';

export type InfoCardProps = {
  /** The section heading over the card. */
  label: string;
  /** Space to whatever is above. Every call site passes one. */
  className?: string;
  children?: ReactNode;
};

/**
 * A section heading over one larger content card, the shape the Mitmachen tab's Faktenforum,
 * tip, atlas and Sudoku blocks share: the heading as on every other section, then a clipped
 * `surface` card with the stage cards' corner radius and 24 px inside.
 *
 * Not `SectionCard`, which is the small-capitals label over a bordered card that the
 * settings and Backstage screens are stacks of. The two answer different screens and
 * differ in every measure, so one with a switch would be two components in one file.
 */
export function InfoCard({ label, className, children }: InfoCardProps) {
  return (
    <View className={className}>
      <SectionHeader title={label} />
      <View className="mt-s overflow-hidden rounded-lg bg-surface p-m">{children}</View>
    </View>
  );
}
