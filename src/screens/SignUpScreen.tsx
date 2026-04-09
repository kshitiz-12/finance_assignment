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
import { saveProfile } from '../utils/storage';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
import { isValidEmail, validatePassword } from '../utils/authValidation';

const LINK = '#60A5FA';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;

export function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const { signUp } = useAuth();
  const { clearAllTransactions } = useTransactions();
  const { clearAllCustomCategories } = useCategories();
  const keyboardInset = useKeyboardInset();

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = useCallback(() => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Name is required';
    const e = email.trim();
    if (!e) next.email = 'Email is required';
    else if (!isValidEmail(e)) next.email = 'Enter a valid email address';
    if (!validatePassword(password)) next.password = 'Use at least 6 characters';
    if (password !== confirm) next.confirm = 'Passwords do not match';
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [name, email, password, confirm]);

  const onSubmit = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await signUp(name.trim(), email.trim(), password);
      await clearAllTransactions();
      await clearAllCustomCategories();
      await saveProfile({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        avatarHue: 265,
        photoUri: null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const bottomPad =
    Math.max(insets.bottom, 16) + 24 + (Platform.OS === 'ios' ? 0 : keyboardInset * 0.85);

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
                paddingTop: insets.top + 16,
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
              <Text style={[styles.title, { color: colors.text }]}>Create your account</Text>
              <Text style={[styles.sub, { color: colors.textMuted }]}>
                A few details and you&apos;re ready to track spending.
              </Text>
            </View>

            <AuthCard style={{ marginTop: 22 }}>
              <AuthTextField
                label="Full name"
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                }}
                error={errors.name}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => emailRef.current?.focus()}
              />
              <AuthTextField
                ref={emailRef}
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
                autoComplete="password-new"
                textContentType="newPassword"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => confirmRef.current?.focus()}
              />
              <AuthTextField
                ref={confirmRef}
                label="Confirm password"
                value={confirm}
                onChangeText={(t) => {
                  setConfirm(t);
                  if (errors.confirm) setErrors((x) => ({ ...x, confirm: undefined }));
                }}
                error={errors.confirm}
                secureTextEntry
                autoComplete="password-new"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={onSubmit}
              />
              <GradientButton
                label="Create account"
                onPress={onSubmit}
                loading={submitting}
                style={{ marginTop: 8 }}
              />
            </AuthCard>

            <View style={styles.footer}>
              <Text style={[styles.footerTxt, { color: colors.textMuted }]}>Already registered?</Text>
              <AnimatedPressable onPress={() => navigation.navigate('SignIn')} hitSlop={12}>
                <Text style={[styles.link, { color: LINK }]}>Sign in</Text>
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
    marginTop: 18,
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
    marginTop: 24,
    flexWrap: 'wrap',
    gap: 6,
  },
  footerTxt: { fontSize: 15 },
  link: { fontSize: 15, fontWeight: '700' },
});
