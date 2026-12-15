import { View } from 'react-native';

import { Typo } from '@/components/ui';
import { AppSwitch } from '@/components/profile/AppSwitch';

/**
 * A settings row: label, explanation, switch.
 *
 * `Switch` from react-native rather than the one from `@expo/ui`: that one is native
 * (SwiftUI/Compose) and would disappear on web — the same trade-off as the player's
 * progress bar.
 *
 * **The switch is the smallest control in the app and is left that way.** The web
 * export draws it 40 x 20, which #102 measured on all five of them; a `style` is no
 * answer, because react-native's `Switch` renders the platform's own control and
 * sizing the container moves the track without resizing it. The two ways out are
 * both worse than the defect: a wrapper `Pressable` over the whole row puts a second
 * control in the accessibility tree saying the same thing, and hiding the real one
 * behind it takes the switch away from a keyboard. On the phone the platform's
 * control carries the platform's own touch area, so this is a web-target finding and
 * not a layout the app chose. `__tests__/tap-targets.test.ts` says the same thing
 * where it lists what it cannot read.
 */
export function SettingRow({
  label,
  description,
  value,
  onValueChange,
  className,
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  className?: string;
}) {
  return (
    <View className={['flex-row items-center py-2xs', className ?? ''].join(' ')}>
      <View className="flex-1 pr-s">
        <Typo variant="body-m">{label}</Typo>
        {description ? (
          <Typo variant="body-s" color="grey-500" className="mt-4xs">
            {description}
          </Typo>
        ) : null}
      </View>
      <AppSwitch value={value} onValueChange={onValueChange} label={label} />
    </View>
  );
}
