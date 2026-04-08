import { useEffect, useState } from 'react';
import {
  Easing,
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export function useCountUp(target: number, duration = 1100): number {
  const [display, setDisplay] = useState(0);
  const v = useSharedValue(0);

  useEffect(() => {
    v.value = 0;
    v.value = withTiming(target, { duration, easing: Easing.out(Easing.cubic) });
  }, [target, duration, v]);

  useAnimatedReaction(
    () => v.value,
    (cur) => {
      runOnJS(setDisplay)(Math.round(cur * 100) / 100);
    },
    [v]
  );

  return display;
}
