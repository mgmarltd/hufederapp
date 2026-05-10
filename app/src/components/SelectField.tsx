import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, font, spacing } from '../theme';

type Props = {
  label: string;
  required?: boolean;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  onPress: () => void;
};

export function SelectField({ label, required, value, placeholder, disabled, onPress }: Props) {
  return (
    <View style={{ marginBottom: spacing(4) }}>
      <Text style={styles.label}>
        {label}
        {required && <Text> *</Text>}
      </Text>
      <Pressable
        onPress={disabled ? undefined : onPress}
        style={({ pressed }) => [
          styles.field,
          disabled && { opacity: 0.5 },
          pressed && !disabled && { opacity: 0.7 },
        ]}
      >
        <Text style={[styles.value, !value && { color: colors.textFaint }]}>
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.textFaint} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...font.label,
    color: colors.textMuted,
    marginBottom: spacing(2),
  },
  field: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing(3.5),
    paddingVertical: spacing(3.5),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 48,
  },
  value: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
});
