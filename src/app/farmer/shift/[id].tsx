import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { fmtDayLong } from '@/data/dates';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, F, R, rupees, shadowLg } from '@/theme';
import { Btn, Card, Icon, IconBubble, Pill, PressScale, Row, Txt } from '@/ui/core';
import { CountUp, enter, MilkWave, SuccessBurst } from '@/ui/motion';
import { Screen, Sheet, SpeakButton, Toast, useToast } from '@/ui/screen';

export default function ShiftDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const c = s.collections.find((x) => x.id === id);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [burst, setBurst] = useState(0);
  const { toast, show } = useToast();
  if (!c) return <Screen title={t('shiftDetail')}><Txt>—</Txt></Screen>;
  const edits = s.edits.filter((e) => e.collectionId === c.id);
  const flags = s.flags.filter((f) => f.collectionId === c.id);
  const am = c.shift === 'AM';
  const fieldName = (f: string) => (f === 'fat' ? t('fat') : f === 'snf' ? t('snf') : t('litres'));
  const speech =
    lang === 'ta'
      ? `${am ? 'காலை' : 'மாலை'}. ${c.litres} லிட்டர். கொழுப்பு ${c.fat}. விலை ${c.rate} ரூபாய். மொத்தம் ${Math.round(c.amount)} ரூபாய்.`
      : `${am ? 'Morning' : 'Evening'}. ${c.litres} litres. Fat ${c.fat}. Rate ${c.rate} rupees. Total ${Math.round(c.amount)} rupees.`;

  const send = () => {
    dispatch({ type: 'flag', collectionId: c.id, note: note.trim() });
    setOpen(false);
    setNote('');
    setBurst((b) => b + 1);
    show(t('sent'));
  };

  return (
    <Screen title={t('shiftDetail')} subtitle={fmtDayLong(c.date, lang)} right={<SpeakButton text={speech} />}>
      {/* Slip */}
      <Animated.View entering={enter(0)} style={[styles.slip, shadowLg]}>
        <View style={styles.slipTop}>
          <MilkWave level={0.5} height={90} />
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={10}>
              <IconBubble name={am ? 'weather-sunset-up' : 'weather-sunset-down'} bg="rgba(255,255,255,0.14)" color={C.gold} size={40} />
              <Txt v="title" color={C.white}>
                {am ? t('morning') : t('evening')}
              </Txt>
            </Row>
            <Pill label={c.locked ? t('locked') : t('openShift')} tone={c.locked ? 'mint' : 'gold'} icon={c.locked ? 'lock' : 'lock-open-variant'} />
          </Row>
          <CountUp value={c.amount} format={(n) => rupees(n, 2)} v="numXl" color={C.white} style={{ marginTop: 14 }} />
        </View>
        <Svg width="100%" height={12} viewBox="0 0 300 12" preserveAspectRatio="none">
          <Path d={'M0 0 H300 V2 ' + Array.from({ length: 25 }, (_, i) => `L${300 - i * 12 - 6} 12 L${300 - (i + 1) * 12} 2`).join(' ') + ' Z'} fill={C.greenDeep} />
        </Svg>
        <View style={{ padding: 20, paddingTop: 10, gap: 12 }}>
          <SlipRow label={t('litres')} value={`${c.litres.toFixed(1)} L`} big />
          <SlipRow label={`${t('fat')} %`} value={c.fat.toFixed(1)} edited={edits.some((e) => e.field === 'fat')} />
          <SlipRow label={`${t('snf')} %`} value={c.snf.toFixed(1)} />
          <SlipRow label={t('rate')} value={`${rupees(c.rate, 2)} / L`} />
          <View style={styles.dash} />
          <SlipRow label={t('amount')} value={rupees(c.amount, 2)} big />
          <Row gap={6}>
            <Icon name="account-check-outline" size={16} color={C.soft} />
            <Txt v="small" color={C.soft}>
              {t('enteredBy', { name: c.by, time: c.time })}
            </Txt>
          </Row>
        </View>
      </Animated.View>

      {/* Edit history */}
      <Animated.View entering={enter(1)}>
        <Card>
          <Row gap={8} style={{ marginBottom: 10 }}>
            <Icon name="history" size={20} color={C.green} />
            <Txt v="title">{t('editHistory')}</Txt>
          </Row>
          {edits.length === 0 ? (
            <Row gap={10}>
              <Icon name="check-decagram" size={20} color={C.green} />
              <Txt v="body" color={C.soft} style={{ flex: 1 }}>
                {t('noEdits')}
              </Txt>
            </Row>
          ) : (
            edits.map((e) => (
              <View key={e.id} style={styles.edit}>
                <View style={styles.editDot} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="bodyStrong">{t('changedFrom', { field: fieldName(e.field), from: e.from.toFixed(1), to: e.to.toFixed(1) })}</Txt>
                  <Txt v="small" color={C.soft}>
                    {t('reason')}: {e.reason}
                  </Txt>
                  <Txt v="small" color={C.soft}>
                    {e.by} · {e.at.slice(11)} · {fmtDayLong(e.at.slice(0, 10), lang)}
                  </Txt>
                </View>
              </View>
            ))
          )}
        </Card>
      </Animated.View>

      {/* Queries */}
      {flags.map((f, i) => (
        <Animated.View key={f.id} entering={enter(2 + i)}>
          <Card>
            <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <Txt v="title">{t('yourQuery')}</Txt>
              <Pill label={f.status === 'open' ? t('statusOpen') : f.status === 'fixed' ? t('statusFixed') : t('statusAnswered')} tone={f.status === 'open' ? 'gold' : 'mint'} />
            </Row>
            <View style={[styles.bubble, styles.mine]}>
              <Txt v="body" color={C.white}>
                {f.note}
              </Txt>
              <Txt v="small" color="#B9DCC8" style={{ textAlign: 'right' }}>
                {f.at.slice(11)}
              </Txt>
            </View>
            {f.reply && (
              <Animated.View entering={FadeIn.delay(300)} style={[styles.bubble, styles.theirs]}>
                <Txt v="label" color={C.green}>
                  {t('centreReply')}
                </Txt>
                <Txt v="body">{f.reply}</Txt>
              </Animated.View>
            )}
          </Card>
        </Animated.View>
      ))}

      {burst > 0 && (
        <View style={{ alignItems: 'center' }}>
          <SuccessBurst run={burst} size={90} />
        </View>
      )}

      <Animated.View entering={enter(3)}>
        <Btn label={t('looksWrong')} icon="flag-outline" kind="ghost" onPress={() => setOpen(true)} />
      </Animated.View>

      <Sheet open={open} onClose={() => setOpen(false)} title={t('looksWrong')}>
        <Txt v="body" color={C.soft} style={{ marginBottom: 12 }}>
          {t('looksWrongSub')}
        </Txt>
        <Row gap={8} style={{ flexWrap: 'wrap', marginBottom: 12 }}>
          {(['quick1', 'quick2', 'quick3'] as const).map((k) => (
            <PressScale key={k} onPress={() => setNote(t(k))} style={[styles.chip, note === t(k) && { backgroundColor: C.green }]}>
              <Txt v="label" color={note === t(k) ? C.white : C.ink}>
                {t(k)}
              </Txt>
            </PressScale>
          ))}
        </Row>
        <TextInput value={note} onChangeText={setNote} placeholder={t('looksWrongSub')} placeholderTextColor={C.soft} multiline style={styles.input} />
        <Btn label={t('sendToCentre')} icon="send" big disabled={!note.trim()} onPress={send} style={{ marginTop: 14 }} />
      </Sheet>
      <Toast text={toast ?? ''} show={!!toast} />
    </Screen>
  );
}

