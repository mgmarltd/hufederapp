import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { Card } from '../../components/Card';
import { colors, font, radius, spacing, shadow } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { listFeed, listEvents } from '../../api/feed';
import { FeedItem, EventItem } from '../../types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../navigation/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

const QUICK = [
  { key: 'mevzuat', icon: 'library-outline', label: 'Mevzuat', tint: '#F1E9FF', iconColor: '#9B6DFF' },
  { key: 'etkinlikler', icon: 'calendar-outline', label: 'Etkinlikler', tint: '#E5EFFE', iconColor: '#1F6FEB' },
  { key: 'uyeler', icon: 'people-outline', label: 'Üyeler', tint: '#E4F6EC', iconColor: '#1FA463' },
  { key: 'aidat', icon: 'wallet-outline', label: 'Aidat', tint: '#FFF1DD', iconColor: '#F4A93C' },
] as const;

const catColor = (c: FeedItem['category']) => {
  switch (c) {
    case 'Mevzuat': return colors.cat.mevzuat;
    case 'Yargıtay': return colors.cat.yargitay;
    case 'Duyuru': return colors.cat.duyuru;
    case 'Haber': return colors.cat.haber;
  }
};
const catIcon = (c: FeedItem['category']): keyof typeof Ionicons.glyphMap => {
  switch (c) {
    case 'Mevzuat': return 'document-text-outline';
    case 'Yargıtay': return 'hammer-outline';
    case 'Duyuru': return 'megaphone-outline';
    case 'Haber': return 'newspaper-outline';
  }
};

export function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user, refresh } = useAuth();
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [f, e] = await Promise.all([
        listFeed('Tümü', 4),
        listEvents({ upcoming: true, limit: 3 }),
      ]);
      setFeed(f);
      setEvents(e);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        await load();
        if (active) setLoading(false);
      })();
      return () => { active = false; };
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([load(), refresh().catch(() => {})]);
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: spacing(4), paddingTop: insets.top + spacing(2), paddingBottom: spacing(8) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={font.h2}>Merhaba, {user?.fullName?.split(' ')[0] ?? 'Üye'}</Text>
            <Text style={{ ...font.small, color: colors.textMuted, marginTop: 2 }}>
              Hukukçu Fenerbahçeliler Derneği
            </Text>
          </View>
          <View style={styles.bell}>
            <Ionicons name="notifications-outline" size={18} color={colors.text} />
          </View>
          <Avatar initials={user?.initials ?? '??'} size={42} />
        </View>

        {!user?.duesPaid && (
          <View style={styles.alert}>
            <Ionicons name="warning-outline" size={16} color={colors.danger} />
            <Text style={styles.alertTxt}>Aidatınız ödenmemiş</Text>
          </View>
        )}

        <View style={styles.quickGrid}>
          {QUICK.map(q => (
            <Pressable
              key={q.key}
              onPress={() => {
                if (q.key === 'uyeler') navigation.navigate('Members');
                else if (q.key === 'aidat') navigation.navigate('Dues');
                else if (q.key === 'mevzuat') navigation.navigate('Feed');
              }}
              style={({ pressed }) => [styles.quickTile, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: q.tint }]}>
                <Ionicons name={q.icon as any} size={20} color={q.iconColor} />
              </View>
              <Text style={styles.quickLabel}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <Text style={font.h3}>Son İçerikler</Text>
          <Pressable onPress={() => navigation.navigate('Feed')}>
            <Text style={styles.linkTxt}>Tümü</Text>
          </Pressable>
        </View>

        <Card style={{ padding: 0 }}>
          {loading && <ActivityIndicator color={colors.primary} style={{ padding: spacing(5) }} />}
          {!loading && feed.length === 0 && (
            <Text style={styles.emptyTxt}>Henüz içerik yok.</Text>
          )}
          {feed.map((it, idx) => (
            <Pressable
              key={it.id}
              onPress={() => navigation.navigate('Article', { id: it.id })}
              style={({ pressed }) => [
                styles.feedRow,
                idx === feed.length - 1 && { borderBottomWidth: 0 },
                pressed && { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <View style={[styles.feedIcon, { backgroundColor: catColor(it.category) + '22' }]}>
                <Ionicons name={catIcon(it.category)} size={16} color={catColor(it.category)} />
              </View>
              <View style={{ flex: 1, marginLeft: spacing(3) }}>
                <Text style={styles.feedTitle} numberOfLines={1}>{it.title}</Text>
                <Text style={styles.feedMeta}>{it.category} · {it.date}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Pressable>
          ))}
        </Card>

        <View style={styles.sectionRow}>
          <Text style={font.h3}>Yaklaşan Etkinlikler</Text>
          <Pressable>
            <Text style={styles.linkTxt}>Tümü</Text>
          </Pressable>
        </View>

        <Card style={{ padding: 0 }}>
          {loading && <ActivityIndicator color={colors.primary} style={{ padding: spacing(5) }} />}
          {!loading && events.length === 0 && (
            <Text style={styles.emptyTxt}>Yaklaşan etkinlik yok.</Text>
          )}
          {events.map((e, idx) => (
            <View
              key={e.id}
              style={[styles.eventRow, idx === events.length - 1 && { borderBottomWidth: 0 }]}
            >
              <View style={styles.dateChip}>
                <Text style={styles.dateNum}>{e.day}</Text>
                <Text style={styles.dateMon}>{e.month}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: spacing(3) }}>
                <Text style={styles.feedTitle} numberOfLines={1}>{e.title}</Text>
                <Text style={styles.feedMeta}>{e.venue} · {e.time}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginBottom: spacing(3) },
  bell: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  alert: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, paddingHorizontal: spacing(3.5), paddingVertical: spacing(3), flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginBottom: spacing(3), borderWidth: 1, borderColor: '#F8C7CD' },
  alertTxt: { ...font.bodyBold, color: colors.danger },
  quickGrid: { flexDirection: 'row', gap: spacing(2.5) },
  quickTile: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: spacing(4), alignItems: 'center', ...shadow.card },
  quickIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: spacing(2) },
  quickLabel: { ...font.smallBold, color: colors.text },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing(5), marginBottom: spacing(2) },
  linkTxt: { color: colors.link, ...font.bodyBold },
  feedRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingVertical: spacing(3.5), borderBottomWidth: 1, borderBottomColor: colors.border },
  feedIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  feedTitle: { ...font.bodyBold, color: colors.text },
  feedMeta: { ...font.small, color: colors.textMuted, marginTop: 2 },
  eventRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingVertical: spacing(3.5), borderBottomWidth: 1, borderBottomColor: colors.border },
  dateChip: { width: 44, height: 44, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  dateNum: { color: colors.surface, fontWeight: '800', fontSize: 16, lineHeight: 18 },
  dateMon: { color: colors.accent, fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  emptyTxt: { textAlign: 'center', color: colors.textFaint, ...font.body, padding: spacing(5) },
});
