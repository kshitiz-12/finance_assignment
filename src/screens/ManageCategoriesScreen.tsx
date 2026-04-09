import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { useCategories } from '../context/CategoriesContext';
import { CategoryScope, CustomCategory } from '../types';
import { RADIUS } from '../constants/theme';

const ICONS = [
  'pricetag',
  'gift',
  'cart',
  'cafe',
  'bus',
  'airplane-outline',
  'book',
  'hammer',
  'briefcase',
  'school',
  'heart',
  'flash',
] as const;

const SWATCHES = ['#FF6B9D', '#00C9FF', '#A78BFA', '#FBBF24', '#34D399', '#F472B6', '#6C63FF', '#22D3EE', '#94A3B8'];

const SCOPES: { key: CategoryScope; label: string }[] = [
  { key: 'income', label: 'Income' },
  { key: 'expense', label: 'Expense' },
  { key: 'both', label: 'Both' },
];

export function ManageCategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { customCategories, addCustomCategory, removeCustomCategory } = useCategories();

  const [name, setName] = useState('');
  const [scope, setScope] = useState<CategoryScope>('expense');
  const [color, setColor] = useState(SWATCHES[0]);
  const [icon, setIcon] = useState<string>(ICONS[0]);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(async () => {
    const t = name.trim();
    if (t.length < 2) {
      setError('Enter at least 2 characters');
      return;
    }
    setError(null);
    await addCustomCategory({
      name: t,
      icon,
      color,
      scope,
    });
    setName('');
  }, [name, icon, color, scope, addCustomCategory]);

  const scopeLabel = (s: CategoryScope) => SCOPES.find((x) => x.key === s)?.label ?? s;

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.springify()} style={styles.headerRow}>
            <AnimatedPressable onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={26} color={colors.text} />
            </AnimatedPressable>
            <Text style={[styles.title, { color: colors.text }]}>Categories</Text>
            <View style={{ width: 40 }} />
          </Animated.View>

          <Text style={[styles.lead, { color: colors.textMuted }]}>
            Default categories are always available. Add your own for things like rent, subscriptions, or side
            income.
          </Text>

          <GlassCard style={{ marginTop: 14 }} intensity={36} padding={18}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>New category</Text>
            <Text style={[styles.label, { color: colors.textSubtle }]}>Name</Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (error) setError(null);
              }}
              placeholder="e.g. Rent, Freelance"
              placeholderTextColor={colors.textSubtle}
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.cardBorder, backgroundColor: colors.card },
              ]}
            />
            {error ? <Text style={[styles.err, { color: colors.danger }]}>{error}</Text> : null}

            <Text style={[styles.label, { color: colors.textSubtle, marginTop: 14 }]}>Use for</Text>
            <View style={styles.scopeRow}>
              {SCOPES.map((s) => {
                const on = scope === s.key;
                return (
                  <AnimatedPressable
                    key={s.key}
                    onPress={() => setScope(s.key)}
                    style={[
                      styles.scopeChip,
                      {
                        borderColor: on ? '#00C9FF' : colors.cardBorder,
                        backgroundColor: on ? 'rgba(0,201,255,0.12)' : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.scopeTxt, { color: on ? '#00C9FF' : colors.textMuted }]}>
                      {s.label}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.textSubtle, marginTop: 14 }]}>Color</Text>
            <View style={styles.swatches}>
              {SWATCHES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  style={({ pressed }) => [
                    styles.swatch,
                    { backgroundColor: c, opacity: pressed ? 0.85 : 1 },
                    color === c && styles.swatchOn,
                  ]}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSubtle, marginTop: 14 }]}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.iconRow}>
              {ICONS.map((ic) => {
                const on = icon === ic;
                return (
                  <AnimatedPressable
                    key={ic}
                    onPress={() => setIcon(ic)}
                    style={[
                      styles.iconHit,
                      {
                        borderColor: on ? color : colors.cardBorder,
                        backgroundColor: on ? `${color}22` : colors.card,
                      },
                    ]}
                  >
                    <Ionicons
                      name={(ic as keyof typeof Ionicons.glyphMap) || 'ellipse'}
                      size={22}
                      color={on ? color : colors.textMuted}
                    />
                  </AnimatedPressable>
                );
              })}
            </ScrollView>

            <Animated.View style={{ marginTop: 18 }}>
              <GradientButton label="Add category" onPress={save} />
            </Animated.View>
          </GlassCard>

          <Text style={[styles.section, { color: colors.textSubtle, marginTop: 22 }]}>Your categories</Text>
          {customCategories.length === 0 ? (
            <GlassCard intensity={28} padding={20}>
              <Text style={[styles.empty, { color: colors.textMuted }]}>
                No custom categories yet. Create one above.
              </Text>
            </GlassCard>
          ) : (
            customCategories.map((c: CustomCategory) => (
              <GlassCard key={c.id} style={{ marginTop: 10 }} intensity={32} padding={14}>
                <View style={styles.rowItem}>
                  <View style={[styles.dot, { backgroundColor: c.color }]}>
                    <Ionicons
                      name={(c.icon as keyof typeof Ionicons.glyphMap) || 'ellipse'}
                      size={18}
                      color="#fff"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.catName, { color: colors.text }]}>{c.name}</Text>
                    <Text style={[styles.catMeta, { color: colors.textMuted }]}>{scopeLabel(c.scope)}</Text>
                  </View>
                  <AnimatedPressable onPress={() => removeCustomCategory(c.id)} hitSlop={10}>
                    <Ionicons name="trash-outline" size={22} color={colors.danger} />
                  </AnimatedPressable>
                </View>
              </GlassCard>
            ))
          )}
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
    marginBottom: 6,
  },
  title: { fontSize: 22, fontWeight: '700' },
  lead: { fontSize: 14, lineHeight: 20, marginTop: 4 },
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  err: { fontSize: 13, marginTop: 6, fontWeight: '600' },
  scopeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scopeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  scopeTxt: { fontWeight: '700', fontSize: 13 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  swatchOn: { borderWidth: 2, borderColor: '#fff' },
  iconRow: { gap: 10, paddingVertical: 4 },
  iconHit: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  empty: { fontSize: 14, textAlign: 'center' },
  rowItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: { fontSize: 16, fontWeight: '700' },
  catMeta: { fontSize: 12, marginTop: 2, fontWeight: '500' },
});
