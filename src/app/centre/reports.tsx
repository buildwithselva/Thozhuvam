import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { addDays, fmtDay, monthName, parse, today } from '@/data/dates';
import { sum } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, rupees } from '@/theme';
import { Bars, LineChart } from '@/ui/charts';
import { Btn, Card, Row, Segment, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Screen, Toast, useToast } from '@/ui/screen';

export default function Reports() {
  const { s } = useStore();
  const { t, lang } = useT();
  const [mode, setMode] = useState<'daily' | 'monthly'>('daily');
  const { toast, show } = useToast();
  const T = today();
  const days = Array.from({ length: 14 }, (_, i) => addDays(T, -13 + i));
  const daily = days.map((d) => {
    const cs = s.collections.filter((c) => c.date === d);
    const L = sum(cs.map((c) => c.litres));
    return { d, litres: L, amount: sum(cs.map((c) => c.amount)), fat: L ? sum(cs.map((c) => c.fat * c.litres)) / L : 0 };
  });
  const now = parse(T);
  const months = [-2, -1, 0].map((k) => {
    const dt = new Date(now.getFullYear(), now.getMonth() + k, 1);
    const cs = s.collections.filter((c) => {
      const x = parse(c.date);
      return x.getFullYear() === dt.getFullYear() && x.getMonth() === dt.getMonth();
    });
    return { label: monthName(dt.getMonth(), lang).slice(0, 3), litres: sum(cs.map((c) => c.litres)), amount: sum(cs.map((c) => c.amount)) };
  });
  const rows = mode === 'daily' ? daily.slice(-7).reverse().map((x) => ({ label: fmtDay(x.d, lang), litres: x.litres, amount: x.amount })) : [...months].reverse().map((m) => ({ label: m.label, litres: m.litres, amount: m.amount }));
  const totL = sum(rows.map((r) => r.litres));
  const totA = sum(rows.map((r) => r.amount));

  return (
    <Screen title={t('reports')}>
      <Segment
        options={[
          { value: 'daily', label: t('daily') },
          { value: 'monthly', label: t('monthly') },
        ]}
        value={mode}
        onChange={setMode}
      />
      <Row gap={10}>
        <Animated.View entering={enter(0)} style={{ flex: 1 }}>
          <Card>
            <Txt v="label" color={C.soft}>
              {t('litresCollected')}
            </Txt>
            <CountUp value={totL} format={(n) => `${Math.round(n).toLocaleString('en-IN')} L`} v="num" />
          </Card>
        </Animated.View>
        <Animated.View entering={enter(1)} style={{ flex: 1 }}>
          <Card>
            <Txt v="label" color={C.soft}>
              {t('paidToFarmers')}
            </Txt>
            <CountUp value={totA} format={(n) => rupees(n)} v="num" color={C.green} />
          </Card>
        </Animated.View>
      </Row>
      <Animated.View entering={enter(2)} key={mode}>
        <Card>
          {mode === 'daily' ? (
            <>
              <Txt v="title" style={{ marginBottom: 10 }}>
                {t('litres')} · 14 days
              </Txt>
              <Bars data={daily.map((x) => x.litres)} height={120} selected={daily.length - 2} />
              <Txt v="title" style={{ marginTop: 16, marginBottom: 6 }}>
                {t('avgFat')}
              </Txt>
              <LineChart data={daily.map((x) => x.fat).filter(Boolean)} height={90} />
            </>
          ) : (
            <Bars data={months.map((m) => m.amount)} labels={months.map((m) => m.label)} height={150} selected={2} showValues format={(n) => rupees(Math.round(n / 1000) * 1000)} />
          )}
        </Card>
      </Animated.View>
      <Animated.View entering={enter(3)}>
        <Card style={{ paddingVertical: 8 }}>
          {rows.map((r, i) => (
            <Row key={r.label} style={{ paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <Txt v="bodyStrong" style={{ flex: 1 }}>
                {r.label}
              </Txt>
              <Txt v="body" style={{ width: 90, textAlign: 'right' }}>
                {Math.round(r.litres).toLocaleString('en-IN')} L
              </Txt>
              <Txt v="bodyStrong" style={{ width: 110, textAlign: 'right' }}>
                {rupees(r.amount)}
              </Txt>
            </Row>
          ))}
        </Card>
      </Animated.View>
      <Btn label={t('shareReport')} icon="share-variant" kind="ghost" onPress={() => show('PDF ready to share (backend step)')} />
      <View />
      <Toast text={toast ?? ''} show={!!toast} icon="file-pdf-box" />
    </Screen>
  );
}
