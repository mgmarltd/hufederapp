import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StepHeader } from '../../components/StepHeader';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, spacing, font } from '../../theme';
import { useSignup } from '../../context/SignupContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignupStep2'>;

export function Step2Personal({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { form, patch } = useSignup();
  const valid = form.fullName.trim().length > 0 && form.phone.length >= 10;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StepHeader step={2} total={5} title="Üyelik Başvurusu" subtitle="Kişisel" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing(4) }} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={font.h2}>Kişisel Bilgiler</Text>
          <Text style={{ ...font.small, color: colors.textMuted, marginTop: 4, marginBottom: spacing(4) }}>
            Kimlik ve iletişim bilgileriniz
          </Text>
          <Input
            label="Ad Soyad"
            required
            placeholder="Ahmet Yılmaz"
            value={form.fullName}
            onChangeText={t => patch({ fullName: t })}
          />
          <Input
            label="Telefon"
            required
            helper="(05XX XXX XX XX)"
            placeholder="05321234567"
            keyboardType="phone-pad"
            value={form.phone}
            onChangeText={t => patch({ phone: t.replace(/\D/g, '').slice(0, 11) })}
          />
          <Input
            label="T.C. Kimlik No"
            helper="(11 hane)"
            placeholder="12345678901"
            keyboardType="number-pad"
            value={form.tcNo}
            onChangeText={t => patch({ tcNo: t.replace(/\D/g, '').slice(0, 11) })}
          />
        </Card>
      </ScrollView>
      <View style={{ padding: spacing(4), paddingBottom: insets.bottom + spacing(4), backgroundColor: colors.bg }}>
        <PrimaryButton
          label="Devam Et  →"
          disabled={!valid}
          onPress={() => navigation.navigate('SignupStep3')}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
