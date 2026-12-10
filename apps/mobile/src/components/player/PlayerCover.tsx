import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, View } from 'react-native';

import { sizes, useColors } from '@/lib/theme';
import { useReduceMotion } from '@/lib/useReduceMotion';

const SCALE_PAUSED = sizes.playerCoverPaused / sizes.playerCover;

/**
 * The player's cover: full size while playing, shrunk while paused. The box is laid out at the
 * playing size and scaled, so the animation is a transform and nothing is measured again. With
 * Reduce Motion on, the size changes without animating.
 *
 * Without an image, or when it fails to load, the same shape holds a glyph.
 */
export function PlayerCover({
  uri,
  playing,
  live,
}: {
  uri?: string;
  playing: boolean;
  live: boolean;
}) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const target = playing ? 1 : SCALE_PAUSED;
  const scale = useRef(new Animated.Value(target)).current;

  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(target);
      return;
    }
    Animated.timing(scale, {
      toValue: target,
      duration: 220,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [target, reduceMotion, scale]);

  const showImage = uri != null && failedUri !== uri;

  return (
    <View
      className="items-center justify-center"
      style={{ height: sizes.playerCover }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        className="overflow-hidden rounded-lg bg-surface"
        style={{
          width: sizes.playerCover,
          height: sizes.playerCover,
          transform: [{ scale }],
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
        }}
      >
        {showImage ? (
          <Image
            source={{ uri }}
            style={{ width: '100%', height: '100%' }}
            alt=""
            accessible={false}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={uri}
            onError={() => setFailedUri(uri)}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Ionicons
              name={live ? 'radio' : 'headset'}
              size={72}
              color={live ? colors.accent : colors['on-canvas-muted']}
            />
          </View>
        )}
      </Animated.View>
    </View>
  );
}
