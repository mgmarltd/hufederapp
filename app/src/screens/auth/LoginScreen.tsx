import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { PrimaryButton } from '../../components/PrimaryButton';
import { colors, font, spacing, radius } from '../../theme';
import { useAuth, ApiError } from '../../context/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const ERR_MAP: Record<string, string> = {
  invalid_credentials: 'E-posta veya şifre hatalı.',
  missing_fields: 'E-posta ve şifre zorunludur.',
  suspended: 'Hesabınız askıya alınmış.',
  application_pending: 'Kaydınız onay bekliyor. Yöneticiler başvurunuzu onayladığında giriş yapabilirsiniz.',
  application_rejected: 'Başvurunuz reddedildi. Lütfen dernek ile iletişime geçin.',
  network: 'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.',
};

export function LoginScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(route.params?.info || null);

  useEffect(() => {
    if (route.params?.info) {
      setInfo(route.params.info);
      navigation.setParams({ info: undefined } as any);
    }
  }, [route.params?.info]);

  const onLogin = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (ex) {
      const e = ex as ApiError;
      const code = e.body?.error;
      let msg = ERR_MAP[code] || e.message || 'Giriş başarısız.';
      if (code === 'application_rejected' && e.body?.reason) {
        msg += `\nNeden: ${e.body.reason}`;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing(8) }]} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="scale-outline" size={36} color={colors.accent} />
          </View>
          <Text style={styles.brandTitle}>HuFeder</Text>
          <Text style={styles.brandSub}>Hukukçu Fenerbahçeliler Derneği</Text>
        </View>

        <Card style={{ marginTop: spacing(8) }}>
          <Text style={styles.cardTitle}>Giriş Yap</Text>
          <View style={{ height: spacing(4) }} />
          {info && (
            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={16} color={colors.warning} />
              <Text style={styles.infoTxt}>{info}</Text>
            </View>
          )}
          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={styles.errorTxt}>{error}</Text>
            </View>
          )}
          <Input
            label="E-posta"
            placeholder="avukat@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            icon="mail-outline"
          />
          <Input
            label="Şifre"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            icon="lock-closed-outline"
            password
          />
          <PrimaryButton label="Giriş Yap" onPress={onLogin} loading={loading} />
        </Card>

        <Pressable
          onPress={() => navigation.navigate('SignupStep1')}
          style={({ pressed }) => [styles.signupCta, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="person-add-outline" size={16} color={colors.text} />
          <Text style={styles.signupTxt}>
            Henüz üye değil misiniz? <Text style={{ fontWeight: '700' }}>Başvurun</Text>
          </Text>
        </Pressable>

        <Text style={styles.footer}>© 2025 HuFeder · Tüm hakları saklıdır</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing(5),
    paddingBottom: spacing(8),
  },
  brand: { alignItems: 'center' },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(3),
  },
  brandTitle: { fontSize: 32, fontWeight: '800', color: colors.text },
  brandSub: { ...font.small, color: colors.textMuted, marginTop: 2 },
  cardTitle: { ...font.h2, color: colors.text },
  signupCta: {
    marginTop: spacing(4),
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    paddingVertical: spacing(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  signupTxt: { ...font.body, color: colors.text, marginLeft: spacing(2) },
  footer: { textAlign: 'center', ...font.small, color: colors.textFaint, marginTop: spacing(5) },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing(3),
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(2),
    marginBottom: spacing(3),
  },
  errorTxt: { ...font.small, color: colors.danger, flex: 1, lineHeight: 18 },
  infoBox: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing(3),
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(2),
    marginBottom: spacing(3),
  },
  infoTxt: { ...font.small, color: colors.warning, flex: 1, lineHeight: 18 },
});
