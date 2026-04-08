import React, { useCallback, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '../components/GradientBackground';
import { BrandLogo } from '../components/BrandLogo';
import { AuthCard } from '../components/AuthCard';
import { AuthTextField } from '../components/AuthTextField';
import { GradientButton } from '../components/GradientButton';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../hooks/useTheme';
import { useKeyboardInset } from '../hooks/useKeyboardInset';
import { useAuth } from '../context/AuthContext';
import { AuthStackParamList } from '../navigation/types';
import { isValidEmail } from '../utils/authValidation';

const LINK = '#60A5FA';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'SignIn'>;

export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const { signIn } = useAuth();
  const keyboardInset = useKeyboardInset();

  const passwordRef = useRef<TextInput>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = useCallback(() => {
    const next: { email?: string; password?: string } = {};
    const e = email.trim();
    if (!e) next.email = 'Email is required';
    else if (!isValidEmail(e)) next.email = 'Enter a valid email address';
    if (!password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [email, password]);

  const onSubmit = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } finally {
      setSubmitting(false);
    }
  };

  const bottomPad =
    Math.max(insets.bottom, 16) +
    20 +
    (Platform.OS === 'ios' ? 0 : keyboardInset * 0.85);

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
            contentContainerStyle={[
              styles.scroll,
              {
                paddingTop: insets.top + 20,
                paddingBottom: bottomPad,
              },
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <View style={styles.hero}>
              <BrandLogo layout="column" logoSize={72} wordmarkFontSize={20} />
              <Text style={[styles.title, { color: colors.text }]}>Welcome back</Text>
              <Text style={[styles.sub, { color: colors.textMuted }]}>
                Sign in with your email to manage your wallet.
              </Text>
            </View>

            <AuthCard style={{ marginTop: 28 }}>
              <AuthTextField
                label="Email"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
                }}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
              <AuthTextField
                ref={passwordRef}
                label="Password"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
                }}
                error={errors.password}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={onSubmit}
              />
              <GradientButton
                label="Sign in"
                onPress={onSubmit}
                loading={submitting}
                style={{ marginTop: 8 }}
              />
            </AuthCard>

            <View style={styles.footer}>
              <Text style={[styles.footerTxt, { color: colors.textMuted }]}>New to Finance Tracker?</Text>
              <AnimatedPressable onPress={() => navigation.navigate('SignUp')} hitSlop={12}>
                <Text style={[styles.link, { color: LINK }]}>Create an account</Text>
              </AnimatedPressable>
            </View>
          </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  hero: { alignItems: 'center' },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: 20,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  sub: {
    fontSize: 15,
    marginTop: 8,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 320,
    paddingHorizontal: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
    flexWrap: 'wrap',
    gap: 6,
  },
  footerTxt: { fontSize: 15 },
  link: { fontSize: 15, fontWeight: '700' },
});
