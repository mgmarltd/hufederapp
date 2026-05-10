import React, { useState } from 'react';
import { View, ScrollView, Text, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StepHeader } from '../../components/StepHeader';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { SectionLabel } from '../../components/SectionLabel';
import { InfoRow } from '../../components/InfoRow';
import { colors, spacing, font, radius } from '../../theme';
import { useSignup } from '../../context/SignupContext';
import { submitApplication } from '../../api/applications';
import { ApiError } from '../../api/client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignupStep5'>;

const ERR_MAP: Record<string, string> = {
  email_in_use: 'Bu e-posta zaten kullanımda. Giriş yapmayı deneyin.',
  application_pending: 'Bu e-posta için bekleyen bir başvurunuz var.',
  weak_password: 'Şifre en az 6 karakter olmalıdır.',
  validation: 'Bazı zorunlu alanlar eksik.',
  network: 'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.',
};

export function Step5Summary({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { form, reset } = useSignup();
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await submitApplication(form);
      reset();
      navigation.reset({
        index: 0,
        routes: [{
          name: 'Login',
          params: { info: 'Başvurunuz alındı. Yöneticiler onayladığında giriş yapabilirsiniz.' },
        }],
      });
    } catch (ex) {
      const e = ex as ApiError;
      const code = e.body?.error;
      Alert.alert('Başvuru gönderilemedi', ERR_MAP[code] || e.message || 'Bilinmeyen hata.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StepHeader step={5} total={5} title="Üyelik Başvurusu" subtitle="Özet" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingBottom: spacing(8) }}>
        <Card>
          <Text style={font.h2}>Başvuru Özeti</Text>
          <Text style={{ ...font.small, color: colors.textMuted, marginTop: 4 }}>
            Bilgilerinizi kontrol edin. Düzenlemek için geri dönebilirsiniz.
          </Text>
        </Card>

        <Card style={{ marginTop: spacing(3), padding: 0, paddingHorizontal: spacing(4) }}>
          <SectionLabel>HESAP</SectionLabel>
          <InfoRow label="E-posta" value={form.email} divider={false} />
        </Card>

        <Card style={{ marginTop: spacing(3), padding: 0, paddingHorizontal: spacing(4) }}>
          <SectionLabel>KIŞISEL</SectionLabel>
          <InfoRow label="Ad Soyad" value={form.fullName} />
          <InfoRow label="Telefon" value={form.phone} />
          <InfoRow label="TC No" value={form.tcNo || '-'} divider={false} />
        </Card>

        <Card style={{ marginTop: spacing(3), padding: 0, paddingHorizontal: spacing(4) }}>
          <SectionLabel>MESLEKI</SectionLabel>
          <InfoRow label="Baro İli" value={form.baroIli} />
          <InfoRow label="Baro" value={form.baroAdi} />
          <InfoRow label="Sicil No" value={form.baroSicilNo} />
          <InfoRow label="Okul" value={form.hukukFakultesi || '-'} />
          <InfoRow label="Mezuniyet" value={form.mezuniyetYili || '-'} divider={false} />
        </Card>

        <Card style={{ marginTop: spacing(3), padding: 0, paddingHorizontal: spacing(4) }}>
          <SectionLabel>{`UZMANLIK (${form.uzmanlik.length} ALAN)`}</SectionLabel>
          <View style={styles.tagsWrap}>
            {form.uzmanlik.length === 0 && (
              <Text style={{ ...font.small, color: colors.textFaint, paddingVertical: spacing(2) }}>
                Henüz seçim yapılmadı.
              </Text>
            )}
            {form.uzmanlik.map(u => (
              <View key={u} style={styles.tag}>
                <Text style={styles.tagTxt}>{u}</Text>
              </View>
            ))}
          </View>
        </Card>

        <View style={styles.notice}>
          <Ionicons name="information-circle-outline" size={16} color={colors.warning} />
          <Text style={styles.noticeTxt}>
            Başvurunuz yöneticiler tarafından incelenecek ve onaylandığında hesabınız aktif edilecektir.
          </Text>
        </View>
      </ScrollView>
      <View style={{ padding: spacing(4), paddingBottom: insets.bottom + spacing(4), backgroundColor: colors.bg }}>
        <PrimaryButton label={busy ? 'Gönderiliyor...' : 'Başvuruyu Gönder  ✓'} onPress={submit} loading={busy} disabled={busy} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: spacing(4),
    gap: spacing(2),
  },
  tag: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagTxt: { ...font.smallBold, color: colors.text },
  notice: {
    marginTop: spacing(3),
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing(3.5),
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(2),
  },
  noticeTxt: { ...font.small, color: colors.warning, flex: 1, lineHeight: 18 },
});
