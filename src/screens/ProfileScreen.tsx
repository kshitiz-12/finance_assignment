import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { ScreenHeader } from '../components/ScreenHeader';
import { ThemeToggle } from '../components/ThemeToggle';
import { TAB_BAR_CONTENT_INSET } from '../constants/layout';
import { GlassCard } from '../components/GlassCard';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { useTransactions } from '../context/TransactionsContext';
import { useAuth } from '../context/AuthContext';
import { loadProfile } from '../utils/storage';
import { UserProfile } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { RADIUS } from '../constants/theme';
import type { MainAppStackParamList } from '../navigation/types';

type TabKey = 'wallet' | 'settings';

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<MainAppStackParamList>>();
  const { totals } = useTransactions();
  const { signOut } = useAuth();
  const { formatMoney } = useCurrency();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<TabKey>('wallet');

  const refresh = useCallback(() => {
    loadProfile().then(setProfile);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const hue = profile?.avatarHue ?? 265;
  const displayName = profile?.name?.trim() ? profile.name : 'Your name';
  const displayEmail = profile?.email?.trim() ? profile.email : 'No email set';
  const initials = profile?.name?.trim()
    ? profile.name
        .split(/\s+/)
        .map((s) => s[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '?';
  const activeBg = mode === 'dark' ? '#F8FAFC' : 'rgba(8, 33, 87, 0.14)';
  const activeFg = mode === 'dark' ? '#0F172A' : '#0F172A';
  const inactiveBg = 'transparent';
  const inactiveFg = colors.textMuted;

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
            left={
              <AnimatedPressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Go back">
                <Ionicons name="chevron-back" size={26} color={colors.text} />
              </AnimatedPressable>
            }
            // eyebrow="Account"
            title="Profile"
            right={<ThemeToggle />}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify()} style={{ marginTop: 18 }}>
          <GlassCard intensity={40}>
            <View style={styles.row}>
              {profile?.photoUri ? (
                <Image source={{ uri: profile.photoUri }} style={styles.avatarImg} />
              ) : (
                <LinearGradient
                  colors={[`hsl(${hue},85%,55%)`, `hsl(${(hue + 40) % 360},85%,45%)`]}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarTxt}>{initials}</Text>
                </LinearGradient>
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.text }]}>{displayName}</Text>
                <Text style={[styles.email, { color: colors.textMuted }]}>{displayEmail}</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()} style={{ marginTop: 16 }}>
          <View style={[styles.segment, { borderColor: colors.cardBorder, backgroundColor: mode === 'dark' ? 'rgba(30,41,59,0.6)' : 'rgba(255,255,255,0.7)' }]}>
            <AnimatedPressable
              onPress={() => setTab('wallet')}
              style={[
                styles.segBtn,
                tab === 'wallet' && { backgroundColor: activeBg },
              ]}
            >
              <Text style={[styles.segLabel, { color: tab === 'wallet' ? activeFg : inactiveFg }]}>Wallet</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => setTab('settings')}
              style={[
                styles.segBtn,
                tab === 'settings' && { backgroundColor: activeBg },
              ]}
            >
              <Text style={[styles.segLabel, { color: tab === 'settings' ? activeFg : inactiveFg }]}>Settings</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>

        {tab === 'wallet' ? (
          <Animated.View entering={FadeInDown.delay(40).springify()} style={{ marginTop: 14 }}>
            <GlassCard intensity={36}>
              <Text style={[styles.cardTitle, { color: colors.textSubtle }]}>Spending summary</Text>
              <Text style={[styles.big, { color: colors.danger }]}>{formatMoney(totals.expense)}</Text>
              <Text style={[styles.muted, { color: colors.textSubtle }]}>Total recorded expenses</Text>
              <View style={[styles.statLine, { backgroundColor: colors.cardBorder }]} />
              <Text style={[styles.muted, { color: colors.textMuted }]}>
                Balance {formatMoney(totals.balance)}
              </Text>
            </GlassCard>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.delay(40).springify()} style={{ marginTop: 14 }}>
            <GlassCard intensity={32} padding={8}>
              <MenuRow
                icon="create-outline"
                label="Edit Profile"
                colors={colors}
                onPress={() => navigation.navigate('EditProfile')}
              />
              <MenuRow
                icon="grid-outline"
                label="Categories"
                colors={colors}
                onPress={() => navigation.navigate('ManageCategories')}
              />
              {/* <MenuRow
                icon="settings-outline"
                label="Settings"
                colors={colors}
                onPress={() => {}}
              /> */}
              <MenuRow
                icon="log-out-outline"
                label="Logout"
                colors={colors}
                danger
                onPress={() => signOut()}
              />
            </GlassCard>
          </Animated.View>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

function MenuRow({
  icon,
  label,
  colors,
  danger,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  colors: { text: string; textMuted: string; danger: string };
  danger?: boolean;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable onPress={onPress} style={styles.menuRow}>
      <Ionicons name={icon} size={22} color={danger ? colors.danger : colors.textMuted} style={{ marginRight: 12 }} />
      <Text style={[styles.menuLabel, { color: danger ? colors.danger : colors.text }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 22,
    marginRight: 14,
  },
  avatarTxt: { color: '#fff', fontSize: 22, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '700' },
  email: { fontSize: 14, marginTop: 4 },
  segment: {
    flexDirection: 'row',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segLabel: { fontSize: 14, fontWeight: '700' },
  cardTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8 },
  big: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  muted: { fontSize: 13, marginTop: 6, fontWeight: '800' },
  statLine: { height: 1, marginVertical: 14 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
  },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: '600' },
});
