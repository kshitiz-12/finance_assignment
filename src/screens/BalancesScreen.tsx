import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { ThemeToggle } from '../components/ThemeToggle';
import { TAB_BAR_CONTENT_INSET } from '../constants/layout';
import { GlassCard } from '../components/GlassCard';
import { DonutChart } from '../components/DonutChart';
import { DayWiseObservation } from '../components/DayWiseObservation';
import { MonthlySummaryCard } from '../components/MonthlySummaryCard';
import { TransactionRow } from '../components/TransactionRow';
import { EmptyState } from '../components/EmptyState';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { useTransactions } from '../context/TransactionsContext';
import { useCurrency } from '../context/CurrencyContext';

export function BalancesScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { formatMoney } = useCurrency();
  const navigation = useNavigation();
  const { list, remove } = useTransactions();
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');

  const { income, expense, filtered } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const t of list) {
      if (t.type === 'income') inc += t.amount;
      else exp += t.amount;
    }
    const filteredList =
      filter === 'all'
        ? list
        : list.filter((t) => (filter === 'income' ? t.type === 'income' : t.type === 'expense'));
    return { income: inc, expense: exp, filtered: filteredList };
  }, [list, filter]);

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CONTENT_INSET + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.springify()}>
          <ScreenHeader
            eyebrow="Insights"
            title="Balances"
            subtitle="Overall split, daily breakdown, and your full list — filter by type."
            right={<ThemeToggle />}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(50).springify()} style={{ marginTop: 14 }}>
          <MonthlySummaryCard />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).springify()} style={{ marginTop: 14 }}>
          <GlassCard intensity={36}>
            <Text style={[styles.cardTitle, { color: colors.textSubtle }]}>All-time split</Text>
            <DonutChart income={income} expense={expense} />
            <View style={styles.legend}>
              <View style={[styles.pill, { backgroundColor: `${colors.success}12` }]}>
                <View style={[styles.dot, { backgroundColor: colors.success }]} />
                <Text style={[styles.pillTxt, { color: colors.textMuted }]}>Income</Text>
                <Text style={[styles.pillAmt, { color: colors.text }]}>{formatMoney(income)}</Text>
              </View>
              <View style={[styles.pill, { backgroundColor: `${colors.danger}10` }]}>
                <View style={[styles.dot, { backgroundColor: colors.danger }]} />
                <Text style={[styles.pillTxt, { color: colors.textMuted }]}>Expense</Text>
                <Text style={[styles.pillAmt, { color: colors.text }]}>{formatMoney(expense)}</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()} style={{ marginTop: 14 }}>
          <DayWiseObservation layout="table" days={7} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).springify()} style={{ marginTop: 16 }}>
          <View style={styles.filterRow}>
            <Text style={[styles.section, { color: colors.textSubtle }]}>All transactions</Text>
            <View style={[styles.seg, { borderColor: colors.cardBorder }]}>
              {(['all', 'expense', 'income'] as const).map((k) => (
                <AnimatedPressable
                  key={k}
                  onPress={() => setFilter(k)}
                  style={[
                    styles.segHit,
                    filter === k && { backgroundColor: 'rgba(59,130,246,0.2)' },
                  ]}
                >
                  <Text
                    style={[
                      styles.segTxt,
                      { color: filter === k ? colors.text : colors.textMuted },
                    ]}
                  >
                    {k === 'all' ? 'All' : k === 'expense' ? 'Expense' : 'Income'}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          </View>
          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            filtered.map((item) => (
              <TransactionRow
                key={item.id}
                item={item}
                onDelete={() => remove(item.id)}
                onEdit={() => navigation.getParent()?.navigate('EditTransaction', { id: item.id })}
              />
            ))
          )}
        </Animated.View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },
  cardTitle: { fontSize: 11, fontWeight: '600', letterSpacing: 0.85, textTransform: 'uppercase', marginBottom: 12 },
  legend: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pillTxt: { fontSize: 12, fontWeight: '600' },
  pillAmt: { fontSize: 13, fontWeight: '700', letterSpacing: -0.2 },
  section: { fontSize: 13, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 10,
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  segHit: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  segTxt: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
});
