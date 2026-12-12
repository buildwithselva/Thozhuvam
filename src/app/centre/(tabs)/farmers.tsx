import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { currentShift, today } from '@/data/dates';
import { atRisk, shiftSummary } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, F, R } from '@/theme';
import { Btn, Card, Icon, Pill, Row, Txt } from '@/ui/core';
import { enter } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen } from '@/ui/screen';

export default function Farmers() {
  const { s } = useStore();
  const { t, lang } = useT();
  const [q, setQ] = useState('');
  const sum = shiftSummary(s, today(), currentShift());
  const risk = useMemo(() => new Set(atRisk(s).map((r) => r.farmer.id)), [s]);
  const list = s.farmers.filter((f) => !q || f.name.toLowerCase().includes(q.toLowerCase()) || f.nameTa.includes(q) || f.code.startsWith(q));

  return (
    <Screen
      title={t('farmers')}
      subtitle={`${s.farmers.length}`}
      back={false}
      right={<Btn label={t('addFarmer')} icon="account-plus" kind="gold" onPress={() => router.push('/centre/add-farmer')} style={{ minHeight: 46, paddingHorizontal: 14 }} />}>
      <Row gap={10} style={styles.search}>
        <Icon name="magnify" size={22} color={C.soft} />
        <TextInput value={q} onChangeText={setQ} placeholder={t('searchFarmers')} placeholderTextColor={C.soft} style={styles.input} />
      </Row>
      {list.map((f, i) => {
        const poured = sum.poured.has(f.id);
        return (
          <Animated.View key={f.id} entering={enter(Math.min(i, 8))}>
            <Card onPress={() => router.push(`/centre/farmer/${f.id}`)} style={{ paddingVertical: 14 }}>
              <Row gap={12}>
                <Person name={f.name} size={46} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong" numberOfLines={1}>
                    {lang === 'ta' ? f.nameTa : f.name}
                  </Txt>
                  <Txt v="small" color={C.soft}>
                    {f.code} · {f.village}
                  </Txt>
                </View>
                {risk.has(f.id) && <Pill label={t('atRisk').split(' ')[0]} tone="red" icon="trending-down" />}
                <View style={[styles.dot, { backgroundColor: poured ? C.green : C.line }]} />
              </Row>
            </Card>
          </Animated.View>
        );
      })}
      {list.length === 0 && (
        <Txt v="body" color={C.soft} style={{ textAlign: 'center', marginTop: 24 }}>
          {t('noFarmersFound')}
        </Txt>
      )}
      <View style={{ height: 90 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: C.surface, borderRadius: R.lg, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line },
  input: { flex: 1, minHeight: 52, fontFamily: F.body, fontSize: 16.5, color: C.ink },
  dot: { width: 12, height: 12, borderRadius: 6 },
});
