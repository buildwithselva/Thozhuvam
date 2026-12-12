import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { fmtDay, today } from '@/data/dates';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, rupees } from '@/theme';
import { Btn, Card, Pill, Row, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen, Sheet } from '@/ui/screen';

export default function Payments() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const T = today();
  // Most recent closed cycle
  const closedTo = s.payments.filter((p) => p.to < T).map((p) => p.to).sort().pop();
  const cycle = s.payments.filter((p) => p.to === closedTo);
  const unpaid = cycle.filter((p) => !p.paidOn);
  const totalDue = unpaid.reduce((a, p) => a + p.gross - p.feed, 0);
  const totalAll = cycle.reduce((a, p) => a + p.gross - p.feed, 0);
  const [pick, setPick] = useState<string | null>(null);
  const active = cycle.find((p) => p.id === pick);

  return (
    <Screen title={t('paymentRun')} subtitle={cycle[0] ? `${fmtDay(cycle[0].from, lang)} – ${fmtDay(cycle[0].to, lang)}` : ''}>
      <Animated.View entering={enter(0)}>
        <Card tone="green">
          <Txt v="label" color="#B9DCC8">
            {t('netDue')}
          </Txt>
          <CountUp value={totalDue} format={(n) => rupees(n)} v="numXl" color={C.white} />
          <Txt v="small" color="#B9DCC8">
            {t('paidToFarmers')}: {rupees(totalAll - totalDue)} · {cycle.length - unpaid.length}/{cycle.length}
          </Txt>
        </Card>
      </Animated.View>
      {unpaid.length === 0 && (
        <Animated.View entering={FadeIn}>
          <Card tone="mint">
            <Txt v="title">{t('allPaid')}</Txt>
          </Card>
        </Animated.View>
      )}
      {[...unpaid, ...cycle.filter((p) => p.paidOn)].map((p, i) => {
        const f = s.farmers.find((x) => x.id === p.farmerId)!;
        const net = p.gross - p.feed;
        return (
          <Animated.View key={p.id} entering={enter(Math.min(i, 8) + 1)} layout={LinearTransition.springify()}>
            <Card onPress={!p.paidOn ? () => setPick(p.id) : undefined} style={{ paddingVertical: 14, opacity: p.paidOn ? 0.75 : 1 }}>
              <Row gap={12}>
                <Person name={f.name} size={42} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong" numberOfLines={1}>
                    {lang === 'ta' ? f.nameTa : f.name}
                  </Txt>
                  <Txt v="small" color={C.soft}>
                    {rupees(p.gross)}
                    {p.feed ? ` − ${rupees(p.feed)}` : ''}
                  </Txt>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Txt v="title">{rupees(net)}</Txt>
                  {p.paidOn ? <Pill label={`${t('paid')} · ${p.method}`} tone="mint" icon="check" /> : <Pill label={t('pending')} tone="gold" />}
                </View>
              </Row>
            </Card>
          </Animated.View>
        );
      })}

      <Sheet open={!!active} onClose={() => setPick(null)} title={t('markPaid')}>
        {active && (
          <>
            <Txt v="body" color={C.soft}>
              {lang === 'ta' ? s.farmers.find((x) => x.id === active.farmerId)!.nameTa : s.farmers.find((x) => x.id === active.farmerId)!.name}
            </Txt>
            <Txt v="numLg" style={{ marginVertical: 10 }}>
              {rupees(active.gross - active.feed)}
            </Txt>
            <Row gap={10}>
              {(['Cash', 'UPI'] as const).map((m) => (
                <Btn
                  key={m}
                  label={m === 'Cash' ? t('cash') : t('upi')}
                  icon={m === 'Cash' ? 'cash' : 'qrcode'}
                  kind={m === 'UPI' ? 'primary' : 'light'}
                  onPress={() => {
                    dispatch({ type: 'markPaid', paymentId: active.id, method: m });
                    setPick(null);
                  }}
                  style={{ flex: 1 }}
                />
              ))}
            </Row>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
