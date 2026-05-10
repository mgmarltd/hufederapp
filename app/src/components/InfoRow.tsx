import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, spacing } from '../theme';

type Props = {
  label: string;
  value: string;
  icon?: keyof typeof Ionicons.glyphMap;
  valueColor?: string;
  divider?: boolean;
};

export function InfoRow({ label, value, icon, valueColor, divider = true }: Props) {
  return (
    <View style={[styles.row, !divider && { borderBottomWidth: 0 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        {icon && (
          <Ionicons
            name={icon}
            size={16}
            color={colors.textFaint}
            style={{ marginRight: spacing(2) }}
          />
        )}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={[styles.value, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing(3.5),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { ...font.body, color: colors.textMuted },
  value: { ...font.bodyBold, color: colors.text, textAlign: 'right' },
});
