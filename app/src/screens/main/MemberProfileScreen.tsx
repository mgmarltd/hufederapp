import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { InfoRow } from '../../components/InfoRow';
import { Card } from '../../components/Card';
import { colors, font, radius, spacing } from '../../theme';
import { getMember } from '../../api/members';
import { Member } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'MemberProfile'>;

export function MemberProfileScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const [m, setM] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMember(route.params.id).then(setM).finally(() => setLoading(false));
  }, [route.params.id]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing(2) }}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn} hitSlop={8}>
          <Ionicons name="close" size={20} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Üye Profili</Text>
        <View style={styles.closeBtn} />
      </View>
      <View style={styles.divider} />
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(8) }} />
      ) : !m ? (
        <Text style={styles.empty}>Üye bulunamadı.</Text>
      ) : (
        <>
          <View style={{ alignItems: 'center', paddingTop: spacing(6) }}>
            <Avatar initials={m.initials} size={88} />
            <Text style={{ ...font.h2, marginTop: spacing(3) }}>{m.name}</Text>
            <Text style={{ ...font.body, color: colors.textMuted, marginTop: 2 }}>{m.bar}</Text>
          </View>
          <Card style={{ marginTop: spacing(5), marginHorizontal: spacing(4), padding: 0, paddingHorizontal: spacing(4) }}>
            <InfoRow label="Baro İli" value={m.city} icon="location-outline" />
            <InfoRow label="Baro Adı" value={m.bar} icon="business-outline" />
            <InfoRow label="Sicil No" value={m.sicilNo || '-'} icon="card-outline" divider={false} />
          </Card>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingBottom: spacing(3) },
  closeBtn: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', ...font.h3 },
  divider: { height: 1, backgroundColor: colors.border },
  empty: { textAlign: 'center', color: colors.textFaint, padding: spacing(8) },
});
