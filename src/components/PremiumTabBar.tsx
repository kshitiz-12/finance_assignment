import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { GRADIENT_PRIMARY } from '../constants/theme';

const APress = Animated.createAnimatedComponent(Pressable);

type TabConfig = {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
};

const TABS: Record<string, TabConfig> = {
  Home: { name: 'Home', label: 'Home', icon: 'home-outline', iconFocused: 'home' },
  Balances: { name: 'Balances', label: 'Balances', icon: 'wallet-outline', iconFocused: 'wallet' },
};

export function PremiumTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const fabScale = useSharedValue(1);
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'web' ? 12 : 10);

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  const barBg = colors.navSurface;

  const content = (
    <View
      style={[
        styles.inner,
        {
          borderColor: colors.navBorder,
          backgroundColor: Platform.OS === 'web' ? barBg : 'transparent',
        },
      ]}
    >
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const label =
            descriptors[route.key].options.tabBarLabel !== undefined
              ? String(descriptors[route.key].options.tabBarLabel)
              : TABS[route.name]?.label ?? route.name;

          if (route.name === 'Add') {
            return (
              <View key={route.key} style={styles.fabColumn}>
                <APress
                  accessibilityRole="button"
                  accessibilityLabel="Add transaction"
                  onPress={() => {
                    if (Platform.OS !== 'web') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }
                    fabScale.value = withSpring(0.94, { damping: 15, stiffness: 400 }, () => {
                      fabScale.value = withSpring(1, { damping: 12, stiffness: 320 });
                    });
                    navigation.getParent()?.navigate('AddModal');
                  }}
                  style={styles.fabHit}
                >
                  <Animated.View style={fabStyle}>
                    <LinearGradient
                      colors={[...GRADIENT_PRIMARY]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.fab}
                    >
                      <Ionicons name="add" size={30} color="#FFFFFF" />
                    </LinearGradient>
                  </Animated.View>
                </APress>
                <Text style={[styles.fabCaption, { color: colors.tabLabelInactive }]}>{label}</Text>
              </View>
            );
          }

          const cfg = TABS[route.name];
          const iconName = cfg
            ? isFocused
              ? cfg.iconFocused
              : cfg.icon
            : 'ellipse-outline';

          const onPress = () => {
            if (Platform.OS !== 'web') {
              Haptics.selectionAsync();
            }
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const inactiveColor = colors.tabIconInactive;
          const labelColor = isFocused
            ? mode === 'dark'
              ? colors.tabLabelActive
              : colors.tabLabelActive
            : colors.tabLabelInactive;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.tab}
            >
              <View
                style={[
                  styles.tabInner,
                  isFocused && {
                    backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
                  },
                ]}
              >
                <Ionicons
                  name={iconName}
                  size={22}
                  color={isFocused ? colors.tabIconActive : inactiveColor}
                />
              </View>
              <Text style={[styles.tabLabel, { color: labelColor }]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={[styles.wrap, { paddingBottom: bottomPad }]}>
      {Platform.OS === 'web' ? (
        <View
          style={[
            styles.shell,
            {
              backgroundColor: barBg,
              borderColor: colors.navBorder,
            },
          ]}
        >
          {content}
        </View>
      ) : (
        <BlurView
          intensity={mode === 'dark' ? 48 : 60}
          tint={mode === 'dark' ? 'dark' : 'light'}
          style={[
            styles.shell,
            {
              borderColor: colors.navBorder,
              backgroundColor: mode === 'dark' ? 'rgba(15,19,32,0.88)' : 'rgba(255,255,255,0.92)',
            },
          ]}
        >
          {content}
        </BlurView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 0,
  },
  shell: {
    marginHorizontal: 14,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.18,
        shadowRadius: 16,
      },
      android: { elevation: 12 },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.14,
        shadowRadius: 12,
      },
    }),
  },
  inner: {
    paddingTop: 10,
    paddingBottom: 4,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
    paddingVertical: 4,
  },
  tabInner: {
    width: 44,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  fabColumn: {
    width: 76,
    alignItems: 'center',
    paddingBottom: 2,
  },
  fabHit: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  fabCaption: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
    letterSpacing: 0.2,
  },
});
