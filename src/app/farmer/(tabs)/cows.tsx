import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { daysBetween, today } from '@/data/dates';
import { cowEconomics, lactationDays } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R, rupees } from '@/theme';
import { Btn, Card, Icon, IconBubble, Pill, PressScale, Row, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { CountUp, enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function Cows() {
  const { s } = useStore();
  const { t, lang } = useT();
  const T = today();
  const cows = s.cows.filter((c) => c.farmerId === s.session.farmerId);
  const eco = cows.map((c) => ({ cow: c, e: cowEconomics(s, c.id) }));
  const total = eco.reduce((a, x) => a + x.e.profit, 0);
  const maxBar = Math.max(...eco.map((x) => Math.max(x.e.income, x.e.feed)), 1);

  return (
    <Screen title={t('myCows')} back={false} right={<Btn label={t('addFeed')} icon="plus" kind="gold" onPress={() => router.push('/farmer/feed')} style={{ minHeight: 46, paddingHorizontal: 14 }} />}>
      <Animated.View entering={enter(0)}>
        <Card tone="green" style={{ overflow: 'hidden' }}>
          <Txt v="label" color="#B9DCC8">
            {t('profit')} · {t('last30')}
          </Txt>
          <CountUp value={total} format={(n) => rupees(n)} v="numLg" color={C.white} />
          <Row gap={14} style={{ marginTop: 10, flexWrap: 'wrap' }}>
            <Legend color="#5DBB8A" label={t('income')} />
            <Legend color={C.gold} label={t('feedCost')} />
          </Row>
        </Card>
      </Animated.View>

      {eco.map(({ cow, e }, i) => {
        const milking = cow.status === 'milking';
        const loss = milking && e.profit < 0;
        const calving = s.health.find((h) => h.cowId === cow.id && h.type === 'calving' && !h.done);
        return (
          <Animated.View key={cow.id} entering={enter(i + 1)}>
            <Card onPress={() => router.push(`/farmer/cow/${cow.id}`)} style={loss && { borderWidth: 1.5, borderColor: '#F3C2B7' }}>
              <Row gap={14} style={{ alignItems: 'flex-start' }}>
                <CowAvatar coat={cow.coat} size={72} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Txt v="h2">{lang === 'ta' ? cow.nameTa : cow.name}</Txt>
                    <Icon name="chevron-right" size={22} color={C.soft} />
                  </Row>
                  <Row gap={6} style={{ flexWrap: 'wrap' }}>
                    <Pill label={t(cow.status === 'pregnant' ? 'pregnant' : cow.status === 'dry' ? 'dry' : 'milking')} tone={milking ? 'mint' : 'gold'} />
                    <Txt v="small" color={C.soft}>
                      {cow.breed}
                    </Txt>
                  </Row>
                  <Txt v="small" color={C.soft} style={{ marginTop: 2 }}>
                    {milking ? `${t('perDay', { n: e.perDay.toFixed(1) })} · ${t('daysInMilk', { n: lactationDays(cow.lastCalving) })}` : calving ? t('calvingIn', { n: daysBetween(T, calving.date) }) : ''}
                  </Txt>
                </View>
              </Row>
              {milking && (
                <View style={{ marginTop: 14, gap: 6 }}>
                  <BarRow value={e.income / maxBar} color="#5DBB8A" label={rupees(e.income)} />
                  <BarRow value={e.feed / maxBar} color={C.gold} label={rupees(e.feed)} />
                  <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
                    <Txt v="label" color={C.soft}>
                      {loss ? t('feedMore') : t('profitMonth')}
                    </Txt>
                    <Txt v="num" color={loss ? C.red : C.green}>
                      {e.profit >= 0 ? '+' : ''}
                      {rupees(e.profit)}
                    </Txt>
                  </Row>
                </View>
              )}
            </Card>
          </Animated.View>
        );
      })}

      {cows.length === 0 && (
        <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 26 }}>
          <CowAvatar coat={0} size={72} />
          <Txt v="title">{t('noCowsYet')}</Txt>
          <Txt v="small" color={C.soft} style={{ textAlign: 'center' }}>
            {t('noCowsSub')}
          </Txt>
        </Card>
      )}

      <Animated.View entering={enter(cows.length + 1)}>
        <PressScale onPress={() => router.push('/farmer/add-cow')} style={styles.addCow} accessibilityLabel={t('addCow')}>
          <IconBubble name="plus" bg={C.green} color={C.white} />
          <Txt v="title" color={C.green}>
            {t('addCow')}
          </Txt>
        </PressScale>
      </Animated.View>

      <Animated.View entering={enter(cows.length + 2)}>
        <Card tone="mint" onPress={() => router.push('/farmer/health')}>
          <Row gap={12}>
            <IconBubble name="calendar-heart" bg={C.surface} />
            <View style={{ flex: 1 }}>
              <Txt v="title">{t('healthCal')}</Txt>
              <Txt v="small" color={C.soft}>
                {t('insemination')} · {t('calving')} · {t('vaccine')}
              </Txt>
            </View>
            <Icon name="chevron-right" size={22} color={C.green} />
          </Row>
        </Card>
      </Animated.View>
      <View style={{ height: 90 }} />
    </Screen>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <Row gap={6}>
      <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: color }} />
      <Txt v="small" color="#D3EADC">
        {label}
      </Txt>
    </Row>
  );
}

function BarRow({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <Row gap={10}>
      <View style={styles.track}>
        <Animated.View entering={enter(2)} style={{ width: `${Math.max(4, value * 100)}%`, height: '100%', backgroundColor: color, borderRadius: 6 }} />
      </View>
      <Txt v="label" style={{ width: 72, textAlign: 'right' }}>
        {label}
      </Txt>
    </Row>
  );
}

const styles = StyleSheet.create({
  addCow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 16, borderRadius: R.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: C.greenMid, backgroundColor: C.mintSoft },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: C.sunk, overflow: 'hidden' },
});
