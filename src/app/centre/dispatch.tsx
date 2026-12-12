import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { fmtDay } from '@/data/dates';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C } from '@/theme';
import { Bars } from '@/ui/charts';
import { Card, Icon, Row, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function Dispatch() {
  const { s } = useStore();
  const { t, lang } = useT();
  const list = [...s.dispatches].reverse();
  const week = s.dispatches.reduce((a, d) => a + d.litres, 0);
  return (
    <Screen title={t('dispatch')}>
      <Animated.View entering={enter(0)}>
        <Card tone="green">
          <Txt v="label" color="#B9DCC8">
            7 days
          </Txt>
          <CountUp value={week} format={(n) => `${Math.round(n).toLocaleString('en-IN')} L`} v="numLg" color={C.white} />
          <View style={{ marginTop: 12 }}>
            <Bars data={s.dispatches.map((d) => d.litres)} height={80} color="rgba(255,255,255,0.25)" active={C.gold} selected={s.dispatches.length - 1} />
          </View>
        </Card>
      </Animated.View>
      {list.map((d, i) => (
        <Animated.View key={d.id} entering={enter(Math.min(i, 8) + 1)}>
          <Card style={{ paddingVertical: 14 }}>
            <Row gap={12}>
              <Icon name="truck-delivery-outline" size={26} color={C.green} />
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">
                  {fmtDay(d.date, lang)} · {d.shift === 'AM' ? t('morning') : t('evening')}
                </Txt>
                <Txt v="small" color={C.soft}>
                  {t('cans', { n: d.cans })} · {t('avgFat')} {d.fat.toFixed(2)}
                </Txt>
              </View>
              <Txt v="title">{d.litres.toFixed(0)} L</Txt>
            </Row>
          </Card>
        </Animated.View>
      ))}
    </Screen>
  );
}
