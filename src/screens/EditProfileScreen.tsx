import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { FloatingLabelInput } from '../components/FloatingLabelInput';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { loadProfile, saveProfile } from '../utils/storage';
import { UserProfile } from '../types';

export function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hue, setHue] = useState('265');

  useEffect(() => {
    loadProfile().then((p) => {
      setName(p.name);
      setEmail(p.email);
      setHue(String(p.avatarHue));
    });
  }, []);

  const save = async () => {
    const h = Math.min(360, Math.max(0, parseInt(hue, 10) || 265));
    const p: UserProfile = { name: name.trim() || 'Alex yu', email: email.trim() || 'user@app.dev', avatarHue: h };
    await saveProfile(p);
    navigation.goBack();
  };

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
});
