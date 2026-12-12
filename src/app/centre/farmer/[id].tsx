import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { fmtDay } from '@/data/dates';
import { currentCycle, dailySeries, farmerCollections } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, rupees } from '@/theme';
import { Bars } from '@/ui/charts';
import { Btn, Card, Divider, Icon, Row, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen } from '@/ui/screen';

export default function CentreFarmer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s } = useStore();
  const { t, lang } = useT();
  const f = s.farmers.find((x) => x.id === id);
  if (!f) return <Screen><Txt>—</Txt></Screen>;
  const cs = farmerCollections(s, f.id);
  const cycle = currentCycle(s, f.id);
  const series = dailySeries(cs, 21);

  return (
    <Screen title={lang === 'ta' ? f.nameTa : f.name} subtitle={`${t('farmerCode')} ${f.code} · ${f.village}`}>
      <Animated.View entering={enter(0)}>
        <Card>
          <Row gap={14}>
            <Person name={f.name} size={60} />
            <View style={{ flex: 1 }}>
              <Txt v="small" color={C.soft}>
                {t('farmerSince', { d: fmtDay(f.joined, lang) + ' ' + f.joined.slice(0, 4) })}
              </Txt>
              <Row gap={6} style={{ marginTop: 4 }}>
                <Icon name="phone" size={16} color={C.green} />
                <Txt v="bodyStrong">{f.phone}</Txt>
              </Row>
            </View>
          </Row>
          <Btn label={t('call')} icon="phone" kind="light" onPress={() => {}} style={{ marginTop: 14 }} />
        </Card>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <Card tone="green">
          <Txt v="label" color="#B9DCC8">
            {t('netDue')} · {fmtDay(cycle.from, lang)} – {fmtDay(cycle.to, lang)}
          </Txt>
          <CountUp value={cycle.net} format={(n) => rupees(n)} v="numLg" color={C.white} />
          <Txt v="small" color="#B9DCC8">
            {t('milkIncome')} {rupees(cycle.gross)} · {t('feedDeducted')} {rupees(cycle.feed)}
          </Txt>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <Card>
          <Txt v="title" style={{ marginBottom: 12 }}>
            {t('litres')} · 21 days
          </Txt>
          <Bars data={series.map((d) => d.litres)} height={110} selected={series.length - 1} />
        </Card>
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <Card style={{ paddingVertical: 8 }}>
          {cs.slice(0, 10).map((c, i) => (
            <View key={c.id}>
              {i > 0 && <Divider />}
              <Row gap={10} style={{ paddingVertical: 11 }}>
                <Icon name={c.shift === 'AM' ? 'weather-sunset-up' : 'weather-sunset-down'} size={20} color={c.shift === 'AM' ? C.goldDeep : '#2C6E8F'} />
                <Txt v="bodyStrong" style={{ width: 64 }}>
                  {fmtDay(c.date, lang)}
                </Txt>
                <Txt v="body" style={{ flex: 1 }}>
                  {c.litres.toFixed(1)} L · {t('fat')} {c.fat.toFixed(1)}
                </Txt>
                <Txt v="bodyStrong">{rupees(c.amount)}</Txt>
              </Row>
            </View>
          ))}
        </Card>
      </Animated.View>
    </Screen>
  );
}
