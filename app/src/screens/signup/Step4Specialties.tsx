import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StepHeader } from '../../components/StepHeader';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { SectionLabel } from '../../components/SectionLabel';
import { colors, spacing, font, radius } from '../../theme';
import { useSignup } from '../../context/SignupContext';
import { fetchSpecialties, SpecialtyGroup } from '../../api/reference';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignupStep4'>;

export function Step4Specialties({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { form, patch } = useSignup();
  const [groups, setGroups] = useState<SpecialtyGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSpecialties().then(setGroups).finally(() => setLoading(false));
  }, []);

  const toggle = (item: string) => {
    const has = form.uzmanlik.includes(item);
    patch({ uzmanlik: has ? form.uzmanlik.filter(x => x !== item) : [...form.uzmanlik, item] });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StepHeader step={4} total={5} title="Üyelik Başvurusu" subtitle="Uzmanlık" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing(4), paddingBottom: spacing(8) }}>
        <View style={styles.counter}>
          <Text style={{ ...font.body, color: colors.textMuted }}>
            Çalıştığınız hukuk alanlarını seçin ({form.uzmanlik.length} seçili)
          </Text>
        </View>

        {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(6) }} />}

        {groups.map(group => (
          <Card key={group.group} style={{ marginTop: spacing(3), padding: 0 }}>
            <SectionLabel style={{ paddingHorizontal: spacing(4), paddingBottom: 0 }}>{group.group}</SectionLabel>
            {group.items.map((item, idx) => {
              const checked = form.uzmanlik.includes(item);
              return (
                <Pressable
                  key={item}
                  onPress={() => toggle(item)}
                  style={({ pressed }) => [
                    styles.row,
                    idx === group.items.length - 1 && { borderBottomWidth: 0 },
                    pressed && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <Text style={styles.itemTxt}>{item}</Text>
                  <View style={[styles.box, checked && styles.boxChecked]}>
                    {checked && <Ionicons name="checkmark" size={14} color={colors.accent} />}
                  </View>
                </Pressable>
              );
            })}
          </Card>
        ))}
      </ScrollView>
      <View style={{ padding: spacing(4), paddingBottom: insets.bottom + spacing(4), backgroundColor: colors.bg }}>
        <PrimaryButton label="Devam Et  →" onPress={() => navigation.navigate('SignupStep5')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  counter: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing(3.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3.5),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemTxt: { ...font.body, color: colors.text, flex: 1 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
