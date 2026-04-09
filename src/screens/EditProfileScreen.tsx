import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { FloatingLabelInput } from '../components/FloatingLabelInput';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { useCurrency } from '../context/CurrencyContext';
import { loadProfile, saveProfile } from '../utils/storage';
import { CURRENCY_OPTIONS } from '../constants/currencies';
import { UserProfile } from '../types';

function initialsFromName(name: string): string {
  const t = name.trim();
  if (!t) return '?';
  return t
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hue, setHue] = useState('265');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    loadProfile().then((p) => {
      setName(p.name);
      setEmail(p.email);
      setHue(String(p.avatarHue));
      setPhotoUri(p.photoUri ?? null);
    });
  }, []);

  const pickPhoto = useCallback(async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to set a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  }, []);

  const save = async () => {
    const h = Math.min(360, Math.max(0, parseInt(hue, 10) || 265));
    const prev = await loadProfile();
    const p: UserProfile = {
      ...prev,
      name: name.trim(),
      email: email.trim(),
      avatarHue: h,
      photoUri: photoUri ?? null,
    };
    await saveProfile(p);
    navigation.goBack();
  };

  const hueNum = Math.min(360, Math.max(0, parseInt(hue, 10) || 265));

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 40 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeInDown.springify()} style={styles.headerRow}>
            <AnimatedPressable onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={26} color={colors.text} />
            </AnimatedPressable>
            <Text style={[styles.title, { color: colors.text }]}>Edit Profile</Text>
            <View style={{ width: 40 }} />
          </Animated.View>

          <GlassCard style={{ marginTop: 16 }} intensity={36} padding={20}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Photo</Text>
            <View style={styles.avatarRow}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarImg} />
              ) : (
                <LinearGradient
                  colors={[`hsl(${hueNum},85%,55%)`, `hsl(${(hueNum + 40) % 360},85%,45%)`]}
                  style={styles.avatarImg}
                >
                  <Text style={styles.avatarTxt}>{initialsFromName(name)}</Text>
                </LinearGradient>
              )}
              <View style={styles.photoActions}>
                <AnimatedPressable onPress={pickPhoto} style={[styles.photoBtn, { borderColor: colors.cardBorder }]}>
                  <Ionicons name="image-outline" size={18} color={colors.textMuted} />
                  <Text style={[styles.photoBtnTxt, { color: colors.text }]}>Choose photo</Text>
                </AnimatedPressable>
                {photoUri ? (
                  <AnimatedPressable
                    onPress={() => setPhotoUri(null)}
                    style={[styles.photoBtn, { borderColor: colors.cardBorder }]}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    <Text style={[styles.photoBtnTxt, { color: colors.danger }]}>Remove</Text>
                  </AnimatedPressable>
                ) : null}
              </View>
            </View>

            <FloatingLabelInput label="Full Name" value={name} onChangeText={setName} />
            <FloatingLabelInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <FloatingLabelInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
            <FloatingLabelInput label="Avatar hue (0–360)" value={hue} onChangeText={setHue} keyboardType="number-pad" />
          </GlassCard>

          <GlassCard style={{ marginTop: 14 }} intensity={32} padding={16}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted, marginBottom: 10 }]}>Currency</Text>
            <View style={styles.currencyGrid}>
              {CURRENCY_OPTIONS.map((opt) => {
                const on = currency === opt.code;
                return (
                  <AnimatedPressable
                    key={opt.code}
                    onPress={() => setCurrency(opt.code)}
                    style={[
                      styles.currencyChip,
                      {
                        borderColor: on ? '#00C9FF' : colors.cardBorder,
                        backgroundColor: on ? 'rgba(0,201,255,0.12)' : colors.card,
                      },
                    ]}
                  >
                    <Text style={[styles.currencyCode, { color: on ? '#00C9FF' : colors.text }]}>{opt.code}</Text>
                    <Text style={[styles.currencySym, { color: colors.textMuted }]}>{opt.symbol}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          </GlassCard>

          <Animated.View entering={FadeInDown.delay(100).springify()} style={{ marginTop: 24 }}>
            <GradientButton label="Save" onPress={save} />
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
  },
  title: { fontSize: 22, fontWeight: '700' },
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatarImg: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarTxt: { color: '#fff', fontSize: 24, fontWeight: '800' },
  photoActions: { flex: 1, marginLeft: 14, gap: 8 },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  photoBtnTxt: { fontSize: 14, fontWeight: '600' },
  currencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  currencyChip: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: '30%',
    flexGrow: 1,
    maxWidth: '48%',
  },
  currencyCode: { fontSize: 14, fontWeight: '800' },
  currencySym: { fontSize: 12, marginTop: 2, fontWeight: '600' },
});
