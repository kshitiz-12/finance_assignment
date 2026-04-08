import React from 'react';
import { Pressable, StyleSheet, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';
import { ThemeMode } from '../types';
import { FIGMA_BLUE } from '../constants/theme';

export function ThemeToggle() {
  const { mode, colors, setMode } = useTheme();

  const onSelect = (next: ThemeMode) => {
    if (next === mode) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setMode(next);
  };

  const active = FIGMA_BLUE;
  const idle = colors.textSubtle;

  return (
    <View
      style={[
        styles.track,
        {
          borderColor: colors.cardBorder,
          backgroundColor: mode === 'dark' ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255,255,255,0.9)',
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Light theme"
        accessibilityState={{ selected: mode === 'light' }}
        onPress={() => onSelect('light')}
        style={[styles.hit, mode === 'light' && styles.hitActive]}
      >
        <Ionicons name="sunny" size={18} color={mode === 'light' ? active : idle} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dark theme"
        accessibilityState={{ selected: mode === 'dark' }}
        onPress={() => onSelect('dark')}
        style={[styles.hit, mode === 'dark' && styles.hitActive]}
      >
        <Ionicons name="moon" size={17} color={mode === 'dark' ? active : idle} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 2,
  },
  hit: {
    width: 34,
    height: 30,
    marginHorizontal: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hitActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.14)',
  },
});
