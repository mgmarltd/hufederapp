import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { colors, font, radius, spacing } from '../../theme';
import { listMembers, fetchFacets } from '../../api/members';
import { Member } from '../../types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Members'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MembersScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [city, setCity] = useState<string | null>(null);
  const [items, setItems] = useState<Member[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchFacets().then(f => setCities(f.cities)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    try {
      setItems(await listMembers({ q: q || undefined, city: city || undefined }));
    } catch {}
  }, [q, city]);

  useEffect(() => {
    setLoading(true);
    const id = setTimeout(() => { load().finally(() => setLoading(false)); }, 200);
    return () => clearTimeout(id);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: insets.top + spacing(2), paddingHorizontal: spacing(4) }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Text style={font.h1}>Üye Dizini</Text>
          <Text style={{ ...font.small, color: colors.textMuted }}>{items.length} üye</Text>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={16} color={colors.textFaint} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="İsim, baro veya şehir ara..."
            placeholderTextColor={colors.textFaint}
            style={styles.search}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing(2) }}>
          <Chip label="Branş" icon="briefcase-outline" />
          <Chip label="Tümü" active={!city} onPress={() => setCity(null)} />
          {cities.slice(0, 6).map(c => (
            <Chip key={c} label={c} active={city === c} onPress={() => setCity(city === c ? null : c)} />
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing(4), paddingBottom: spacing(8) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(6) }} />}
        {!loading && items.length === 0 && <Text style={styles.empty}>Üye bulunamadı.</Text>}
        {items.map(m => (
          <Pressable
            key={m.id}
            onPress={() => navigation.navigate('MemberProfile', { id: m.id })}
            style={({ pressed }) => [pressed && { opacity: 0.85 }]}
          >
            <Card style={styles.memberCard}>
              <Avatar initials={m.initials} size={48} />
              <View style={{ flex: 1, marginLeft: spacing(3) }}>
                <Text style={styles.name}>{m.name}</Text>
                <Text style={styles.bar}>{m.bar}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                  <Ionicons name="location-outline" size={12} color={colors.textFaint} />
                  <Text style={styles.city}>  {m.city}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: { marginTop: spacing(3), backgroundColor: colors.surfaceMuted, borderRadius: radius.md, paddingHorizontal: spacing(3), paddingVertical: spacing(3), flexDirection: 'row', alignItems: 'center', gap: spacing(2), borderWidth: 1, borderColor: colors.border },
  search: { flex: 1, color: colors.text, fontSize: 15, padding: 0 },
  memberCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing(3.5), paddingHorizontal: spacing(4) },
  name: { ...font.h3, color: colors.text, fontSize: 16 },
  bar: { ...font.body, color: colors.textMuted, marginTop: 2 },
  city: { ...font.small, color: colors.textFaint },
  empty: { textAlign: 'center', color: colors.textFaint, ...font.body, marginTop: spacing(8) },
});
