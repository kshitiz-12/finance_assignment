import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { Sparkline } from './Sparkline';
import { useTheme } from '../hooks/useTheme';
import { useCountUp } from '../hooks/useCountUp';
import { useCurrency } from '../context/CurrencyContext';
import { GRADIENT_PRIMARY, RADIUS } from '../constants/theme';

type Props = {
  balance: number;
  income: number;
  expense: number;
  spark: number[];
  /** `null` = not enough history to compare weeks */
  weeklyChangePct: number | null;
  hasTransactions: boolean;
};

export function HeroBalanceCard({
  balance,
  income,
  expense,
  spark,
  weeklyChangePct,
  hasTransactions,
}: Props) {
  const { colors, mode } = useTheme();
  const { formatMoney } = useCurrency();
  const b = useCountUp(balance);
  const inc = useCountUp(income);
  const exp = useCountUp(expense);
  const showTrend = hasTransactions && weeklyChangePct !== null;
  const positive = (weeklyChangePct ?? 0) >= 0;

  return (
    <GlassCard style={styles.card} intensity={34} padding={0}>
      <View style={styles.inner}>
        <View style={styles.accent} />
        <View style={styles.topRow}>
          <View style={styles.topLeft}>
            <Text style={[styles.label, { color: colors.textSubtle }]}>Total balance</Text>
            <Text style={[styles.balance, { color: colors.text }]}>{formatMoney(b)}</Text>
          </View>
          {showTrend ? (
            <LinearGradient
              colors={[...GRADIENT_PRIMARY]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.badge}
            >
              <Ionicons
                name={positive ? 'trending-up' : 'trending-down'}
                size={15}
                color="#fff"
                style={{ marginRight: 5 }}
              />
              <Text style={styles.badgeText}>
                {positive ? '+' : ''}
                {(weeklyChangePct as number).toFixed(1)}%
              </Text>
            </LinearGradient>
          ) : null}
        </View>
        {showTrend ? (
          <Text style={[styles.sub, { color: colors.textMuted }]}>vs last week</Text>
        ) : hasTransactions ? (
          <Text style={[styles.sub, { color: colors.textMuted }]}>Keep logging — weekly trend needs a prior week</Text>
        ) : (
          <Text style={[styles.sub, { color: colors.textMuted }]}>Add transactions to see balance history</Text>
        )}

        {hasTransactions && spark.length >= 2 ? (
          <View style={styles.sparkBlock}>
            <Text style={[styles.sparkLabel, { color: colors.textSubtle }]}>Balance trend · last 7 days</Text>
            <View
              style={[
                styles.sparkShell,
                {
                  borderColor: colors.cardBorder,
                  backgroundColor: mode === 'dark' ? 'rgba(15,23,42,0.35)' : 'rgba(241,245,249,0.9)',
                },
              ]}
            >
              <Sparkline values={spark} />
            </View>
          </View>
        ) : null}

        <View style={[styles.stats, { borderTopColor: colors.cardBorder }]}>
          <View style={styles.statCol}>
            <Text style={[styles.statLabel, { color: colors.textSubtle }]}>Income</Text>
            <Text style={[styles.statVal, { color: colors.success }]}>+{formatMoney(inc)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          <View style={styles.statCol}>
            <Text style={[styles.statLabel, { color: colors.textSubtle }]}>Expenses</Text>
            <Text style={[styles.statVal, { color: colors.danger }]}>−{formatMoney(exp)}</Text>
          </View>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 0 },
  inner: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(37, 99, 235, 0.85)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  topLeft: { flex: 1, paddingRight: 12 },
  label: { fontSize: 13, fontWeight: '500', letterSpacing: 0.2, marginBottom: 6 },
  balance: { fontSize: 32, fontWeight: '700', letterSpacing: -0.8 },
  sub: { fontSize: 12, marginTop: 4, marginBottom: 10, fontWeight: '500' },
  sparkBlock: { marginTop: 4, marginBottom: 2 },
  sparkLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  sparkShell: {
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingVertical: 8,
    overflow: 'hidden',
  },
  stats: {
    flexDirection: 'row',
    marginTop: 14,
    paddingTop: 16,
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  statCol: { flex: 1 },
  statLabel: { fontSize: 12, fontWeight: '500', marginBottom: 4 },
  statVal: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  divider: { width: StyleSheet.hairlineWidth, height: 32, marginHorizontal: 16 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  badgeText: { color: '#fff', fontWeight: '600', fontSize: 12, letterSpacing: 0.2 },
});
