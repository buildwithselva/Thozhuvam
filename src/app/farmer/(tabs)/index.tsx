import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { daysBetween, fmtDay, today, weekdayShort, parse } from '@/data/dates';
import { cowEconomics, currentCycle, dailySeries, dayTotals, farmerCollections, fatTrend, forecast } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R, rupees, shadow, shadowLg } from '@/theme';
import { Bars, LineChart, Meter } from '@/ui/charts';
import { Card, Icon, IconBubble, Pill, PressScale, Row, SectionTitle, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { CountUp, enter, Glow, MilkWave, Pulse } from '@/ui/motion';
import { IconButton, SpeakButton } from '@/ui/screen';

export default function FarmerHome() {
  const insets = useSafeAreaInsets();
  const { s } = useStore();
  const { t, lang } = useT();
  const me = s.farmers.find((f) => f.id === s.session.farmerId)!;
  const cs = useMemo(() => farmerCollections(s, me.id), [s, me.id]);
  const T = today();
  const tot = dayTotals(cs, T);
  const fat = fatTrend(cs);
  const fc = forecast(cs);
  const cycle = currentCycle(s, me.id);
  const series = dailySeries(cs, 14);
  const [sel, setSel] = useState(series.length - 1);
  const myCows = s.cows.filter((c) => c.farmerId === me.id);
  const upcoming = s.health
    .filter((h) => !h.done && myCows.some((c) => c.id === h.cowId))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, 2);
  const hour = new Date().getHours();
  const name = lang === 'ta' ? me.nameTa.split(' ')[0] : me.name.split(' ')[0];
  const fatSeries = dailySeries(cs, 21).map((d) => d.fat).filter(Boolean);
  const cycleDone = Math.min(1, (daysBetween(cycle.from, T) + 1) / 10);
  const pmPending = !tot.pm;

  const speech =
    lang === 'ta'
      ? `இன்று ${Math.round(tot.amount)} ரூபாய். காலை ${tot.am?.litres ?? 0} லிட்டர், கொழுப்பு ${tot.am?.fat ?? 0}. அடுத்த பணம் ${Math.round(cycle.net)} ரூபாய்.`
      : `Today you earned ${Math.round(tot.amount)} rupees. Morning ${tot.am?.litres ?? 0} litres at fat ${tot.am?.fat ?? 0}. Next payment ${Math.round(cycle.net)} rupees.`;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 + insets.bottom }}>
        {/* Header */}
        <View style={[styles.head, { paddingTop: insets.top + 10 }]}>
          <Glow size={300} style={{ top: -140, right: -100 }} />
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <Txt v="label" color="#B9DCC8">
                {hour < 12 ? t('goodMorning') : t('goodEvening')}
              </Txt>
              <Txt v="h1" color={C.white}>
                {name}
              </Txt>
            </View>
            <Row gap={8}>
              <SpeakButton text={speech} tone="gold" />
              <IconButton name="bell-outline" tone="glass" label="Alerts" onPress={() => router.push('/farmer/queries')} />
            </Row>
          </Row>

          {/* Today card */}
          <Animated.View entering={enter(0)}>
            <PressScale onPress={() => tot.am && router.push(`/farmer/shift/${tot.am.id}`)} style={[styles.today, shadowLg]} scaleTo={0.98}>
              <MilkWave level={0.55} height={120} />
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt v="label" color="#B9DCC8">
                  {t('todayEarned')} · {fmtDay(T, lang)}
                </Txt>
                <Pill label={t('today')} tone="gold" icon="white-balance-sunny" />
              </Row>
              <CountUp value={tot.amount} format={(n) => rupees(n)} v="numXl" color={C.white} style={{ marginTop: 4 }} />
              <View style={styles.todayRow}>
                <ShiftStat label={t('morning')} value={tot.am ? `${tot.am.litres.toFixed(1)} L` : '—'} sub={tot.am ? `${t('fat')} ${tot.am.fat.toFixed(1)}` : t('notPoured')} />
                <View style={styles.vline} />
                <ShiftStat
                  label={t('evening')}
                  value={tot.pm ? `${tot.pm.litres.toFixed(1)} L` : t('waiting')}
                  sub={tot.pm ? `${t('fat')} ${tot.pm.fat.toFixed(1)}` : '5:00 – 7:00 pm'}
                  pending={pmPending}
                />
              </View>
            </PressScale>
          </Animated.View>
        </View>

        <View style={{ paddingHorizontal: 18, gap: 14, marginTop: 16 }}>
          {/* Alert */}
          <Animated.View entering={enter(1)}>
            {fat.alert ? (
              <Card tone="gold" onPress={() => router.push('/farmer/forecast')} style={{ borderWidth: 1, borderColor: '#F1D27A' }}>
                <Row style={{ alignItems: 'flex-start' }} gap={12}>
                  <IconBubble name="water-alert" bg={C.gold} color="#241A00" />
                  <View style={{ flex: 1 }}>
                    <Txt v="title">{t('fatDropped', { n: fat.drop.toFixed(1) })}</Txt>
                    <Txt v="body" color="#6B5A1A">
                      {t('fatDroppedSub', { amt: rupees(fat.lossPerDay) })}
                    </Txt>
                  </View>
                </Row>
                <View style={{ marginTop: 10 }}>
                  <LineChart data={fatSeries} height={70} color={C.goldDeep} refValue={fat.f30} refLabel={`30-day ${fat.f30.toFixed(1)}`} />
                </View>
              </Card>
            ) : (
              <Card tone="mint">
                <Row gap={12}>
                  <IconBubble name="check-decagram" />
                  <View style={{ flex: 1 }}>
                    <Txt v="title">{t('allGood')}</Txt>
                    <Txt v="body" color={C.soft}>
                      {t('allGoodSub')}
                    </Txt>
                  </View>
                </Row>
              </Card>
            )}
          </Animated.View>

          {/* Payment + forecast */}
          <Row gap={12} style={{ alignItems: 'stretch' }}>
            <Animated.View entering={enter(2)} style={{ flex: 1.15 }}>
              <Card onPress={() => router.push('/farmer/money')} style={{ flex: 1 }}>
                <Txt v="label" color={C.soft}>
                  {t('nextPayment')}
                </Txt>
                <CountUp value={cycle.net} format={(n) => rupees(n)} v="num" style={{ fontSize: 26, lineHeight: 32, marginTop: 2 }} />
                <Txt v="small" color={C.soft} style={{ marginBottom: 10 }}>
                  {t('due', { d: fmtDay(cycle.payDay, lang) })}
                </Txt>
                <Meter value={cycleDone} />
              </Card>
            </Animated.View>
            <Animated.View entering={enter(3)} style={{ flex: 1 }}>
              <Card tone="green" onPress={() => router.push('/farmer/forecast')} style={{ flex: 1, overflow: 'hidden' }}>
                <Glow size={160} style={{ right: -60, bottom: -70 }} />
                <Row gap={6}>
                  <Icon name="crystal-ball" size={16} color={C.gold} />
                  <Txt v="label" color="#B9DCC8">
                    {t('nextMonth')}
                  </Txt>
                </Row>
                {fc ? (
                  <>
                    <Txt v="small" color="#B9DCC8" style={{ marginTop: 6 }}>
                      ≈
                    </Txt>
                    <CountUp value={fc.mid} format={(n) => rupees(Math.round(n / 100) * 100)} v="num" color={C.white} style={{ fontSize: 26, lineHeight: 30 }} />
                    <Txt v="small" color="#B9DCC8">
                      {rupees(Math.round(fc.low / 100) * 100)} – {rupees(Math.round(fc.high / 100) * 100)}
                    </Txt>
                  </>
                ) : null}
              </Card>
            </Animated.View>
          </Row>

          {/* 14 days */}
          <Animated.View entering={enter(4)}>
            <Card>
              <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                  <Txt v="label" color={C.soft}>
                    {t('last14')}
                  </Txt>
                  <Txt v="h2">{rupees(series[sel].amount)}</Txt>
                  <Txt v="small" color={C.soft}>
                    {fmtDay(series[sel].date, lang)} · {series[sel].litres.toFixed(1)} L · {t('fat')} {series[sel].fat.toFixed(1)}
                  </Txt>
                </View>
                <Pill label={rupees(series.reduce((a, d) => a + d.amount, 0))} tone="mint" />
              </Row>
              <View style={{ marginTop: 14 }}>
                <Bars
                  data={series.map((d) => d.amount)}
                  height={110}
                  selected={sel}
                  onSelect={setSel}
                  labels={series.map((d, i) => (i % 2 === 1 ? weekdayShort(parse(d.date).getDay(), lang).slice(0, 2) : ''))}
                />
              </View>
            </Card>
          </Animated.View>

          {/* Cows */}
          <SectionTitle title={t('myCows')} action={t('seeAll')} onAction={() => router.push('/farmer/cows')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 18 }} style={{ marginHorizontal: -18, paddingLeft: 18 }}>
            {myCows.map((c, i) => {
              const e = cowEconomics(s, c.id);
              const loss = c.status === 'milking' && e.profit < 0;
              return (
                <Animated.View key={c.id} entering={enter(5 + i)}>
                  <PressScale onPress={() => router.push(`/farmer/cow/${c.id}`)} style={[styles.cow, shadow]}>
                    <CowAvatar coat={c.coat} size={58} />
                    <Txt v="title" style={{ marginTop: 8 }}>
                      {lang === 'ta' ? c.nameTa : c.name}
                    </Txt>
                    {c.status === 'milking' ? (
                      <>
                        <Txt v="num" color={loss ? C.red : C.green} style={{ fontSize: 20 }}>
                          {e.profit >= 0 ? '+' : ''}
                          {rupees(e.profit)}
                        </Txt>
                        <Txt v="small" color={C.soft} numberOfLines={2}>
                          {loss ? t('feedMore') : t('profitMonth')}
                        </Txt>
                      </>
                    ) : (
                      <>
                        <Pill label={t(c.status === 'dry' ? 'dry' : 'pregnant')} tone="gold" icon={c.status === 'dry' ? 'sleep' : 'baby-bottle-outline'} />
                        {(() => {
                          const calving = s.health.find((h) => h.cowId === c.id && h.type === 'calving' && !h.done);
                          return calving ? (
                            <Txt v="small" color={C.soft} style={{ marginTop: 4 }}>
                              {t('calvingIn', { n: Math.max(0, daysBetween(T, calving.date)) })}
                            </Txt>
                          ) : null;
                        })()}
                      </>
                    )}
                  </PressScale>
                </Animated.View>
              );
            })}
          </ScrollView>

          {/* Coming up */}
          <SectionTitle title={t('upcoming')} action={t('healthCal')} onAction={() => router.push('/farmer/health')} />
          {upcoming.map((h, i) => {
            const cow = myCows.find((c) => c.id === h.cowId)!;
            const n = daysBetween(T, h.date);
            return (
              <Animated.View key={h.id} entering={enter(9 + i)}>
                <Card onPress={() => router.push('/farmer/health')}>
                  <Row gap={12}>
                    <CowAvatar coat={cow.coat} size={44} />
                    <View style={{ flex: 1 }}>
                      <Txt v="bodyStrong">{t(h.type)}</Txt>
                      <Txt v="small" color={C.soft}>
                        {lang === 'ta' ? cow.nameTa : cow.name} · {h.note}
                      </Txt>
                    </View>
                    <Pill label={t('dueIn', { n })} tone={n <= 7 ? 'gold' : 'sunk'} />
                  </Row>
                </Card>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function ShiftStat({ label, value, sub, pending }: { label: string; value: string; sub: string; pending?: boolean }) {
  return (
    <View style={{ flex: 1, gap: 1 }}>
      <Row gap={6}>
        <Txt v="label" color="#B9DCC8">
          {label}
        </Txt>
        {pending && <Pulse size={8} />}
      </Row>
      <Txt v="num" color={C.white}>
        {value}
      </Txt>
      <Txt v="small" color="#B9DCC8">
        {sub}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { backgroundColor: C.green, paddingHorizontal: 18, paddingBottom: 20, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden', gap: 18 },
  today: { backgroundColor: C.greenDeep, borderRadius: R.xl, padding: 20, overflow: 'hidden' },
  todayRow: { flexDirection: 'row', marginTop: 16, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: R.md, padding: 14, gap: 12 },
  vline: { width: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
  cow: { width: 158, backgroundColor: C.surface, borderRadius: R.lg, padding: 14 },
});
