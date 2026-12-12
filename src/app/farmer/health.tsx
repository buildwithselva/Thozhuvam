import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { addDays, daysBetween, fmtDay, fmtDayLong, today } from '@/data/dates';
import { useStore } from '@/data/store';
import type { HealthType } from '@/data/types';
import { useT } from '@/i18n';
import { C, R } from '@/theme';
import { Btn, Card, Icon, Pill, PressScale, Row, Segment, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { HEALTH_ICON } from '@/ui/health';
import { enter } from '@/ui/motion';
import { Screen, Sheet, Toast, useToast } from '@/ui/screen';

export default function Health() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const T = today();
  const cows = s.cows.filter((c) => c.farmerId === s.session.farmerId);
  const [tab, setTab] = useState<'up' | 'past'>('up');
  const [open, setOpen] = useState(false);
  const [cowId, setCowId] = useState(cows[0]?.id ?? '');
  const [kind, setKind] = useState<HealthType>('insemination');
  const [inDays, setInDays] = useState(0);
  const { toast, show } = useToast();

  const all = s.health.filter((h) => cows.some((c) => c.id === h.cowId));
  const list = (tab === 'up' ? all.filter((h) => !h.done).sort((a, b) => (a.date < b.date ? -1 : 1)) : all.filter((h) => h.done).sort((a, b) => (a.date < b.date ? 1 : -1)));

  const save = () => {
    if (!cows.some((c) => c.id === cowId)) {
      setOpen(false);
      router.push('/farmer/add-cow');
      return;
    }
    const date = addDays(T, inDays);
    let note = '';
    if (kind === 'insemination') note = lang === 'ta' ? 'சினை ஊசி' : 'Artificial insemination';
    dispatch({ type: 'health', cowId, kind, date, note });
    if (kind === 'insemination') {
      // Pregnancy check ~60 days later, calving ~280 days later
      dispatch({ type: 'health', cowId, kind: 'pregnancy', date: addDays(date, 60), note: lang === 'ta' ? 'சினைப் பரிசோதனை' : 'Pregnancy check due' });
      dispatch({ type: 'health', cowId, kind: 'calving', date: addDays(date, 280), note: lang === 'ta' ? 'எதிர்பார்க்கும் கன்று ஈனல்' : 'Expected calving' });
    }
    setOpen(false);
    show(t('saved'));
  };

  return (
    <Screen title={t('healthCal')} right={<Btn label="" icon="plus" kind="gold" onPress={() => setOpen(true)} style={{ minHeight: 46, width: 46, paddingHorizontal: 0 }} />}>
      <Segment
        options={[
          { value: 'up', label: t('upcoming') },
          { value: 'past', label: t('done') },
        ]}
        value={tab}
        onChange={setTab}
      />
      {list.map((h, i) => {
        const cow = cows.find((c) => c.id === h.cowId)!;
        const n = daysBetween(T, h.date);
        const soon = !h.done && n <= 7;
        return (
          <Animated.View key={h.id} entering={enter(i)} exiting={FadeOut} layout={LinearTransition.springify()}>
            <Card style={soon && { borderWidth: 1.5, borderColor: '#F1D27A' }}>
              <Row gap={12} style={{ alignItems: 'flex-start' }}>
                <View>
                  <CowAvatar coat={cow.coat} size={52} />
                  <View style={styles.badge}>
                    <Icon name={HEALTH_ICON[h.type]} size={14} color={C.white} />
                  </View>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt v="title">{t(h.type)}</Txt>
                  <Txt v="small" color={C.soft}>
                    {lang === 'ta' ? cow.nameTa : cow.name} · {h.note}
                  </Txt>
                  <Txt v="small" color={C.ink2}>
                    {fmtDayLong(h.date, lang)}
                  </Txt>
                </View>
                {!h.done ? <Pill label={n >= 0 ? t('dueIn', { n }) : t('overdue', { n: -n })} tone={soon ? 'gold' : 'sunk'} /> : <Pill label={t('done')} tone="mint" icon="check" />}
              </Row>
              {!h.done && n <= 7 && (
                <PressScale onPress={() => dispatch({ type: 'healthDone', id: h.id })} style={styles.doneBtn}>
                  <Icon name="check" size={18} color={C.green} />
                  <Txt v="label" color={C.green}>
                    {t('markDone')}
                  </Txt>
                </PressScale>
              )}
            </Card>
          </Animated.View>
        );
      })}

      <Sheet open={open} onClose={() => setOpen(false)} title={t('healthCal')}>
        <Txt v="label" color={C.soft} style={{ marginBottom: 8 }}>
          {t('whichCow')}
        </Txt>
        <Row gap={10} style={{ marginBottom: 14 }}>
          {cows.map((c) => (
            <PressScale key={c.id} onPress={() => setCowId(c.id)} style={{ alignItems: 'center', gap: 4, opacity: cowId === c.id ? 1 : 0.5 }}>
              <CowAvatar coat={c.coat} size={56} ring={cowId === c.id ? C.gold : undefined} />
              <Txt v="small">{lang === 'ta' ? c.nameTa : c.name}</Txt>
            </PressScale>
          ))}
        </Row>
        <Row gap={8} style={{ flexWrap: 'wrap', marginBottom: 14 }}>
          {(Object.keys(HEALTH_ICON) as HealthType[]).map((k) => (
            <PressScale key={k} onPress={() => setKind(k)} style={[styles.chip, kind === k && { backgroundColor: C.green, borderColor: C.green }]}>
              <Icon name={HEALTH_ICON[k]} size={16} color={kind === k ? C.white : C.green} />
              <Txt v="label" color={kind === k ? C.white : C.ink}>
                {t(k)}
              </Txt>
            </PressScale>
          ))}
        </Row>
        <Row gap={8} style={{ marginBottom: 16 }}>
          {[0, 7, 14, 30].map((d) => (
            <PressScale key={d} onPress={() => setInDays(d)} outerStyle={{ flex: 1 }} style={[styles.chip, { justifyContent: 'center' }, inDays === d && { backgroundColor: C.gold, borderColor: C.gold }]}>
              <Txt v="label">{d === 0 ? t('today') : fmtDay(addDays(T, d), lang)}</Txt>
            </PressScale>
          ))}
        </Row>
        {kind === 'insemination' && (
          <Txt v="small" color={C.soft} style={{ marginBottom: 12 }}>
            + {t('pregnancy')} ({fmtDay(addDays(T, inDays + 60), lang)}) · {t('calving')} ({fmtDay(addDays(T, inDays + 280), lang)})
          </Txt>
        )}
        <Btn label={t('save')} icon="check" big onPress={save} />
      </Sheet>
      <Toast text={toast ?? ''} show={!!toast} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', right: -4, bottom: -4, width: 24, height: 24, borderRadius: 9, backgroundColor: C.green, borderWidth: 2, borderColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  doneBtn: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: R.md, backgroundColor: C.mint },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
});
