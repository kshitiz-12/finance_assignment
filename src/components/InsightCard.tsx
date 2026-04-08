import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';
import { GRADIENT_PRIMARY } from '../constants/theme';

type Props = { message: string };

export function InsightCard({ message }: Props) {
  const { colors } = useTheme();
  return (
    <GlassCard style={styles.card} intensity={36}>
      <View style={styles.row}>
        <LinearGradient
          colors={[...GRADIENT_PRIMARY]}
          style={styles.icon}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="sparkles" size={20} color="#fff" />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>AI insight</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>{message}</Text>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 4, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  title: { fontWeight: '700', fontSize: 15, marginBottom: 4 },
  body: { fontSize: 14, lineHeight: 20 },
});
