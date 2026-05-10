import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, spacing } from '../../theme';
import { getFeed } from '../../api/feed';
import { FeedItem } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Article'>;

const dot = (c: string) => {
  switch (c) {
    case 'Mevzuat': return colors.cat.mevzuat;
    case 'Yargıtay': return colors.cat.yargitay;
    case 'Duyuru': return colors.cat.duyuru;
    case 'Haber': return colors.cat.haber;
    default: return colors.textMuted;
  }
};

export function ArticleScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const [item, setItem] = useState<FeedItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeed(route.params.id)
      .then(setItem)
      .finally(() => setLoading(false));
  }, [route.params.id]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing(2) }}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn} hitSlop={8}>
          <Ionicons name="close" size={20} color={colors.text} />
        </Pressable>
        {item && (
          <View style={styles.catRow}>
            <View style={[styles.dot, { backgroundColor: dot(item.category) }]} />
            <Text style={styles.catTxt}>{item.category}</Text>
          </View>
        )}
      </View>
      <View style={styles.divider} />
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(8) }} />
      ) : !item ? (
        <Text style={styles.empty}>İçerik bulunamadı.</Text>
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing(5) }}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.date}>{item.date}</Text>
          <View style={styles.thinDivider} />
          <Text style={styles.body}>{item.body}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingBottom: spacing(3), gap: spacing(3) },
  closeBtn: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  dot: { width: 8, height: 8, borderRadius: 4 },
  catTxt: { ...font.smallBold, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  date: { ...font.small, color: colors.textMuted, marginTop: spacing(2) },
  thinDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing(4) },
  body: { ...font.body, color: colors.textMuted, lineHeight: 22 },
  empty: { textAlign: 'center', color: colors.textFaint, padding: spacing(8) },
});
