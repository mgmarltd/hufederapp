import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, spacing } from '../../theme';
import { fetchBars, Bar } from '../../api/reference';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'BarPicker'>;

export function BarPicker({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [all, setAll] = useState<Bar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBars(route.params.province)
      .then(setAll)
      .catch(() => setError('Barolar yüklenemedi.'))
      .finally(() => setLoading(false));
  }, [route.params.province]);

  const data = useMemo(
    () => all.filter(b => b.name.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR'))),
    [all, q]
  );

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + spacing(2) }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn} hitSlop={8}>
          <Ionicons name="close" size={20} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Baro Seçin</Text>
        <View style={styles.closeBtn} />
      </View>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Ara..."
          placeholderTextColor={colors.textFaint}
          style={styles.search}
        />
      </View>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(6) }} />
      ) : error ? (
        <Text style={styles.errorTxt}>{error}</Text>
      ) : data.length === 0 ? (
        <Text style={styles.empty}>Bu il için kayıtlı baro bulunamadı.</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={i => String(i.id)}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                route.params.onSelect(item.name);
                navigation.goBack();
              }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={styles.rowTxt}>{item.name}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(4),
    paddingBottom: spacing(3),
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { flex: 1, textAlign: 'center', ...font.h3, color: colors.text },
  searchWrap: {
    marginHorizontal: spacing(4),
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2.5),
    flexDirection: 'row', alignItems: 'center', gap: spacing(2),
    borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing(2),
  },
  search: { flex: 1, color: colors.text, fontSize: 15, padding: 0 },
  row: {
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(4),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bg,
  },
  rowTxt: { ...font.body, color: colors.text },
  errorTxt: { textAlign: 'center', color: colors.danger, padding: spacing(6) },
  empty: { textAlign: 'center', color: colors.textFaint, padding: spacing(6) },
});
