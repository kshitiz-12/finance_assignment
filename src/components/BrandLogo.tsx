import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';

const LOGO = require('../../assets/logo-ft.png');

type Props = {
  logoSize?: number;
  showWordmark?: boolean;
  wordmarkFontSize?: number;
  style?: ViewStyle;
  /** Row: icon left of text (headers). Column: icon above text (auth heroes). */
  layout?: 'row' | 'column';
};

export function BrandLogo({
  logoSize = 44,
  showWordmark = true,
  wordmarkFontSize = 18,
  style,
  layout = 'row',
}: Props) {
  const { colors } = useTheme();
  const r = Math.max(10, logoSize * 0.26);

  const img = (
    <Image
      source={LOGO}
      style={[
        styles.img,
        layout === 'column' && styles.imgStacked,
        { width: logoSize, height: logoSize, borderRadius: r },
      ]}
      resizeMode="contain"
      accessibilityLabel="Finance Tracker logo"
      accessibilityIgnoresInvertColors
    />
  );

  const wordmark = showWordmark ? (
    <Text
      style={[
        styles.wordmark,
        layout === 'column' && styles.wordmarkStacked,
        { color: colors.text, fontSize: wordmarkFontSize },
      ]}
      numberOfLines={layout === 'row' ? 1 : 2}
    >
      Finance Tracker
    </Text>
  ) : null;

  if (layout === 'column') {
    return (
      <View style={[styles.col, style]}>
        {img}
        {wordmark}
      </View>
    );
  }

  return (
    <View style={[styles.row, style]}>
      {img}
      {wordmark}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  col: {
    alignItems: 'center',
    maxWidth: '100%',
  },
  img: {
    marginRight: 10,
  },
  imgStacked: {
    marginRight: 0,
    marginBottom: 12,
  },
  wordmark: {
    fontWeight: '700',
    letterSpacing: -0.35,
    flexShrink: 1,
  },
  wordmarkStacked: {
    textAlign: 'center',
  },
});
