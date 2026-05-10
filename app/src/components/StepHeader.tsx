import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, spacing, radius } from '../theme';

type Props = {
  step: number;
  total: number;
  title: string;
  subtitle: string;
  onBack?: () => void;
};

export function StepHeader({ step, total, title, subtitle, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const progress = step / total;
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + spacing(2) }]}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable onPress={onBack} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle} · Adım {step}/{total}</Text>
        </View>
        <View style={styles.backBtn} />
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing(4),
    paddingBottom: spacing(3),
    backgroundColor: colors.bg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing(3),
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...font.h3, color: colors.text },
  subtitle: {
    ...font.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  barBg: {
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
});
