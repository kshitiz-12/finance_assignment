import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';
import { useCurrency } from '../context/CurrencyContext';
import { useTransactions } from '../context/TransactionsContext';
import { currentMonthKey, formatMonthKeyLabel } from '../utils/format';
import { totalsForMonthKey } from '../utils/monthSummary';

export function MonthlySummaryCard() {
  const { colors } = useTheme();
  const { formatMoney } = useCurrency();
  const { list } = useTransactions();

  const key = currentMonthKey();
  const { income, expense, net } = useMemo(() => totalsForMonthKey(list, key), [list, key]);
  const label = formatMonthKeyLabel(key);

  return (
    <GlassCard intensity={38} padding={18}>
      <Text style={[styles.eyebrow, { color: colors.textSubtle }]}>Monthly summary</Text>
      <Text style={[styles.title, { color: colors.text }]}>{label}</Text>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Text style={[styles.lab, { color: colors.textMuted }]}>Income</Text>
          <Text style={[styles.val, { color: colors.success }]}>{formatMoney(income)}</Text>
        </View>
        <View style={[styles.vsep, { backgroundColor: colors.cardBorder }]} />
        <View style={styles.cell}>
          <Text style={[styles.lab, { color: colors.textMuted }]}>Expenses</Text>
          <Text style={[styles.val, { color: colors.danger }]}>{formatMoney(expense)}</Text>
        </View>
        <View style={[styles.vsep, { backgroundColor: colors.cardBorder }]} />
        <View style={styles.cell}>
          <Text style={[styles.lab, { color: colors.textMuted }]}>Remaining</Text>
          <Text
            style={[
              styles.val,
              { color: net >= 0 ? colors.success : colors.danger },
            ]}
          >
            {formatMoney(net)}
          </Text>
        </View>
      </View>
      <Text style={[styles.hint, { color: colors.textSubtle }]}>
        Totals include only transactions dated in this calendar month.
      </Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  cell: { flex: 1, minWidth: 0 },
  lab: { fontSize: 11, fontWeight: '600', marginBottom: 6 },
  val: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  vsep: { width: StyleSheet.hairlineWidth, marginHorizontal: 8 },
  hint: { fontSize: 11, marginTop: 12, lineHeight: 15, fontWeight: '500' },
});
