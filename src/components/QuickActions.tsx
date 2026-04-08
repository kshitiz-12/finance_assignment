import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './AnimatedPressable';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';
import { GRADIENT_PRIMARY, GRADIENT_SECONDARY, RADIUS } from '../constants/theme';

type Action = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: readonly [string, string];
  onPress: () => void;
};

type Props = {
  onAddExpense: () => void;
  onAddIncome: () => void;
  onScan: () => void;
};

export function QuickActions({ onAddExpense, onAddIncome, onScan }: Props) {
  const { colors, mode } = useTheme();

  const scanGradient: readonly [string, string] =
    mode === 'dark' ? ['#64748B', '#334155'] : ['#94A3B8', '#64748B'];

  const actions: Action[] = [
    {
      key: 'exp',
      label: 'Expense',
      icon: 'trending-down',
      gradient: GRADIENT_SECONDARY,
      onPress: onAddExpense,
    },
    {
      key: 'inc',
      label: 'Income',
      icon: 'trending-up',
      gradient: GRADIENT_PRIMARY,
      onPress: onAddIncome,
    },
    {
      key: 'scan',
      label: 'Scan',
      icon: 'scan-outline',
      gradient: scanGradient,
      onPress: onScan,
    },
  ];

  return (
    <GlassCard style={styles.card} intensity={38} padding={0}>
      <View style={styles.row}>
        {actions.map((a, i) => (
          <React.Fragment key={a.key}>
            {i > 0 ? <View style={[styles.sep, { backgroundColor: colors.cardBorder }]} /> : null}
            <AnimatedPressable
              accessibilityRole="button"
              accessibilityLabel={a.label}
              onPress={a.onPress}
              style={styles.tile}
            >
              <LinearGradient
                colors={[...a.gradient]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.icon}
              >
                <Ionicons name={a.icon} size={22} color="#FFFFFF" />
              </LinearGradient>
              <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
                {a.label}
              </Text>
            </AnimatedPressable>
          </React.Fragment>
        ))}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 2,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 96,
  },
  sep: {
    width: 1,
    marginVertical: 16,
    opacity: 0.85,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 6,
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
