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

type Props = NativeStackScreenProps<AuthStackParamList, 'SignupStep1'>;

export function Step1Account({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { form, patch } = useSignup();
  const valid = form.email && form.password.length >= 6 && form.password === form.passwordConfirm;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StepHeader step={1} total={5} title="Üyelik Başvurusu" subtitle="Hesap" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing(4) }} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={font.h2}>Hesap Bilgileri</Text>
          <Text style={{ ...font.small, color: colors.textMuted, marginTop: 4, marginBottom: spacing(4) }}>
            Uygulamaya giriş için kullanacağınız bilgiler
          </Text>
          <Input
            label="E-posta"
            required
            placeholder="ornek@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.email}
            onChangeText={t => patch({ email: t })}
          />
          <Input
            label="Şifre"
            required
            helper="(en az 6 karakter)"
            placeholder="••••••••"
            value={form.password}
            onChangeText={t => patch({ password: t })}
            password
          />
          <Input
            label="Şifre Tekrar"
            required
            placeholder="••••••••"
            value={form.passwordConfirm}
            onChangeText={t => patch({ passwordConfirm: t })}
            password
          />
        </Card>
      </ScrollView>
      <View style={{ padding: spacing(4), paddingBottom: insets.bottom + spacing(4), backgroundColor: colors.bg }}>
        <PrimaryButton
          label="Devam Et  →"
          disabled={!valid}
          onPress={() => navigation.navigate('SignupStep2')}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
