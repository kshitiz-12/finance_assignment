import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../hooks/useTheme';
import { GRADIENT_PRIMARY } from '../constants/theme';

const W = Dimensions.get('window').width - 48;
const BAR_H = 120;

type Props = {
  values: number[];
  labels: string[];
};

export function WeeklyBarChart({ values, labels }: Props) {
  const { colors } = useTheme();
  const max = Math.max(...values, 1);
  const barW = (W - 8 * 6) / 7;

  return (
    <View style={styles.wrap}>
      <View style={[styles.row, { height: BAR_H }]}>
        {values.map((v, i) => (
          <Bar key={i} value={v} max={max} width={barW} delay={i * 55} />
        ))}
      </View>
      <View style={styles.labels}>
        {labels.map((l, i) => (
          <Text key={i} style={[styles.label, { color: colors.textSubtle, width: barW + 4 }]}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

function Bar({ value, max, width, delay }: { value: number; max: number; width: number; delay: number }) {
  const h = useSharedValue(0);

  useEffect(() => {
    const target = (value / max) * (BAR_H - 8);
    h.value = withDelay(delay, withTiming(target, { duration: 650, easing: Easing.out(Easing.cubic) }));
  }, [value, max, delay, h]);

  const animStyle = useAnimatedStyle(() => ({
    height: h.value,
  }));

  return (
    <View style={{ alignItems: 'center', width, justifyContent: 'flex-end' }}>
      <Animated.View style={[styles.bar, { width: width - 4 }, animStyle]}>
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: 10,
              backgroundColor: GRADIENT_PRIMARY[0],
            },
          ]}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: 10,
              backgroundColor: '#00C9FF',
              opacity: 0.35,
            },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: W, alignSelf: 'center' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  bar: {
    borderRadius: 10,
    overflow: 'hidden',
    minHeight: 4,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  label: {
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
});
