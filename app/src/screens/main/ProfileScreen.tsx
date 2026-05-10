import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { Card } from '../../components/Card';
import { InfoRow } from '../../components/InfoRow';
import { SectionLabel } from '../../components/SectionLabel';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, font, radius, spacing } from '../../theme';
import { useAuth } from '../../context/AuthContext';

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(false);
  if (!user) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingTop: insets.top + spacing(2), paddingBottom: spacing(8) }}>
        <View style={styles.headerRow}>
          <Text style={font.h1}>Profil</Text>
          <Pressable onPress={() => setDark(d => !d)} style={styles.themeBtn} hitSlop={8}>
            <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.text} />
          </Pressable>
        </View>

        <View style={{ alignItems: 'center', marginTop: spacing(4) }}>
          <Avatar initials={user.initials} size={84} />
          <Text style={{ ...font.h2, marginTop: spacing(3) }}>{user.fullName}</Text>
          <Text style={{ ...font.body, color: colors.textMuted, marginTop: 2 }}>Üye</Text>
        </View>

        <SectionLabel>ÜYELIK</SectionLabel>
        <Card style={{ padding: 0, paddingHorizontal: spacing(4) }}>
          <InfoRow label="Durum" value={user.status} valueColor={colors.success} />
          <InfoRow label="Aidat" value={user.duesPaid ? 'Ödendi' : 'Borçlu'} valueColor={user.duesPaid ? colors.success : colors.danger} />
          <InfoRow label="Şube" value="-" divider={false} />
        </Card>

        <SectionLabel>KIŞISEL BILGILER</SectionLabel>
        <Card style={{ padding: 0, paddingHorizontal: spacing(4) }}>
          <InfoRow label="Telefon" value={user.phone || '-'} />
          <InfoRow label="T.C. Kimlik No" value={user.tcNo || '-'} divider={false} />
        </Card>

        <SectionLabel>MESLEKI BILGILER</SectionLabel>
        <Card style={{ padding: 0, paddingHorizontal: spacing(4) }}>
          <InfoRow label="Baro İli" value={user.baroIli} />
          <InfoRow label="Baro Adı" value={user.baroAdi} />
          <InfoRow label="Sicil No" value={user.baroSicilNo} />
          <InfoRow label="Hukuk Fakültesi" value={user.hukukFakultesi || '-'} />
          <InfoRow label="Mezuniyet Yılı" value={user.mezuniyetYili || '-'} divider={false} />
        </Card>

        {user.uzmanlik.length > 0 && (
          <>
            <SectionLabel>UZMANLIK</SectionLabel>
            <Card>
              <View style={styles.tagsWrap}>
                {user.uzmanlik.map(u => (
                  <View key={u} style={styles.tag}>
                    <Text style={styles.tagTxt}>{u}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </>
        )}

        <PrimaryButton label="Çıkış Yap" onPress={logout} style={{ marginTop: spacing(5) }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  themeBtn: {
    width: 36, height: 36, borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) },
  tag: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagTxt: { ...font.smallBold, color: colors.text },
});
