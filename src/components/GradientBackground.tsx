import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../hooks/useTheme';

/** Minimal backdrop — solid base + very subtle tint (professional, not decorative). */
export function GradientBackground({ children }: { children: React.ReactNode }) {
  const { colors, mode } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      {mode === 'dark' ? (
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.06)', 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.45 }}
          style={styles.wash}
          pointerEvents="none"
        />
      ) : (
        <LinearGradient
          colors={['rgba(37, 99, 235, 0.04)', 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.5 }}
          style={styles.wash}
          pointerEvents="none"
        />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  wash: {
    ...StyleSheet.absoluteFillObject,
  },
});
