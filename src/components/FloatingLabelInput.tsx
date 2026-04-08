import React, { useState } from 'react';
import { LayoutAnimation, Platform, StyleSheet, Text, TextInput, TextInputProps, UIManager, View, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { RADIUS } from '../constants/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Props = TextInputProps & {
  label: string;
  containerStyle?: ViewStyle;
};

export function FloatingLabelInput({ label, containerStyle, value, onFocus, onBlur, ...rest }: Props) {
  const { colors, mode } = useTheme();
  const [focused, setFocused] = useState(false);
  const active = focused || (!!value && String(value).length > 0);

  const borderColor = focused
    ? mode === 'dark'
      ? 'rgba(59, 130, 246, 0.55)'
      : 'rgba(37, 99, 235, 0.45)'
    : colors.cardBorder;

  return (
    <View style={[styles.wrap, containerStyle]}>
      <View
        style={[
          styles.field,
          {
            borderColor,
            backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
          },
        ]}
      >
        <Text style={[styles.label, { color: colors.textMuted }, active && styles.labelFloat]}>{label}</Text>
        <TextInput
          {...rest}
          value={value}
          onFocus={(e) => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={colors.textSubtle}
          style={[styles.input, { color: colors.text }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 14,
  },
  field: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    minHeight: 54,
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    left: 16,
    top: 17,
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  labelFloat: {
    top: 8,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  input: {
    fontSize: 16,
    paddingTop: 16,
    paddingBottom: 0,
    fontWeight: '500',
  },
});
