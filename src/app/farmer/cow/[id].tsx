import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { daysBetween, fmtDay, today } from '@/data/dates';
import { cowDailyLitres, cowEconomics, lactationDays } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R, rupees } from '@/theme';
import { LineChart, Ring } from '@/ui/charts';
import { Btn, Card, Icon, Pill, Row, Txt } from '@/ui/core';
import { coatColor, CowAvatar } from '@/ui/cow';
import { HEALTH_ICON } from '@/ui/health';
import { CountUp, enter, Float, Glow } from '@/ui/motion';
import { Screen } from '@/ui/screen';


export default function CowProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s } = useStore();
  const { t, lang } = useT();
  const cow = s.cows.find((c) => c.id === id);
  if (!cow) return <Screen><Txt>—</Txt></Screen>;
  const T = today();
  const e = cowEconomics(s, cow.id);
  const raw = cowDailyLitres(s, cow.id, 31).slice(0, -1).map((d) => d.litres); // full days only
  const series = raw.map((_, i) => {
    const w = raw.slice(Math.max(0, i - 2), i + 1);
    return w.reduce((a, b) => a + b, 0) / w.length; // 3-day average
  });
  const dim = lactationDays(cow.lastCalving);
  const milking = cow.status === 'milking';
  const events = s.health.filter((h) => h.cowId === cow.id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const age = Math.floor(daysBetween(cow.born, T) / 365);

  return (
    <Screen title={lang === 'ta' ? cow.nameTa : cow.name} subtitle={`${cow.breed} · ${age} yrs`}>
      <Animated.View entering={enter(0)} style={[styles.hero, { backgroundColor: coatColor(cow.coat) }]}>
        <Glow size={260} color={C.white} style={{ top: -80, left: -60 }} />
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Animated.View entering={ZoomIn.delay(150).springify().damping(11)}>
            <Float distance={5}>
              <CowAvatar coat={cow.coat} size={128} ring={C.white} />
            </Float>
          </Animated.View>
          {milking ? (
            <Ring value={Math.min(1, dim / 305)} size={118} stroke={11} color={C.green} track="rgba(23,96,63,0.15)">
              <Txt v="numLg" style={{ fontSize: 30 }}>
                {dim}
              </Txt>
              <Txt v="small" color={C.ink2} style={{ marginTop: -4 }}>
                / 305 days
              </Txt>
            </Ring>
          ) : (
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <Pill label={t('pregnant')} tone="gold" icon="baby-bottle-outline" />
              <Txt v="h2" style={{ textAlign: 'right' }}>
                {t('calvingIn', { n: daysBetween(T, events.find((x) => x.type === 'calving')?.date ?? T) })}
              </Txt>
            </View>
          )}
        </Row>
        <Txt v="label" color={C.ink2} style={{ marginTop: 12 }}>
          {milking ? t('daysInMilk', { n: dim }) : `${t('calving')} · ${fmtDay(events.find((x) => x.type === 'calving')?.date ?? T, lang)}`}
        </Txt>
      </Animated.View>

      {milking && (
        <>
          <Row gap={10}>
            <Animated.View entering={enter(1)} style={{ flex: 1 }}>
              <Stat label={t('income')} value={e.income} color={C.green} />
            </Animated.View>
            <Animated.View entering={enter(2)} style={{ flex: 1 }}>
              <Stat label={t('feedCost')} value={e.feed} color={C.goldDeep} />
            </Animated.View>
          </Row>
          <Animated.View entering={enter(3)}>
            <Card tone={e.profit < 0 ? 'red' : 'mint'}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View>
                  <Txt v="label" color={C.soft}>
                    {t('profit')} · {t('last30')}
                  </Txt>
                  <CountUp value={e.profit} format={(n) => (n >= 0 ? '+' : '') + rupees(n)} v="numLg" color={e.profit < 0 ? C.red : C.green} />
                </View>
                <Icon name={e.profit < 0 ? 'trending-down' : 'trending-up'} size={40} color={e.profit < 0 ? C.red : C.green} />
              </Row>
              <Txt v="small" color={C.soft}>
                {t('estimate')}
              </Txt>
            </Card>
          </Animated.View>
          <Animated.View entering={enter(4)}>
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt v="title">{t('milkTrend')}</Txt>
                <Txt v="label" color={C.soft}>
                  {t('perDay', { n: e.perDay.toFixed(1) })}
                </Txt>
              </Row>
              <View style={{ marginTop: 12 }}>
                <LineChart data={series} height={130} />
              </View>
            </Card>
          </Animated.View>
        </>
      )}

      <Animated.View entering={enter(5)}>
        <Card>
          <Txt v="title" style={{ marginBottom: 12 }}>
            {t('timeline')}
          </Txt>
          {events.map((h, i) => {
            const future = !h.done;
            return (
              <Row key={h.id} gap={12} style={{ alignItems: 'flex-start' }}>
                <View style={{ alignItems: 'center' }}>
                  <View style={[styles.tlIcon, future && { backgroundColor: C.goldSoft }]}>
                    <Icon name={HEALTH_ICON[h.type]} size={18} color={future ? C.goldDeep : C.green} />
                  </View>
                  {i < events.length - 1 && <View style={styles.tlLine} />}
                </View>
                <View style={{ flex: 1, paddingBottom: 16 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Txt v="bodyStrong">{t(h.type)}</Txt>
                    <Txt v="small" color={future ? C.goldDeep : C.soft}>
                      {fmtDay(h.date, lang)}
                    </Txt>
                  </Row>
                  <Txt v="small" color={C.soft}>
                    {h.note}
                  </Txt>
                </View>
              </Row>
            );
          })}
        </Card>
      </Animated.View>
      <Btn label={t('addFeed')} icon="sprout" kind="gold" big onPress={() => router.push({ pathname: '/farmer/feed', params: { cow: cow.id } })} />
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Card style={{ flex: 1 }}>
      <Txt v="label" color={C.soft}>
        {label}
      </Txt>
      <CountUp value={value} format={(n) => rupees(n)} v="num" color={color} />
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: R.xl, padding: 20, overflow: 'hidden' },
  tlIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  tlLine: { width: 2, flex: 1, backgroundColor: C.line, marginVertical: 4 },
});
