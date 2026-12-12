import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { currentShift, today } from '@/data/dates';
import { shiftSummary } from '@/data/insights';
import { CENTRE, rateFor } from '@/data/seed';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, F, R, rupees, shadow } from '@/theme';
import { Btn, haptic, Icon, PressScale, Row, Txt } from '@/ui/core';
import { CountUp, Glow, Pulse, SuccessBurst } from '@/ui/motion';
import { NumPad } from '@/ui/numpad';
import { Person } from '@/ui/person';

type Field = 'code' | 'litres' | 'fat';
const SNF_FROM_ANALYZER = 8.5;

export default function QuickEntry() {
  const insets = useSafeAreaInsets();
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const T = today();
  const shift = currentShift();
  const sum = shiftSummary(s, T, shift);
  const [field, setField] = useState<Field>('code');
  const [vals, setVals] = useState({ code: '', litres: '', fat: '' });
  const [saved, setSaved] = useState<null | { name: string; litres: number; fat: number; amount: number; rate: number }>(null);
  const [run, setRun] = useState(0);

  const farmer = s.farmers.find((f) => f.code === vals.code);
  const already = farmer && sum.poured.has(farmer.id);
  const litres = parseFloat(vals.litres);
  const fat = parseFloat(vals.fat);
  const rate = fat ? rateFor(fat, SNF_FROM_ANALYZER) : 0;
  const amount = litres && rate ? litres * rate : 0;
  const step = field === 'code' ? 1 : field === 'litres' ? 2 : 3;
  const recent = [...sum.entries].sort((a, b) => (a.time < b.time ? 1 : -1)).slice(0, 2);

  const onKey = (k: string) => {
    setVals((v) => {
      const cur = v[field];
      if (k === 'del') return { ...v, [field]: cur.slice(0, -1) };
      if (field === 'code') return cur.length < 4 ? { ...v, code: cur + (k === '.' ? '' : k) } : v;
      if (k === '.' && cur.includes('.')) return v;
      const next = cur + k;
      const [, dec] = next.split('.');
      if (dec && dec.length > 1) return v;
      if (parseFloat(next) > (field === 'fat' ? 9.9 : 99)) return v;
      return { ...v, [field]: next };
    });
  };

  const canNext = field === 'code' ? !!farmer : field === 'litres' ? litres > 0 : fat >= 2 && fat <= 9.9;
  const next = () => {
    haptic('medium');
    if (field === 'code') setField('litres');
    else if (field === 'litres') setField('fat');
    else save();
  };

  const save = () => {
    if (!farmer) return;
    dispatch({ type: 'addCollection', farmerId: farmer.id, litres, fat, snf: SNF_FROM_ANALYZER });
    haptic('success');
    const name = lang === 'ta' ? farmer.nameTa : farmer.name;
    setSaved({ name, litres, fat, amount, rate });
    setRun((r) => r + 1);
    if (s.readAloud) {
      Speech.speak(
        lang === 'ta'
          ? `${name}. ${litres} லிட்டர். கொழுப்பு ${fat}. தொகை ${Math.round(amount)} ரூபாய்.`
          : `${name}. ${litres} litres. Fat ${fat}. Amount ${Math.round(amount)} rupees.`,
        { language: lang === 'ta' ? 'ta-IN' : 'en-IN', rate: 0.95 },
      );
    }
  };

  const reset = () => {
    setSaved(null);
    setVals({ code: '', litres: '', fat: '' });
    setField('code');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <View style={[styles.head, { paddingTop: insets.top + 8 }]}>
        <Glow size={260} style={{ top: -120, right: -80 }} />
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <Txt v="label" color="#B9DCC8">
              {CENTRE.name}
            </Txt>
            <Row gap={8}>
              <Txt v="h2" color={C.white}>
                {shift === 'AM' ? t('morning') : t('evening')} {t('shift').toLowerCase()}
              </Txt>
              <Pulse size={9} />
            </Row>
          </View>
          <Row gap={6} style={styles.sync}>
            <Icon name="cloud-check-outline" size={16} color="#B9DCC8" />
            <Txt v="small" color="#D3EADC">
              {t('synced')}
            </Txt>
          </Row>
        </Row>
        <Row gap={10} style={{ marginTop: 14 }}>
          <HeadStat label={t('poured')} value={sum.poured.size} total={s.farmers.length} />
          <HeadStat label={t('litres')} value={sum.litres} fmt={(n) => n.toFixed(1)} />
          <HeadStat label={t('avgFat')} value={sum.fat} fmt={(n) => n.toFixed(2)} />
        </Row>
      </View>

      {saved ? (
        <View style={[styles.body, { alignItems: 'center', justifyContent: 'center', paddingBottom: insets.bottom + 110 }]}>
          <SuccessBurst run={run} size={140} />
          <Animated.View entering={FadeInDown.delay(200)} style={{ alignItems: 'center', gap: 4, marginTop: 14 }}>
            <Txt v="h1">{t('entrySaved')}</Txt>
            <Txt v="title" color={C.ink2}>
              {saved.name}
            </Txt>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(320)} style={[styles.receipt, shadow]}>
            <Row style={{ justifyContent: 'space-around' }}>
              <Mini label={t('litres')} value={saved.litres.toFixed(1)} />
              <Mini label={t('fat')} value={saved.fat.toFixed(1)} />
              <Mini label={t('rate')} value={rupees(saved.rate, 2)} />
            </Row>
            <View style={{ height: 1, backgroundColor: C.line, marginVertical: 12 }} />
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt v="bodyStrong">{t('amount')}</Txt>
              <Txt v="numLg" color={C.green}>
                {rupees(saved.amount, 2)}
              </Txt>
            </Row>
          </Animated.View>
          <Animated.View entering={FadeIn.delay(450)} style={{ alignSelf: 'stretch', gap: 10, marginTop: 18 }}>
            <Row gap={6} style={{ justifyContent: 'center' }}>
              <Icon name="cellphone-check" size={16} color={C.soft} />
              <Txt v="small" color={C.soft}>
                {t('offlineSaved')}
              </Txt>
            </Row>
            <Btn label={t('newEntry')} icon="account-arrow-right" big onPress={reset} />
          </Animated.View>
        </View>
      ) : (
        <View style={[styles.body, { paddingBottom: insets.bottom + 96 }]}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt v="title">{t('quickEntry')}</Txt>
            <Txt v="label" color={C.soft}>
              {t('step', { n: step })}
            </Txt>
          </Row>

          <Row gap={8}>
            <FieldTile label={t('typeCode')} value={vals.code} active={field === 'code'} onPress={() => setField('code')} done={!!farmer} />
            <FieldTile label={t('typeLitres')} value={vals.litres} suffix="L" active={field === 'litres'} onPress={() => farmer && setField('litres')} done={litres > 0} />
            <FieldTile label={t('typeFat')} value={vals.fat} active={field === 'fat'} onPress={() => litres > 0 && setField('fat')} done={fat >= 2} />
          </Row>

          <View style={styles.preview}>
            {farmer ? (
              <Animated.View key={farmer.id} entering={ZoomIn.springify().damping(14)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <Person name={farmer.name} size={46} />
                <View style={{ flex: 1 }}>
                  <Txt v="title" numberOfLines={1}>
                    {lang === 'ta' ? farmer.nameTa : farmer.name}
                  </Txt>
                  <Txt v="small" color={already ? C.goldDeep : C.soft} numberOfLines={1}>
                    {already ? t('alreadyPoured') : farmer.village}
                  </Txt>
                </View>
                {amount > 0 && (
                  <Animated.View entering={FadeIn}>
                    <Txt v="num" color={C.green}>
                      {rupees(amount)}
                    </Txt>
                    <Txt v="small" color={C.soft} style={{ textAlign: 'right' }}>
                      {rupees(rate, 2)}/L
                    </Txt>
                  </Animated.View>
                )}
              </Animated.View>
            ) : (
              <Row gap={10}>
                <Icon name="account-search-outline" size={24} color={C.soft} />
                <Txt v="body" color={vals.code.length >= 4 ? C.red : C.soft}>
                  {vals.code.length >= 4 ? t('unknownFarmer') : t('typeCodeHint')}
                </Txt>
              </Row>
            )}
          </View>

          <View style={{ flex: 1, justifyContent: 'center', overflow: 'hidden' }}>
            {!farmer && (
              <Animated.View entering={FadeIn} style={{ gap: 6 }}>
                <Txt v="label" color={C.soft}>
                  {t('recent')}
                </Txt>
                {recent.map((c) => {
                  const f = s.farmers.find((x) => x.id === c.farmerId)!;
                  return (
                    <Row key={c.id} gap={10}>
                      <Txt v="label" color={C.soft} style={{ width: 44 }}>
                        {c.time}
                      </Txt>
                      <Txt v="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>
                        {f.code} · {lang === 'ta' ? f.nameTa : f.name}
                      </Txt>
                      <Txt v="label">
                        {c.litres.toFixed(1)} L · {c.fat.toFixed(1)}
                      </Txt>
                    </Row>
                  );
                })}
              </Animated.View>
            )}
          </View>
          <NumPad onKey={onKey} decimal={field !== 'code'} compact />
          <Btn label={field === 'fat' ? t('saveEntry') : t('next')} icon={field === 'fat' ? 'check' : 'arrow-right'} kind={field === 'fat' ? 'gold' : 'primary'} big disabled={!canNext} onPress={next} />
        </View>
      )}
    </View>
  );
}

