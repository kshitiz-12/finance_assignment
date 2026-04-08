import React from "react";
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { useTheme } from "../hooks/useTheme";
import { RADIUS } from "../constants/theme";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  /** Inner padding; default 18 */
  padding?: number;
};

export function GlassCard({
  children,
  style,
  intensity = 36,
  padding = 18,
}: Props) {
  const { colors, mode } = useTheme();
  const surface =
    mode === "dark" ? "rgba(30, 41, 59, 0.72)" : "rgba(255, 255, 255, 1)";

  return (
    <View
      style={[
        styles.wrap,
        {
          borderColor: colors.cardBorder,
          backgroundColor: surface,
          ...Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: mode === "dark" ? 0.35 : 0.08,
              shadowRadius: 20,
            },
            android: { elevation: 4 },
            default: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
            },
          }),
        },
        style,
      ]}
    >
      <BlurView
        intensity={mode === "dark" ? intensity : Math.round(intensity * 0.55)}
        tint={mode === "dark" ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.inner, { padding }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  inner: {},
});
