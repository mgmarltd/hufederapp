import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/Card';
import { SectionLabel } from '../../components/SectionLabel';
import { colors, font, radius, spacing, shadow } from '../../theme';
import { getDues, listPayments, DuesStatus, DuesPayment } from '../../api/dues';

export function DuesScreen() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<DuesStatus | null>(null);
  const [payments, setPayments] = useState<DuesPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, p] = await Promise.all([getDues(), listPayments()]);
      setStatus(s);
      setPayments(p);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        await load();
        if (active) setLoading(false);
      })();
      return () => { active = false; };
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const paid = !!status?.paid;
  const total = status?.totalPaid ?? 0;
  const count = status?.recordCount ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: spacing(4), paddingTop: insets.top + spacing(2), paddingBottom: spacing(8) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Text style={font.h1}>Aidatlar</Text>

        {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: spacing(6) }} />}

        {!loading && (
          <>
            <Card style={{ marginTop: spacing(4), alignItems: 'center', paddingVertical: spacing(6) }}>
              <View style={[styles.statusIcon, { backgroundColor: paid ? '#E4F6EC' : colors.dangerSoft }]}>
                <Ionicons
                  name={paid ? 'checkmark-circle' : 'warning'}
                  size={32}
                  color={paid ? colors.success : colors.danger}
                />
              </View>
              <Text style={{ ...font.h3, color: paid ? colors.success : colors.danger, marginTop: spacing(3) }}>
                {paid ? 'Aidatınız Ödendi' : 'Aidatınız Ödenmemiş'}
              </Text>
              <Text style={{ ...font.small, color: colors.textMuted, marginTop: spacing(1.5) }}>
                {paid ? 'Teşekkür ederiz.' : 'Ödeme için dernek ile iletişime geçin.'}
              </Text>
            </Card>

            <View style={styles.statRow}>
              <View style={styles.statTile}>
                <Text style={styles.statLabel}>Toplam Ödeme</Text>
                <Text style={styles.statValue}>₺{total.toLocaleString('tr-TR')}</Text>
              </View>
              <View style={styles.statTile}>
                <Text style={styles.statLabel}>Kayıt Sayısı</Text>
                <Text style={styles.statValue}>{count}</Text>
              </View>
            </View>

            <SectionLabel>ÖDEME GEÇMIŞI</SectionLabel>
            {payments.length === 0 ? (
              <Card style={{ alignItems: 'center', paddingVertical: spacing(5) }}>
                <Text style={{ ...font.body, color: colors.textFaint }}>Henüz ödeme kaydı yok</Text>
              </Card>
            ) : (
              <Card style={{ padding: 0 }}>
                {payments.map((p, idx) => (
                  <View key={p.id} style={[styles.payRow, idx === payments.length - 1 && { borderBottomWidth: 0 }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.payAmount}>₺{p.amount.toLocaleString('tr-TR')}</Text>
                      <Text style={styles.payMeta}>{fmtDate(p.paidAt)} · {p.method}</Text>
                      {p.note && <Text style={styles.payMeta}>{p.note}</Text>}
                    </View>
                    <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  </View>
                ))}
              </Card>
            )}

            <View style={styles.note}>
              <Ionicons name="information-circle-outline" size={16} color={colors.textFaint} />
              <Text style={styles.noteTxt}>
                Aidat ödemeleriniz dernek tarafından işlenir. Ödeme yapmak için derneğinizle iletişime geçin.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function fmtDate(s: string): string {
  const d = new Date(s.includes('T') ? s : s.replace(' ', 'T') + 'Z');
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const styles = StyleSheet.create({
  statusIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  statRow: { flexDirection: 'row', gap: spacing(3), marginTop: spacing(4) },
  statTile: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing(4), ...shadow.card },
  statLabel: { ...font.small, color: colors.textMuted, marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.text },
  note: { marginTop: spacing(3), backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing(3.5), flexDirection: 'row', alignItems: 'flex-start', gap: spacing(2), borderWidth: 1, borderColor: colors.border },
  noteTxt: { ...font.small, color: colors.textMuted, flex: 1, lineHeight: 18 },
  payRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingVertical: spacing(3.5), borderBottomWidth: 1, borderBottomColor: colors.border },
  payAmount: { ...font.bodyBold, color: colors.text, fontSize: 16 },
  payMeta: { ...font.small, color: colors.textMuted, marginTop: 2 },
});
