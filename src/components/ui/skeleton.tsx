import { useEffect, useRef } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, useTheme } from '@/theme';

export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const shimmer = useRef(new Animated.Value(0.35));
  // Animated.Value is stable and must be attached during render.
  // eslint-disable-next-line react-hooks/refs
  const opacity = shimmer.current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 750, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          backgroundColor: colors.surfaceSecondary,
          borderRadius: Radius.md,
          opacity,
        },
        style,
      ]}
    />
  );
}

