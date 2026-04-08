import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { RADIUS } from '../constants/theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

/** Solid elevated panel for auth — reads clearer than heavy blur on forms. */
export function AuthCard({ children, style }: Props) {
  const { colors, mode } = useTheme();
  return (
    <View
      style={[
        styles.box,
        {
          borderColor: colors.cardBorder,
          backgroundColor: mode === 'dark' ? 'rgba(30, 41, 59, 0.88)' : '#FFFFFF',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
    }),
  },
});
