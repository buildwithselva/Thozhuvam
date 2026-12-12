import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { currentShift, fmtDayLong, today } from '@/data/dates';
import { shiftSummary } from '@/data/insights';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, rupees } from '@/theme';
import { Ring } from '@/ui/charts';
import { Btn, Card, Divider, Icon, Pill, PressScale, Row, Txt } from '@/ui/core';
import { CountUp, enter, SuccessBurst } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen, Sheet } from '@/ui/screen';

export default function ShiftBoard() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const T = today();
  const shift = currentShift();
  const key = `${T}|${shift}`;
  const closed = s.closedShifts.includes(key);
  const sum = shiftSummary(s, T, shift);
  const pending = s.farmers.filter((f) => !sum.poured.has(f.id));
  const entries = [...sum.entries].sort((a, b) => (a.time < b.time ? 1 : -1));
  const [confirm, setConfirm] = useState(false);
  const [run, setRun] = useState(0);

  return (
    <Screen title={t('shiftBoard')} subtitle={`${fmtDayLong(T, lang)} · ${shift === 'AM' ? t('morning') : t('evening')}`} back={false}>
      <Animated.View entering={enter(0)}>
        <Card>
          <Row gap={18}>
            <Ring value={sum.poured.size / s.farmers.length} size={124} stroke={13}>
              <CountUp value={sum.poured.size} v="numLg" />
              <Txt v="small" color={C.soft} style={{ marginTop: -4 }}>
                / {s.farmers.length}
              </Txt>
            </Ring>
            <View style={{ flex: 1, gap: 8 }}>
              <Stat label={t('litresCollected')} value={sum.litres} fmt={(n) => `${n.toFixed(1)} L`} />
              <Stat label={t('avgFat')} value={sum.fat} fmt={(n) => n.toFixed(2)} />
              <Stat label={t('amount')} value={sum.amount} fmt={(n) => rupees(n)} />
            </View>
          </Row>
        </Card>
      </Animated.View>

      {pending.length > 0 && !closed && (
        <Animated.View entering={enter(1)}>
          <Card tone="gold">
            <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <Txt v="title">{t('yetToPour')}</Txt>
              <Pill label={String(pending.length)} tone="gold" />
            </Row>
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              {pending.map((f) => (
                <Row key={f.id} gap={6} style={{ backgroundColor: C.surface, borderRadius: 14, paddingVertical: 6, paddingLeft: 6, paddingRight: 10 }}>
                  <Person name={f.name} size={28} />
                  <Txt v="label">
                    {f.code} · {(lang === 'ta' ? f.nameTa : f.name).split(' ')[0]}
                  </Txt>
                </Row>
              ))}
            </Row>
          </Card>
        </Animated.View>
      )}

      {closed ? (
        <Animated.View entering={FadeIn} style={{ alignItems: 'center', gap: 6 }}>
          <SuccessBurst run={run} size={100} />
          <Row gap={6}>
            <Icon name="lock" size={18} color={C.green} />
            <Txt v="title" color={C.green}>
              {t('shiftClosed')}
            </Txt>
          </Row>
        </Animated.View>
      ) : (
        <Animated.View entering={enter(2)}>
          <Btn label={t('closeShift')} icon="lock-outline" kind="primary" big onPress={() => setConfirm(true)} />
        </Animated.View>
      )}

      <Animated.View entering={enter(3)}>
        <Card style={{ paddingVertical: 8 }}>
          <Txt v="title" style={{ marginTop: 8, marginBottom: 4 }}>
            {t('poured')} · {entries.length}
          </Txt>
          {entries.map((c, i) => {
            const f = s.farmers.find((x) => x.id === c.farmerId)!;
            return (
              <View key={c.id}>
                {i > 0 && <Divider />}
                <PressScale onPress={() => router.push(`/centre/farmer/${f.id}`)} scaleTo={0.985} style={{ paddingVertical: 11 }}>
                  <Row gap={12}>
                    <Person name={f.name} size={40} />
                    <View style={{ flex: 1 }}>
                      <Txt v="bodyStrong" numberOfLines={1}>
                        {lang === 'ta' ? f.nameTa : f.name}
                      </Txt>
                      <Txt v="small" color={C.soft}>
                        {f.code} · {c.time} · {t('fat')} {c.fat.toFixed(1)}
                      </Txt>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Txt v="bodyStrong">{c.litres.toFixed(1)} L</Txt>
                      <Txt v="small" color={C.soft}>
                        {rupees(c.amount)}
                      </Txt>
                    </View>
                    {c.locked && <Icon name="lock" size={14} color={C.soft} />}
                  </Row>
                </PressScale>
              </View>
            );
          })}
        </Card>
      </Animated.View>
      <View style={{ height: 90 }} />

      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t('closeShift')}>
        <Row gap={12} style={{ alignItems: 'flex-start', marginBottom: 16 }}>
          <Icon name="lock-alert-outline" size={28} color={C.goldDeep} />
          <Txt v="body" color={C.ink2} style={{ flex: 1 }}>
            {t('closeShiftSub')}
          </Txt>
        </Row>
        <Row gap={10}>
          <Btn label={t('back')} kind="ghost" onPress={() => setConfirm(false)} style={{ flex: 1 }} />
          <Btn
            label={t('closeShift')}
            icon="lock"
            onPress={() => {
              dispatch({ type: 'closeShift', key });
              setConfirm(false);
              setRun((r) => r + 1);
            }}
            style={{ flex: 1.4 }}
          />
        </Row>
      </Sheet>
    </Screen>
  );
}

function Stat({ label, value, fmt }: { label: string; value: number; fmt: (n: number) => string }) {
  return (
    <View>
      <Txt v="small" color={C.soft}>
        {label}
      </Txt>
      <CountUp value={value} format={fmt} v="num" />
    </View>
  );
}
