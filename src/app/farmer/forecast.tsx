import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { monthName, parse, today } from '@/data/dates';
import { dailySeries, farmerCollections, fatTrend, forecast, monthTotals } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R, rupees } from '@/theme';
import { Bars, LineChart } from '@/ui/charts';
import { Card, Icon, IconBubble, Row, Txt, type IconName } from '@/ui/core';
import { CountUp, enter, Glow, useProgress } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function Forecast() {
  const { s } = useStore();
  const { t, lang } = useT();
  const cs = farmerCollections(s, s.session.farmerId);
  const fc = forecast(cs);
  const fat = fatTrend(cs);
  const now = parse(today());
  const months = [-2, -1, 0].map((k) => {
    const d = new Date(now.getFullYear(), now.getMonth() + k, 1);
    const mt = monthTotals(cs, d.getFullYear(), d.getMonth());
    // scale the current month to a full month for a fair comparison
    const daysIn = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return { label: monthName(d.getMonth(), lang).slice(0, 3), amount: mt.days ? (mt.amount / mt.days) * daysIn : 0, partial: k === 0 };
  });
  const nextIdx = now.getMonth() + 1;
  const bars = [...months.map((m) => m.amount), fc?.mid ?? 0];
  const labels = [...months.map((m) => m.label), monthName(nextIdx % 12, lang).slice(0, 3)];
  const p = useProgress(1200, 300);
  const fatSeries = dailySeries(cs, 30).map((d) => d.fat).filter(Boolean);

  if (!fc) return <Screen title={t('forecast')}><Txt>—</Txt></Screen>;
  const pos = (fc.mid - fc.low) / (fc.high - fc.low);

  const steps: { icon: IconName; label: string; value: string }[] = [
    { icon: 'water-outline', label: t('avgPerDay'), value: `${fc.litresPerDay.toFixed(1)} L` },
    { icon: 'cash', label: t('avgRate'), value: `${rupees(fc.rate, 2)} / L` },
    { icon: 'calendar-month-outline', label: t('daysNext'), value: String(fc.nextMonthDays) },
    { icon: 'chart-bell-curve-cumulative', label: t('lactationEffect'), value: `× ${fc.lactation}` },
  ];

  return (
    <Screen title={t('forecast')} subtitle={monthName(nextIdx % 12, lang)}>
      <Animated.View entering={enter(0)}>
        <Card tone="green" style={{ overflow: 'hidden', padding: 22 }}>
          <Glow size={300} style={{ right: -120, top: -120 }} />
          <Row gap={8}>
            <Icon name="crystal-ball" size={18} color={C.gold} />
            <Txt v="label" color="#B9DCC8">
              {t('forecastTitle')}
            </Txt>
          </Row>
          <CountUp value={fc.mid} format={(n) => '≈ ' + rupees(Math.round(n / 100) * 100)} v="numXl" color={C.white} style={{ marginTop: 6 }} />
          <View style={{ marginTop: 18 }}>
            <View style={styles.rangeTrack}>
              <View style={[styles.rangeFill, { width: `${p * 100}%` }]} />
              <View style={[styles.marker, { left: `${pos * 100 * p}%` }]} />
            </View>
            <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
              <Txt v="label" color="#D3EADC">
                {rupees(Math.round(fc.low / 100) * 100)}
              </Txt>
              <Txt v="label" color="#D3EADC">
                {rupees(Math.round(fc.high / 100) * 100)}
              </Txt>
            </Row>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <Card>
          <Txt v="title" style={{ marginBottom: 14 }}>
            {lang === 'ta' ? 'மாத வருமானம்' : 'Monthly income'}
          </Txt>
          <Bars data={bars} height={150} labels={labels} forecastFrom={3} selected={3} showValues format={(n) => rupees(Math.round(n / 100) * 100)} />
        </Card>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <Card>
          <Txt v="title" style={{ marginBottom: 6 }}>
            {t('forecastWhy')}
          </Txt>
          {steps.map((st, i) => (
            <Row key={i} gap={12} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <IconBubble name={st.icon} size={40} />
              <Txt v="body" style={{ flex: 1 }}>
                {st.label}
              </Txt>
              <Txt v="title">{st.value}</Txt>
            </Row>
          ))}
        </Card>
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <Card tone={fat.alert ? 'gold' : 'mint'}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt v="title">{t('fat')} %</Txt>
            <Txt v="label" color={fat.alert ? C.goldDeep : C.green}>
              7d {fat.f7.toFixed(2)} · 30d {fat.f30.toFixed(2)}
            </Txt>
          </Row>
          <View style={{ marginTop: 12 }}>
            <LineChart data={fatSeries} height={110} color={fat.alert ? C.goldDeep : C.green} refValue={fat.f30} refLabel="30-day avg" />
          </View>
          {fat.alert && (
            <Txt v="body" color="#6B5A1A" style={{ marginTop: 8 }}>
              {t('fatDroppedSub', { amt: rupees(fat.lossPerDay) })}
            </Txt>
          )}
        </Card>
      </Animated.View>

      <Row gap={10} style={{ alignItems: 'flex-start', paddingHorizontal: 4 }}>
        <Icon name="information-outline" size={18} color={C.soft} />
        <Txt v="small" color={C.soft} style={{ flex: 1 }}>
          {t('forecastNote')}
        </Txt>
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rangeTrack: { height: 14, borderRadius: R.pill, backgroundColor: 'rgba(255,255,255,0.14)', justifyContent: 'center' },
  rangeFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: R.pill, backgroundColor: 'rgba(244,180,0,0.45)' },
  marker: { position: 'absolute', width: 26, height: 26, marginLeft: -13, borderRadius: 13, backgroundColor: C.gold, borderWidth: 4, borderColor: C.greenDeep },
});
