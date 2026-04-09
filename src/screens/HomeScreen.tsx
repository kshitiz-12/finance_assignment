import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { MainAppStackParamList, MainTabParamList } from '../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { ThemeToggle } from '../components/ThemeToggle';
import { TAB_BAR_CONTENT_INSET } from '../constants/layout';
import { HeroBalanceCard } from '../components/HeroBalanceCard';
import { DayWiseObservation } from '../components/DayWiseObservation';
import { TransactionRow } from '../components/TransactionRow';
import { EmptyState } from '../components/EmptyState';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { BrandLogo } from '../components/BrandLogo';
import { useTheme } from '../hooks/useTheme';
import { useTransactions } from '../context/TransactionsContext';
import { Transaction } from '../types';
/** Week-over-week net change %; `null` when there is no prior week to compare. */
function weeklyChangePct(transactions: Transaction[]): number | null {
  if (transactions.length === 0) return null;
  const now = Date.now();
  const week = 7 * 86400000;
  const thisStart = now - week;
  const prevStart = now - 2 * week;
  const sum = (list: Transaction[]) =>
    list.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
  const thisNet = sum(transactions.filter((t) => new Date(t.date).getTime() >= thisStart));
  const prevNet = sum(
    transactions.filter((t) => {
      const x = new Date(t.date).getTime();
      return x >= prevStart && x < thisStart;
    })
  );
  if (prevNet === 0 && thisNet === 0) return 0;
  if (prevNet === 0) return null;
  return ((thisNet - prevNet) / Math.abs(prevNet)) * 100;
}

function sparkSeries(transactions: Transaction[], balance: number): number[] {
  const days = 7;
  const pts: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const key = day.toDateString();
    let net = 0;
    for (const t of transactions) {
      if (new Date(t.date).toDateString() === key) {
        net += t.type === 'income' ? t.amount : -t.amount;
      }
    }
    pts.push(net);
  }
  let run = balance;
  for (let i = pts.length - 1; i >= 0; i--) {
    run -= pts[i];
  }
  const out: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    run += pts[i];
    out.push(run);
  }
  return out;
}

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const stackNav = navigation.getParent<NativeStackNavigationProp<MainAppStackParamList>>();
  const { list, totals, remove } = useTransactions();

  const change = useMemo(() => weeklyChangePct(list), [list]);
  const spark = useMemo(() => sparkSeries(list, totals.balance), [list, totals.balance]);
  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CONTENT_INSET + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.springify().damping(18)}>
          <View style={styles.topRow}>
            <BrandLogo logoSize={40} wordmarkFontSize={17} style={{ flex: 1, minWidth: 0 }} />
            <View style={styles.topActions}>
              <ThemeToggle />
              <AnimatedPressable
                haptic={false}
                onPress={() => stackNav?.navigate('Profile')}
                style={styles.profileHit}
              >
                <Ionicons name="person-circle-outline" size={28} color={colors.textMuted} />
              </AnimatedPressable>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).springify()} style={{ marginTop: 20 }}>
          <HeroBalanceCard
            balance={totals.balance}
            income={totals.income}
            expense={totals.expense}
            spark={spark}
            weeklyChangePct={change}
            hasTransactions={list.length > 0}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify()} style={{ marginTop: 16 }}>
          <DayWiseObservation layout="bars" days={7} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).springify()}>
          <Text style={[styles.section, { color: colors.textSubtle }]}>Recent activity</Text>
          {list.length === 0 ? (
            <EmptyState />
          ) : (
            list.slice(0, 12).map((item) => (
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  profileHit: { marginLeft: 4, padding: 4 },
  section: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.85,
    textTransform: 'uppercase',
    marginTop: 28,
    marginBottom: 10,
  },
});
