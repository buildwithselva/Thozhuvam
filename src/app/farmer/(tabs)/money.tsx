import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { fmtDay, iso, monthName, parse, today, weekdayShort } from '@/data/dates';
import { currentCycle, dayTotals, farmerCollections, monthTotals } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R, rupees } from '@/theme';
import { Card, Divider, Icon, IconBubble, Pill, PressScale, Row, Segment, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function Money() {
  const { t } = useT();
  const [tab, setTab] = useState<'book' | 'cal'>('book');
  return (
    <Screen title={t('money')} back={false}>
      <Segment
        options={[
          { value: 'book', label: t('passbook') },
          { value: 'cal', label: t('calendar') },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'book' ? <Passbook /> : <MoneyCalendar />}
      <View style={{ height: 90 }} />
    </Screen>
  );
}

function Passbook() {
  const { s } = useStore();
  const { t, lang } = useT();
  const id = s.session.farmerId;
  const cur = currentCycle(s, id);
  const past = s.payments.filter((p) => p.farmerId === id && p.to < today()).reverse();
  const sales = s.feedSales.filter((x) => x.farmerId === id).sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <>
      <Animated.View entering={enter(0)}>
        <Card tone="green" style={{ overflow: 'hidden' }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt v="label" color="#B9DCC8">
              {t('thisCycle')} · {fmtDay(cur.from, lang)} – {fmtDay(cur.to, lang)}
            </Txt>
            <Pill label={t('due', { d: fmtDay(cur.payDay, lang) })} tone="gold" />
          </Row>
          <Txt v="small" color="#B9DCC8" style={{ marginTop: 10 }}>
            {t('youGet')}
          </Txt>
          <CountUp value={cur.net} format={(n) => rupees(n)} v="numXl" color={C.white} />
          <View style={styles.breakdown}>
            <Line label={t('milkIncome')} value={rupees(cur.gross)} sub={`${cur.litres.toFixed(1)} L`} />
            <Line label={t('feedDeducted')} value={'− ' + rupees(cur.feed)} gold />
          </View>
        </Card>
      </Animated.View>

      {sales.length > 0 && (
        <Animated.View entering={enter(1)}>
          <Card>
            <Txt v="title" style={{ marginBottom: 8 }}>
              {t('feedBought')}
            </Txt>
            {sales.slice(0, 3).map((x, i) => (
              <View key={x.id}>
                {i > 0 && <Divider style={{ marginVertical: 10 }} />}
                <Row gap={12}>
                  <IconBubble name="sack" bg={C.goldSoft} color={C.goldDeep} size={40} />
                  <View style={{ flex: 1 }}>
                    <Txt v="bodyStrong">{x.item}</Txt>
                    <Txt v="small" color={C.soft}>
                      {fmtDay(x.date, lang)} · {x.bags} × {rupees(x.amount / x.bags)}
                    </Txt>
                  </View>
                  <Txt v="num" style={{ fontSize: 18 }}>
                    {rupees(x.amount)}
                  </Txt>
                </Row>
              </View>
            ))}
          </Card>
        </Animated.View>
      )}

      {past.map((p, i) => {
        const net = p.gross - p.feed;
        return (
          <Animated.View key={p.id} entering={enter(i + 2)}>
            <Card>
              <Row gap={12}>
                <IconBubble name={p.paidOn ? 'check-circle' : 'clock-outline'} bg={p.paidOn ? C.mint : C.goldSoft} color={p.paidOn ? C.green : C.goldDeep} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong">
                    {fmtDay(p.from, lang)} – {fmtDay(p.to, lang)}
                  </Txt>
                  <Txt v="small" color={C.soft}>
                    {p.paidOn ? `${t('payOn', { d: fmtDay(p.paidOn, lang) })} · ${p.method}` : t('pending')}
                    {p.feed ? ` · ${t('feedDeducted')} ${rupees(p.feed)}` : ''}
                  </Txt>
                </View>
                <Txt v="num" style={{ fontSize: 19 }}>
                  {rupees(net)}
                </Txt>
              </Row>
            </Card>
          </Animated.View>
        );
      })}
    </>
  );
}

function Line({ label, value, sub, gold }: { label: string; value: string; sub?: string; gold?: boolean }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <View>
        <Txt v="label" color="#D3EADC">
          {label}
        </Txt>
        {sub && (
          <Txt v="small" color="#9CC7AF">
            {sub}
          </Txt>
        )}
      </View>
      <Txt v="num" color={gold ? C.gold : C.white} style={{ fontSize: 19 }}>
        {value}
      </Txt>
    </Row>
  );
}

function MoneyCalendar() {
  const { s } = useStore();
  const { t, lang } = useT();
  const cs = useMemo(() => farmerCollections(s, s.session.farmerId), [s]);
  const T = today();
  const now = parse(T);
  const [offset, setOffset] = useState(0);
  const base = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y = base.getFullYear();
  const m = base.getMonth();
  const daysIn = new Date(y, m + 1, 0).getDate();
  const firstDow = base.getDay();
  const mt = monthTotals(cs, y, m);
  const [sel, setSel] = useState<string | null>(T);
  const cells: (string | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: daysIn }, (_, i) => iso(new Date(y, m, i + 1)))];
  const amounts = cells.map((d) => (d ? dayTotals(cs, d).amount : 0));
  const max = Math.max(...amounts, 1);
  const selTot = sel ? dayTotals(cs, sel) : null;

  return (
    <>
      <Animated.View entering={enter(0)}>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <PressScale onPress={() => setOffset((o) => o - 1)} style={styles.nav} accessibilityLabel="Previous month">
              <Icon name="chevron-left" size={24} />
            </PressScale>
            <View style={{ alignItems: 'center' }}>
              <Txt v="h2">
                {monthName(m, lang)} {y}
              </Txt>
              <Txt v="small" color={C.soft}>
                {rupees(mt.amount)} · {mt.litres.toFixed(0)} L
              </Txt>
            </View>
            <PressScale onPress={() => setOffset((o) => Math.min(0, o + 1))} style={[styles.nav, offset === 0 && { opacity: 0.3 }]} accessibilityLabel="Next month">
              <Icon name="chevron-right" size={24} />
            </PressScale>
          </Row>
          <View style={styles.grid}>
            {Array.from({ length: 7 }, (_, i) => (
              <Txt key={'h' + i} v="small" color={C.soft} style={styles.dow}>
                {weekdayShort(i, lang)}
              </Txt>
            ))}
            {cells.map((d, i) => {
              if (!d) return <View key={i} style={styles.cell} />;
              const a = amounts[i];
              const k = a / max;
              const future = d > T;
              const on = sel === d;
              return (
                <PressScale key={d} onPress={() => !future && setSel(d)} outerStyle={styles.cell} style={{ flex: 1 }} scaleTo={0.9} accessibilityLabel={fmtDay(d, lang)}>
                  <View
                    style={[
                      styles.day,
                      { backgroundColor: a ? `rgba(23,96,63,${0.12 + k * 0.7})` : future ? 'transparent' : C.sunk },
                      on && { borderWidth: 2.5, borderColor: C.gold },
                      d === T && !on && { borderWidth: 2, borderColor: C.green },
                    ]}>
                    <Txt v="label" color={k > 0.55 ? C.white : future ? C.line : C.ink}>
                      {parse(d).getDate()}
                    </Txt>
                  </View>
                </PressScale>
              );
            })}
          </View>
          <Txt v="small" color={C.soft} style={{ textAlign: 'center', marginTop: 8 }}>
            {t('tapDay')}
          </Txt>
        </Card>
      </Animated.View>

      {sel && selTot && (
        <Animated.View key={sel} entering={FadeIn.duration(300)}>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt v="title">{fmtDay(sel, lang)}</Txt>
              <Txt v="num">{rupees(selTot.amount)}</Txt>
            </Row>
            {[selTot.am, selTot.pm].map((c, i) => (
              <View key={i}>
                <Divider style={{ marginVertical: 10 }} />
                <PressScale onPress={() => c && router.push(`/farmer/shift/${c.id}`)} disabled={!c}>
                  <Row gap={12}>
                    <IconBubble name={i === 0 ? 'weather-sunset-up' : 'weather-sunset-down'} bg={i === 0 ? C.goldSoft : C.sky} color={i === 0 ? C.goldDeep : '#2C6E8F'} size={40} />
                    <View style={{ flex: 1 }}>
                      <Txt v="bodyStrong">{i === 0 ? t('morning') : t('evening')}</Txt>
                      <Txt v="small" color={C.soft}>
                        {c ? `${c.litres.toFixed(1)} L · ${t('fat')} ${c.fat.toFixed(1)} · ${t('snf')} ${c.snf.toFixed(1)}` : t('notPoured')}
                      </Txt>
                    </View>
                    {c && (
                      <Row gap={4}>
                        <Txt v="bodyStrong">{rupees(c.amount)}</Txt>
                        <Icon name="chevron-right" size={20} color={C.soft} />
                      </Row>
                    )}
                  </Row>
                </PressScale>
              </View>
            ))}
          </Card>
        </Animated.View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  breakdown: { marginTop: 14, gap: 10, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: R.md, padding: 14 },
  nav: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.sunk, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
  dow: { width: `${100 / 7}%`, textAlign: 'center', marginBottom: 6 },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  day: { flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
