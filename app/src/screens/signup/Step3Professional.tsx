import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StepHeader } from '../../components/StepHeader';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { SelectField } from '../../components/SelectField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, spacing, font } from '../../theme';
import { useSignup } from '../../context/SignupContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignupStep3'>;

export function Step3Professional({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { form, patch } = useSignup();
  const valid = form.baroIli && form.baroAdi && form.baroSicilNo;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StepHeader step={3} total={5} title="Üyelik Başvurusu" subtitle="Mesleki" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing(4) }} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={font.h2}>Mesleki Bilgiler</Text>
          <Text style={{ ...font.small, color: colors.textMuted, marginTop: 4, marginBottom: spacing(4) }}>
            Baro ve eğitim bilgileriniz
          </Text>
          <SelectField
            label="Baro İli"
            required
            value={form.baroIli}
            placeholder="İl seçin"
            onPress={() =>
              navigation.navigate('CityPicker', {
                onSelect: city => patch({ baroIli: city, baroAdi: '' }),
              })
            }
          />
          <SelectField
            label="Baro Adı"
            required
            disabled={!form.baroIli}
            value={form.baroAdi}
            placeholder={form.baroIli ? 'Baro seçin' : 'Önce il seçin'}
            onPress={() =>
              navigation.navigate('BarPicker', {
                province: form.baroIli,
                onSelect: bar => patch({ baroAdi: bar }),
              })
            }
          />
          <Input
            label="Baro Sicil No"
            required
            helper="(max 8 hane)"
            placeholder="12345678"
            keyboardType="number-pad"
            value={form.baroSicilNo}
            onChangeText={t => patch({ baroSicilNo: t.replace(/\D/g, '').slice(0, 8) })}
          />
          <Input
            label="Hukuk Fakültesi"
            placeholder="İstanbul Üniversitesi"
            value={form.hukukFakultesi}
            onChangeText={t => patch({ hukukFakultesi: t })}
          />
          <Input
            label="Mezuniyet Yılı"
            placeholder="2015"
            keyboardType="number-pad"
            value={form.mezuniyetYili}
            onChangeText={t => patch({ mezuniyetYili: t.replace(/\D/g, '').slice(0, 4) })}
          />
        </Card>
      </ScrollView>
      <View style={{ padding: spacing(4), paddingBottom: insets.bottom + spacing(4), backgroundColor: colors.bg }}>
        <PrimaryButton
          label="Devam Et  →"
          disabled={!valid}
          onPress={() => navigation.navigate('SignupStep4')}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
