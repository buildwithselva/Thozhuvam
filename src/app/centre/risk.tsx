import { router } from 'expo-router';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { atRisk } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C } from '@/theme';
import { Meter } from '@/ui/charts';
import { Btn, Card, Icon, Pill, Row, Txt } from '@/ui/core';
import { enter } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen } from '@/ui/screen';

export default function Risk() {
  const { s } = useStore();
  const { t, lang } = useT();
  const list = atRisk(s);
  return (
    <Screen title={t('atRisk')}>
      <Animated.View entering={enter(0)}>
        <Card tone="red">
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Icon name="account-alert-outline" size={26} color={C.red} />
            <Txt v="body" color={C.ink2} style={{ flex: 1 }}>
              {t('atRiskSub')}
            </Txt>
          </Row>
        </Card>
      </Animated.View>
      {list.map((r, i) => (
        <Animated.View key={r.farmer.id} entering={enter(i + 1)}>
          <Card>
            <Row gap={12}>
              <Person name={r.farmer.name} size={48} />
              <View style={{ flex: 1 }}>
                <Txt v="title">{lang === 'ta' ? r.farmer.nameTa : r.farmer.name}</Txt>
                <Row gap={6} style={{ marginTop: 4, flexWrap: 'wrap' }}>
                  {r.drop >= 0.25 && <Pill label={t('dropBy', { n: Math.round(r.drop * 100) })} tone="red" icon="trending-down" />}
                  {r.missed >= 3 && <Pill label={t('missed', { n: r.missed })} tone="gold" icon="calendar-remove" />}
                </Row>
              </View>
            </Row>
            <View style={{ marginTop: 14, gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt v="small" color={C.soft}>
                  7d {r.l7.toFixed(1)} L/day
                </Txt>
                <Txt v="small" color={C.soft}>
                  28d {r.l28.toFixed(1)} L/day
                </Txt>
              </Row>
              <Meter value={r.l28 ? r.l7 / r.l28 : 0} color={C.red} track={C.redSoft} />
            </View>
            <Row gap={10} style={{ marginTop: 14 }}>
              <Btn label={t('call')} icon="phone" kind="primary" onPress={() => {}} style={{ flex: 1, minHeight: 46 }} />
              <Btn label={t('view')} icon="account-details-outline" kind="light" onPress={() => router.push(`/centre/farmer/${r.farmer.id}`)} style={{ flex: 1, minHeight: 46 }} />
            </Row>
          </Card>
        </Animated.View>
      ))}
    </Screen>
  );
}
