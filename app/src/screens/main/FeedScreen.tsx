import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { colors, font, spacing } from '../../theme';
import { listFeed } from '../../api/feed';
import { FeedCategory, FeedItem } from '../../types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Feed'>,
  NativeStackScreenProps<RootStackParamList>
>;

const FILTERS: ('Tümü' | FeedCategory)[] = ['Tümü', 'Mevzuat', 'Yargıtay', 'Duyuru', 'Haber'];

const dot = (c: FeedCategory) => {
  switch (c) {
    case 'Mevzuat': return colors.cat.mevzuat;
    case 'Yargıtay': return colors.cat.yargitay;
    case 'Duyuru': return colors.cat.duyuru;
    case 'Haber': return colors.cat.haber;
  }
};

export function FeedScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState<typeof FILTERS[number]>('Tümü');
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await listFeed(active)); } catch {}
  }, [active]);

  useEffect(() => { setLoading(true); load().finally(() => setLoading(false)); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: insets.top + spacing(2), paddingHorizontal: spacing(4) }}>
        <Text style={font.h1}>Hukuk Feed</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing(3) }}>
          {FILTERS.map(f => (
            <Chip key={f} label={f} active={active === f} onPress={() => setActive(f)} />
          ))}
        </ScrollView>
      </View>
      <ScrollView
        contentContainerStyle={{ padding: spacing(4), paddingBottom: spacing(8) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(6) }} />}
        {!loading && items.length === 0 && (
          <Text style={styles.empty}>Henüz içerik yok.</Text>
        )}
        {items.map(it => (
          <Card key={it.id} style={{ marginBottom: spacing(3) }}>
            <View style={styles.cardHeader}>
              <View style={styles.dotRow}>
                <View style={[styles.dot, { backgroundColor: dot(it.category) }]} />
                <Text style={styles.catTxt}>{it.category}</Text>
              </View>
              <Text style={styles.dateTxt}>{it.date}</Text>
            </View>
            <Text style={styles.title}>{it.title}</Text>
            <Text style={styles.snippet} numberOfLines={3}>{it.snippet}</Text>
            <Pressable onPress={() => navigation.navigate('Article', { id: it.id })}>
              <Text style={styles.readMore}>Devamını oku  →</Text>
            </Pressable>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing(2) },
  dotRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  dot: { width: 8, height: 8, borderRadius: 4 },
  catTxt: { ...font.smallBold, color: colors.text },
  dateTxt: { ...font.small, color: colors.textFaint },
  title: { ...font.h3, color: colors.text, marginBottom: spacing(2) },
  snippet: { ...font.body, color: colors.textMuted, lineHeight: 22, marginBottom: spacing(2) },
  readMore: { ...font.bodyBold, color: colors.link },
  empty: { textAlign: 'center', color: colors.textFaint, ...font.body, marginTop: spacing(8) },
});