function SlipRow({ label, value, big, edited }: { label: string; value: string; big?: boolean; edited?: boolean }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Row gap={6}>
        <Txt v={big ? 'bodyStrong' : 'body'} color={big ? C.ink : C.ink2}>
          {label}
        </Txt>
        {edited && <Pill label="edited" tone="gold" icon="pencil" />}
      </Row>
      <Txt v={big ? 'num' : 'title'} style={!big && { fontFamily: F.head }}>
        {value}
      </Txt>
    </Row>
  );
}

const styles = StyleSheet.create({
  slip: { backgroundColor: C.surface, borderRadius: R.xl, overflow: 'hidden' },
  slipTop: { backgroundColor: C.greenDeep, padding: 20, paddingBottom: 18, overflow: 'hidden' },
  dash: { borderBottomWidth: 1.5, borderColor: C.line, borderStyle: 'dashed' },
  edit: { flexDirection: 'row', gap: 12, paddingLeft: 4 },
  editDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.gold, marginTop: 6 },
  bubble: { borderRadius: 18, padding: 12, maxWidth: '88%', gap: 2 },
  mine: { backgroundColor: C.green, alignSelf: 'flex-end', borderBottomRightRadius: 6 },
  theirs: { backgroundColor: C.mintSoft, alignSelf: 'flex-start', borderBottomLeftRadius: 6, marginTop: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  input: { minHeight: 90, backgroundColor: C.surface, borderRadius: 16, padding: 14, fontFamily: F.body, fontSize: 16, color: C.ink, textAlignVertical: 'top', borderWidth: 1, borderColor: C.line },
});
