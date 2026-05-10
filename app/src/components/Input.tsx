import React, { useState } from 'react';
import { View, TextInput, TextInputProps, StyleSheet, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, font, spacing } from '../theme';

type Props = TextInputProps & {
  label?: string;
  required?: boolean;
  helper?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  password?: boolean;
};

export function Input({ label, required, helper, icon, password, style, ...rest }: Props) {
  const [hidden, setHidden] = useState<boolean>(!!password);
  return (
    <View style={{ marginBottom: spacing(4) }}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text> *</Text>}
          {helper && <Text style={styles.helper}>  {helper}</Text>}
        </Text>
      )}
      <View style={styles.field}>
        {icon && <Ionicons name={icon} size={18} color={colors.textFaint} style={{ marginRight: spacing(2) }} />}
        <TextInput
          placeholderTextColor={colors.textFaint}
          style={[styles.input, style]}
          secureTextEntry={hidden}
          {...rest}
        />
        {password && (
          <Pressable onPress={() => setHidden(h => !h)} hitSlop={8}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={18} color={colors.textFaint} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...font.label,
    color: colors.textMuted,
    marginBottom: spacing(2),
  },
  helper: {
    ...font.small,
    color: colors.textFaint,
    fontWeight: '400',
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
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    padding: 0,
  },
});
