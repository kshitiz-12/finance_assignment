import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';

type Props = {
  title?: string;
  subtitle?: string;
};

export function EmptyState({
  title = 'No transactions yet',
  subtitle = 'Use the + button to add your first income or expense.',
}: Props) {
  const { colors } = useTheme();
  return (
    <GlassCard style={styles.wrap} intensity={28} padding={20}>
      <LottieView
        source={require('../../assets/lottie/empty.json')}
        autoPlay
        loop
        style={styles.lottie}
      />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.sub, { color: colors.textMuted }]}>{subtitle}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: 20,
    marginHorizontal: 0,
  },
  lottie: { width: 180, height: 120 },
  title: { fontSize: 17, fontWeight: '600', marginTop: 4, letterSpacing: -0.2 },
  sub: { fontSize: 14, textAlign: 'center', marginTop: 8, paddingHorizontal: 8, lineHeight: 20, fontWeight: '400' },
});
