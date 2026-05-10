import React from 'react';
import { Text, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, font, spacing } from '../theme';

export function SectionLabel({ children, style }: { children: string; style?: ViewStyle }) {
  return (
    <View style={[styles.wrap, style]}>
      <Text style={styles.txt}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: spacing(4),
    paddingBottom: spacing(2),
  },
  txt: {
    ...font.tiny,
    color: colors.textFaint,
    letterSpacing: 1,
  },
});
