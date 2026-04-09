import React, { useCallback } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  SharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Transaction } from '../types';
import { useTheme } from '../hooks/useTheme';
import { formatShortDate } from '../utils/format';
import { useCurrency } from '../context/CurrencyContext';
import { GlassCard } from './GlassCard';
import { RADIUS } from '../constants/theme';

type Props = {
  item: Transaction;
  onDelete: () => void;
  onEdit: () => void;
};

export function TransactionRow({ item, onDelete, onEdit }: Props) {
  const { colors } = useTheme();
  const { formatMoney } = useCurrency();
  const isExp = item.type === 'expense';

  const renderRight = useCallback(
    (progress: SharedValue<number>, _t: SharedValue<number>, methods: SwipeableMethods) => (
      <RightDelete progress={progress} onPress={() => { methods.close(); onDelete(); }} />
    ),
    [onDelete]
  );

  const renderLeft = useCallback(
    (progress: SharedValue<number>, _t: SharedValue<number>, methods: SwipeableMethods) => (
      <LeftEdit progress={progress} onPress={() => { methods.close(); onEdit(); }} />
    ),
    [onEdit]
  );

  return (
    <ReanimatedSwipeable friction={2} renderRightActions={renderRight} renderLeftActions={renderLeft}>
      <GlassCard style={styles.card} intensity={22} padding={14}>
        <View style={styles.row}>
          <View style={[styles.icon, { backgroundColor: `${item.categoryColor}18` }]}>
            <Ionicons
              name={(item.categoryIcon as keyof typeof Ionicons.glyphMap) || 'ellipse'}
              size={20}
              color={item.categoryColor}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {item.note || item.categoryName}
            </Text>
            <Text style={[styles.date, { color: colors.textSubtle }]}>{formatShortDate(item.date)}</Text>
          </View>
          <Text
            style={[
              styles.amt,
              { color: isExp ? colors.danger : colors.success },
            ]}
            numberOfLines={1}
          >
            {isExp ? '−' : '+'}
            {formatMoney(item.amount)}
          </Text>
        </View>
      </GlassCard>
    </ReanimatedSwipeable>
  );
}

function RightDelete({ progress, onPress }: { progress: SharedValue<number>; onPress: () => void }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0.5, 1], Extrapolation.CLAMP),
  }));
  return (
    <View style={styles.rightWrap}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Delete transaction">
        <Animated.View style={[styles.actionBtn, { backgroundColor: colors.danger }, style]}>
          <Ionicons name="trash-outline" size={20} color="#fff" />
        </Animated.View>
      </Pressable>
    </View>
  );
}

function LeftEdit({ progress, onPress }: { progress: SharedValue<number>; onPress: () => void }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0.5, 1], Extrapolation.CLAMP),
  }));
  return (
    <View style={styles.leftWrap}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Edit transaction">
        <Animated.View style={[styles.actionBtn, { backgroundColor: colors.accent }, style]}>
          <Ionicons name="create-outline" size={20} color="#FFFFFF" />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: { fontSize: 15, fontWeight: '600', letterSpacing: -0.1 },
  date: { fontSize: 12, marginTop: 3, fontWeight: '500' },
  amt: { fontSize: 15, fontWeight: '600', letterSpacing: -0.2, marginLeft: 8 },
  rightWrap: {
    width: 80,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  leftWrap: {
    width: 80,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 4,
  },
  actionBtn: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