function HeadStat({ label, value, total, fmt = (n: number) => String(Math.round(n)) }: { label: string; value: number; total?: number; fmt?: (n: number) => string }) {
  return (
    <View style={styles.headStat}>
      <Txt v="small" color="#B9DCC8">
        {label}
      </Txt>
      <Row gap={2} style={{ alignItems: 'flex-end' }}>
        <CountUp value={value} format={fmt} v="num" color={C.white} />
        {total !== undefined && (
          <Txt v="label" color="#9CC7AF" style={{ marginBottom: 2 }}>
            /{total}
          </Txt>
        )}
      </Row>
    </View>
  );
}

function FieldTile({ label, value, suffix, active, onPress, done }: { label: string; value: string; suffix?: string; active: boolean; onPress: () => void; done: boolean }) {
  return (
    <PressScale onPress={onPress} outerStyle={{ flex: 1 }} style={[styles.tile, active && styles.tileOn]} accessibilityLabel={label}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt v="small" color={active ? C.greenDeep : C.soft} numberOfLines={1} style={{ flex: 1 }}>
          {label}
        </Txt>
        {done && !active && <Icon name="check-circle" size={16} color={C.green} />}
      </Row>
      <Txt v="numLg" style={{ fontSize: 30, lineHeight: 36 }} color={value ? C.ink : C.line}>
        {value || '–'}
        {value && suffix ? <Txt v="label" color={C.soft}> {suffix}</Txt> : null}
      </Txt>
      {active && <Animated.View entering={FadeIn} style={styles.caret} />}
    </PressScale>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Txt v="small" color={C.soft}>
        {label}
      </Txt>
      <Txt v="title" style={{ fontFamily: F.head }}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { backgroundColor: C.green, paddingHorizontal: 18, paddingBottom: 18, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden' },
  sync: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: R.pill },
  headStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.09)', borderRadius: R.md, paddingHorizontal: 12, paddingVertical: 8 },
  body: { flex: 1, paddingHorizontal: 18, paddingTop: 14, gap: 12 },
  tile: { backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 2, borderColor: 'transparent', minHeight: 86 },
  tileOn: { borderColor: C.gold, backgroundColor: C.goldSoft },
  caret: { position: 'absolute', left: 12, right: 12, bottom: 8, height: 3, borderRadius: 2, backgroundColor: C.gold },
  preview: { backgroundColor: C.surface, borderRadius: R.lg, padding: 14, minHeight: 74, justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  receipt: { backgroundColor: C.surface, borderRadius: R.lg, padding: 18, alignSelf: 'stretch', marginTop: 18 },
});

