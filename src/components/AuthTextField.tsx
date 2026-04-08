import React, { forwardRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { RADIUS } from '../constants/theme';

export type AuthTextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  containerStyle?: ViewStyle;
};

/** Label above field — stable layout for sign-in / sign-up. */
export const AuthTextField = forwardRef<TextInput, AuthTextFieldProps>(function AuthTextField(
  { label, error, containerStyle, style, onFocus, onBlur, ...rest },
  ref
) {
  const { colors, mode } = useTheme();
  const [focused, setFocused] = useState(false);

  let borderColor = colors.cardBorder;
  if (error) borderColor = 'rgba(248, 113, 113, 0.85)';
  else if (focused) {
    borderColor = mode === 'dark' ? 'rgba(59, 130, 246, 0.65)' : 'rgba(37, 99, 235, 0.5)';
  }

  return (
    <View style={[styles.wrap, containerStyle]}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <View
        style={[
          styles.field,
          {
            borderColor,
            backgroundColor: mode === 'dark' ? '#1E293B' : '#FFFFFF',
          },
        ]}
      >
        <TextInput
          ref={ref}
          {...rest}
          placeholderTextColor={colors.textSubtle}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, { color: colors.text }, style]}
        />
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.15,
    marginBottom: 8,
  },
  field: {
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    minHeight: 52,
    justifyContent: 'center',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 12,
    fontSize: 16,
    fontWeight: '500',
  },
  error: {
    fontSize: 12,
    fontWeight: '500',
    color: '#F87171',
    marginTop: 6,
    marginLeft: 2,
  },
});
