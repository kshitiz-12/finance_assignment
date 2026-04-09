import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';
import { useCurrency } from '../context/CurrencyContext';
import { useTransactions } from '../context/TransactionsContext';
import { buildDailyBuckets } from '../utils/dailyBreakdown';
import { RADIUS } from '../constants/theme';

const CHART_H = 92;
const BAR_W = 22;

type Props = {
  layout: 'bars' | 'table';
  days?: number;
};

export function DayWiseObservation({ layout, days = 7 }: Props) {
  const { colors, mode } = useTheme();
  const { formatMoney } = useCurrency();
  const { list } = useTransactions();

  const buckets = useMemo(() => buildDailyBuckets(list, days), [list, days]);

  const maxTotal = useMemo(() => {
    let m = 0;
    for (const b of buckets) {
      m = Math.max(m, b.income + b.expense);
    }
    return Math.max(m, 1);
  }, [buckets]);

  const trackBg = mode === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.05)';

  if (layout === 'bars') {
    return (
      <GlassCard intensity={34} padding={18}>
        <View style={styles.headerBlock}>
          <Text style={[styles.title, { color: colors.text }]}>Weekly cash activity</Text>
          <Text style={[styles.caption, { color: colors.textMuted }]}>
            Stacked bars show inflow vs outflow per day (last {days} days)
          </Text>
        </View>

        <View style={[styles.chartPad, { backgroundColor: trackBg, borderColor: colors.cardBorder }]}>
          <View style={styles.barRow}>
            {buckets.map((b) => {
              const total = b.income + b.expense;
              const fullH =
                total > 0 ? Math.min(CHART_H - 8, (total / maxTotal) * (CHART_H - 8)) : 0;
              const hExp = total > 0 ? (b.expense / total) * fullH : 0;
              const hInc = total > 0 ? (b.income / total) * fullH : 0;

              return (
                <View key={b.dayKey} style={styles.barCol}>
                  <View style={[styles.barShell, { height: CHART_H - 8 }]}>
                    {total <= 0 ? (
                      <View
                        style={[
                          styles.emptyBar,
                          { backgroundColor: mode === 'dark' ? 'rgba(148,163,184,0.06)' : 'rgba(15,23,42,0.04)' },
                        ]}
                      />
                    ) : (
                      <View style={[styles.stacked, { height: fullH }]}>
                        {hInc > 0 ? (
                          <View style={[styles.segFixed, { height: hInc, backgroundColor: colors.success }]} />
                        ) : null}
                        {hExp > 0 ? (
                          <View style={[styles.segFixed, { height: hExp, backgroundColor: colors.danger }]} />
                        ) : null}
                      </View>
                    )}
                  </View>
                  <Text style={[styles.dayMain, { color: colors.text }]} numberOfLines={1}>
                    {b.labelWeekday}
                  </Text>
                  <Text style={[styles.daySub, { color: colors.textSubtle }]} numberOfLines={1}>
                    {b.labelMonthDay.replace(/,\s*\d{4}/, '')}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legItem}>
            <View style={[styles.legSwatch, { backgroundColor: colors.success }]} />
            <Text style={[styles.legTxt, { color: colors.textMuted }]}>Inflow</Text>
          </View>
          <View style={styles.legItem}>
            <View style={[styles.legSwatch, { backgroundColor: colors.danger }]} />
            <Text style={[styles.legTxt, { color: colors.textMuted }]}>Outflow</Text>
          </View>
        </View>
      </GlassCard>
    );
  }

  return (
    <GlassCard intensity={36} padding={0}>
      <View style={[styles.tableHeadPad, { borderBottomColor: colors.cardBorder }]}>
        <Text style={[styles.tableTitle, { color: colors.text }]}>Daily ledger</Text>
        <Text style={[styles.caption, { color: colors.textMuted }]}>
          Amounts for each calendar day · net = in − out
        </Text>
      </View>

      <View style={[styles.tableHeaderRow, { backgroundColor: trackBg }]}>
        <Text style={[styles.th, styles.thDate, { color: colors.textSubtle }]}>Date</Text>
        <Text style={[styles.th, styles.thNum, { color: colors.textSubtle }]}>In</Text>
        <Text style={[styles.th, styles.thNum, { color: colors.textSubtle }]}>Out</Text>
        <Text style={[styles.th, styles.thNet, { color: colors.textSubtle }]}>Net</Text>
      </View>

      {buckets.map((b, i) => {
        const netPos = b.net >= 0;
        return (
          <View
            key={b.dayKey}
            style={[
              styles.dataRow,
              {
                borderBottomColor: colors.cardBorder,
                borderBottomWidth: i === buckets.length - 1 ? 0 : StyleSheet.hairlineWidth,
                backgroundColor:
                  i % 2 === 0
                    ? 'transparent'
                    : mode === 'dark'
                      ? 'rgba(148,163,184,0.04)'
                      : 'rgba(15,23,42,0.02)',
              },
            ]}
          >
            <View style={styles.cellDate}>
              <Text style={[styles.rowDay, { color: colors.text }]}>{b.labelWeekday}</Text>
              <Text style={[styles.rowDate, { color: colors.textMuted }]}>{b.labelMonthDay}</Text>
            </View>
            <Text style={[styles.cellNum, styles.inCol, { color: colors.success }]}>
              {formatMoney(b.income)}
            </Text>
            <Text style={[styles.cellNum, styles.outCol, { color: colors.danger }]}>
              {formatMoney(b.expense)}
            </Text>
            <View style={styles.netCell}>
              <View
                style={[
                  styles.netPill,
                  {
                    backgroundColor: netPos
                      ? mode === 'dark'
                        ? 'rgba(34,197,94,0.14)'
                        : 'rgba(22,163,74,0.12)'
                      : mode === 'dark'
                        ? 'rgba(248,113,113,0.14)'
                        : 'rgba(220,38,38,0.1)',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.netPillTxt,
                    { color: netPos ? colors.success : colors.danger },
                  ]}
                >
                  {netPos ? '+' : '−'}
                  {formatMoney(Math.abs(b.net))}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  headerBlock: { marginBottom: 14 },
  title: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  caption: { fontSize: 13, marginTop: 6, lineHeight: 18, fontWeight: '400' },
  chartPad: {
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  barRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barCol: { flex: 1, alignItems: 'center', minWidth: 0, maxWidth: 56 },
  barShell: {
    width: BAR_W,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  stacked: {
    width: BAR_W,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },
  segFixed: { width: '100%', borderRadius: 0 },
  emptyBar: {
    width: BAR_W,
    height: 4,
    borderRadius: 3,
  },
  dayMain: { fontSize: 11, fontWeight: '700', marginTop: 8, textAlign: 'center' },
  daySub: { fontSize: 10, fontWeight: '500', marginTop: 2, textAlign: 'center' },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 14,
  },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legSwatch: { width: 10, height: 10, borderRadius: 3 },
  legTxt: { fontSize: 12, fontWeight: '600' },

  tableHeadPad: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tableTitle: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 6,
  },
  th: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  thDate: { flex: 1.4, minWidth: 0 },
  thNum: { width: 76, textAlign: 'right' },
  thNet: { width: 100, textAlign: 'right' },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 6,
  },
  cellDate: { flex: 1.4, minWidth: 0 },
  rowDay: { fontSize: 15, fontWeight: '700' },
  rowDate: { fontSize: 12, marginTop: 2, fontWeight: '500' },
  cellNum: {
    width: 76,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  inCol: {},
  outCol: {},
  netCell: { width: 100, alignItems: 'flex-end' },
  netPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    maxWidth: '100%',
  },
  netPillTxt: { fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
