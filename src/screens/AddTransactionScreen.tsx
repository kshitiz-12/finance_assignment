import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { useCurrency } from '../context/CurrencyContext';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
import { Transaction, TransactionType } from '../types';
export function AddTransactionScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { symbol } = useCurrency();
  const navigation = useNavigation();
  const route = useRoute();
  const { add, update, list } = useTransactions();
  const { categoriesForType, resolveById } = useCategories();

  const editId =
    route.params && typeof route.params === 'object' && 'id' in route.params
      ? (route.params as { id: string }).id
      : undefined;
  const existing = useMemo(() => list.find((t) => t.id === editId), [list, editId]);

  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [categoryId, setCategoryId] = useState('food');
  const [date, setDate] = useState(new Date());
  const [note, setNote] = useState('');
  const [showDate, setShowDate] = useState(false);
  const [amtFocus, setAmtFocus] = useState(false);
  const [amountError, setAmountError] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setAmount(String(existing.amount));
      setType(existing.type);
      setCategoryId(existing.categoryId);
      setDate(new Date(existing.date));
      setNote(existing.note);
    }
  }, [existing]);

  const categories = useMemo(() => categoriesForType(type), [type, categoriesForType]);

  useEffect(() => {
    if (!categories.some((c) => c.id === categoryId) && categories[0]) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const submit = async () => {
    const raw = amount.replace(/,/g, '').trim();
    const n = Number.parseFloat(raw);
    if (raw === '' || Number.isNaN(n) || n <= 0) {
      setAmountError('Enter a valid amount greater than zero');
      return;
    }
    setAmountError(null);
    const cat = resolveById(categoryId) ?? categories[0];
    if (!cat) {
      setAmountError('Pick a category');
      return;
    }
    const payload: Transaction = {
      id: existing?.id ?? `tx-${Date.now()}`,
      amount: n,
      type,
      categoryId: cat.id,
      categoryName: cat.name,
      categoryIcon: cat.icon,
      categoryColor: cat.color,
      date: date.toISOString(),
      note: note.trim(),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    if (existing) await update(existing.id, payload);
    else await add(payload);
    navigation.goBack();
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeIn} style={styles.headerRow}>
            <AnimatedPressable onPress={() => navigation.goBack()} style={styles.backHit}>
              <Ionicons name="chevron-back" size={26} color={colors.text} />
            </AnimatedPressable>
            <Text style={[styles.title, { color: colors.text }]}>
              {existing ? 'Edit transaction' : 'New transaction'}
            </Text>
            <View style={{ width: 40 }} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(60).springify()} style={styles.amountBlock}>
            <Text style={[styles.floating, { color: amtFocus || amount ? colors.textMuted : colors.textSubtle }]}>
              Amount
            </Text>
            <View style={styles.amountRow}>
              <Text style={[styles.currencyPrefix, { color: colors.textSubtle }]}>{symbol}</Text>
              <TextInput
                value={amount}
                onChangeText={(v) => {
                  setAmount(v);
                  if (amountError) setAmountError(null);
                }}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.textSubtle}
                onFocus={() => setAmtFocus(true)}
                onBlur={() => setAmtFocus(false)}
                style={[styles.amountInput, { color: colors.text }]}
              />
            </View>
            {amountError ? (
              <Text style={[styles.fieldErr, { color: colors.danger }]}>{amountError}</Text>
            ) : null}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.typeRow}>
            {(['expense', 'income'] as const).map((t) => {
              const on = type === t;
              return (
                <AnimatedPressable
                  key={t}
                  onPress={() => setType(t)}
                  style={[
                    styles.typeChip,
                    {
                      borderColor: on ? '#00C9FF' : colors.cardBorder,
                      backgroundColor: on ? 'rgba(0,201,255,0.12)' : 'transparent',
                    },
                  ]}
                >
                  <Text style={[styles.typeTxt, { color: on ? '#00C9FF' : colors.textMuted }]}>
                    {t === 'expense' ? 'Expense' : 'Income'}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(140).springify()}>
            <Text style={[styles.section, { color: colors.text }]}>Category</Text>
            <View style={styles.grid}>
              {categories.map((c) => {
                const on = categoryId === c.id;
                return (
                  <AnimatedPressable
                    key={c.id}
                    onPress={() => setCategoryId(c.id)}
                    style={[
                      styles.catCell,
                      {
                        borderColor: on ? c.color : colors.cardBorder,
                        backgroundColor: on ? `${c.color}22` : colors.card,
                      },
                    ]}
                  >
                    <Ionicons
                      name={(c.icon as keyof typeof Ionicons.glyphMap) || 'ellipse'}
                      size={22}
                      color={c.color}
                    />
                    <Text style={[styles.catName, { color: colors.textMuted }]} numberOfLines={1}>
                      {c.name}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(180).springify()}>
            <GlassCard style={{ marginTop: 12 }} intensity={32}>
              <Text style={[styles.section, { color: colors.text, marginBottom: 8 }]}>Date</Text>
              <Pressable onPress={() => setShowDate(true)} style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
                <Text style={{ color: colors.text, marginLeft: 10, fontSize: 16 }}>
                  {date.toLocaleDateString()}
                </Text>
              </Pressable>
              {showDate && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(_, d) => {
                    setShowDate(Platform.OS === 'ios');
                    if (d) setDate(d);
                  }}
                />
              )}
            </GlassCard>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(220).springify()}>
            <GlassCard style={{ marginTop: 12 }} intensity={32}>
              <Text style={[styles.floating, { color: note ? colors.textMuted : colors.textSubtle, marginBottom: 8 }]}>
                Notes
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Add a note…"
                placeholderTextColor={colors.textSubtle}
                multiline
                style={[styles.notes, { color: colors.text }]}
              />
            </GlassCard>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(260).springify()} style={{ marginTop: 24 }}>
            <GradientButton label={existing ? 'Save changes' : 'Add transaction'} onPress={submit} />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  backHit: { padding: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  amountBlock: { marginVertical: 16, alignSelf: 'stretch', alignItems: 'center' },
  floating: { fontSize: 13, marginBottom: 6, alignSelf: 'center' },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    maxWidth: '100%',
    paddingHorizontal: 12,
  },
  currencyPrefix: {
    fontSize: 32,
    fontWeight: '800',
    marginRight: 4,
    lineHeight: 56,
  },
  fieldErr: { fontSize: 13, fontWeight: '600', marginTop: 8, textAlign: 'center' },
  amountInput: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
    textAlign: 'left',
    minWidth: 120,
    flexShrink: 1,
    paddingVertical: 0,
  },
  typeRow: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 8 },
  typeChip: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  typeTxt: { fontWeight: '700', fontSize: 14 },
  section: { fontSize: 16, fontWeight: '700', marginBottom: 10, marginTop: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCell: {
    width: '30%',
    minWidth: 100,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  catName: { fontSize: 11, marginTop: 6, fontWeight: '600' },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  notes: { minHeight: 72, textAlignVertical: 'top', fontSize: 15 },
});
