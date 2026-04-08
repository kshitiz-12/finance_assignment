import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../hooks/useTheme';
import { GRADIENT_SECONDARY } from '../constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  income: number;
  expense: number;
  size?: number;
};

export function DonutChart({ income, expense, size = 200 }: Props) {
  const { colors } = useTheme();
  const stroke = 16;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const C = 2 * Math.PI * r;
  const total = Math.max(income + expense, 1);
  const incPct = income / total;
  const expPct = expense / total;

  const incSweep = useSharedValue(0);
  const expSweep = useSharedValue(0);

  useEffect(() => {
    incSweep.value = withTiming(incPct * C, { duration: 900, easing: Easing.out(Easing.cubic) });
    expSweep.value = withTiming(expPct * C, { duration: 1000, easing: Easing.out(Easing.cubic) });
  }, [incPct, expPct, C, incSweep, expSweep]);

  const incProps = useAnimatedProps(() => ({
    strokeDasharray: [incSweep.value, Math.max(0.001, C - incSweep.value)],
  }));
  const expProps = useAnimatedProps(() => ({
    strokeDasharray: [expSweep.value, Math.max(0.001, C - expSweep.value)],
  }));

  const t1 = `rotate(-90 ${cx} ${cy})`;
  const t2 = `rotate(${-90 + incPct * 360} ${cx} ${cy})`;

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <G transform={t1}>
            <Circle cx={cx} cy={cy} r={r} stroke={colors.cardBorder} strokeWidth={stroke} fill="none" />
            <AnimatedCircle
              cx={cx}
              cy={cy}
              r={r}
              stroke={GRADIENT_SECONDARY[0]}
              strokeWidth={stroke}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={[0, C]}
              animatedProps={incProps}
            />
          </G>
          <G transform={t2}>
            <AnimatedCircle
              cx={cx}
              cy={cy}
              r={r}
              stroke={GRADIENT_SECONDARY[1]}
              strokeWidth={stroke}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={[0, C]}
              animatedProps={expProps}
            />
          </G>
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <Text style={[styles.pct, { color: colors.textMuted }]}>
            {Math.round(incPct * 100)}% / {Math.round(expPct * 100)}%
          </Text>
          <Text style={[styles.small, { color: colors.textSubtle }]}>in / out</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pct: {
    fontSize: 18,
    fontWeight: '700',
  },
  small: {
    fontSize: 11,
    marginTop: 2,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
