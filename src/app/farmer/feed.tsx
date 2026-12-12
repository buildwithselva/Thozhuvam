import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { useStore } from '@/data/store';
import type { FeedItem } from '@/data/types';
import { useT, type TKey } from '@/i18n';
import { C, R, rupees } from '@/theme';
import { Btn, haptic, Icon, PressScale, Row, Txt, type IconName } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { enter, SuccessBurst } from '@/ui/motion';
import { NumPad } from '@/ui/numpad';
import { Screen } from '@/ui/screen';

const ITEMS: { k: FeedItem; label: TKey; icon: IconName; preset: number }[] = [
  { k: 'green', label: 'green', icon: 'grass', preset: 40 },
  { k: 'dry', label: 'dryFodder', icon: 'barley', preset: 45 },
  { k: 'feed', label: 'feed', icon: 'sack', preset: 60 },
  { k: 'bran', label: 'bran', icon: 'grain', preset: 35 },
  { k: 'mineral', label: 'mineral', icon: 'shaker-outline', preset: 15 },
];

export default function LogFeed() {
  const { cow: cowParam } = useLocalSearchParams<{ cow?: string }>();
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const cows = s.cows.filter((c) => c.farmerId === s.session.farmerId);
  const [cowId, setCowId] = useState<string | null>(cowParam ?? cows[0]?.id ?? null);
  const [item, setItem] = useState<FeedItem>('green');
  const [cost, setCost] = useState('40');
  const [done, setDone] = useState(0);

  const onKey = (k: string) => setCost((c) => (k === 'del' ? c.slice(0, -1) : k === '.' ? c : c.length < 5 ? (c === '0' ? k : c + k) : c));
  const save = () => {
    haptic('success');
    dispatch({ type: 'feed', cowId, item, qty: 1, cost: Number(cost) || 0 });
    setDone((d) => d + 1);
    setTimeout(() => router.back(), 1100);
  };

  if (done)
    return (
      <View style={styles.done}>
        <SuccessBurst run={done} size={150} />
        <Animated.View entering={FadeIn.delay(250)}>
          <Txt v="h1" style={{ marginTop: 20 }}>
            {t('saved')}
          </Txt>
          <Txt v="body" color={C.soft} style={{ textAlign: 'center' }}>
            {rupees(Number(cost) || 0)} · {t(ITEMS.find((i) => i.k === item)!.label)}
          </Txt>
        </Animated.View>
      </View>
    );

  return (
    <Screen title={t('addFeed')} scroll={false}>
      <View style={{ flex: 1, paddingHorizontal: 18, gap: 14, paddingBottom: 24 }}>
        <Animated.View entering={enter(0)}>
          <Txt v="label" color={C.soft} style={{ marginBottom: 8 }}>
            {t('whichCow')}
          </Txt>
          <Row gap={10}>
            {cows.map((c) => (
              <PressScale key={c.id} onPress={() => setCowId(c.id)} style={{ alignItems: 'center', gap: 4, opacity: cowId === c.id ? 1 : 0.45 }}>
                <CowAvatar coat={c.coat} size={58} ring={cowId === c.id ? C.gold : undefined} />
                <Txt v="small">{lang === 'ta' ? c.nameTa : c.name}</Txt>
              </PressScale>
            ))}
            <PressScale onPress={() => setCowId(null)} style={{ alignItems: 'center', gap: 4, opacity: cowId === null ? 1 : 0.45 }}>
              <View style={[styles.all, cowId === null && { borderColor: C.gold }]}>
                <Icon name="cow" size={28} color={C.green} />
              </View>
              <Txt v="small">{t('allCows')}</Txt>
            </PressScale>
          </Row>
        </Animated.View>

        <Animated.View entering={enter(1)}>
          <Txt v="label" color={C.soft} style={{ marginBottom: 8 }}>
            {t('whatFeed')}
          </Txt>
          <View style={styles.items}>
            {ITEMS.map((it) => {
              const on = item === it.k;
              return (
                <PressScale
                  key={it.k}
                  outerStyle={{ width: '31%', flexGrow: 1 }}
                  onPress={() => {
                    setItem(it.k);
                    setCost(String(it.preset));
                  }}
                  style={[styles.item, on && { backgroundColor: C.green }]}>
                  <Icon name={it.icon} size={26} color={on ? C.gold : C.green} />
                  <Txt v="label" color={on ? C.white : C.ink} style={{ textAlign: 'center' }} numberOfLines={1}>
                    {t(it.label)}
                  </Txt>
                </PressScale>
              );
            })}
          </View>
        </Animated.View>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Txt v="label" color={C.soft}>
            {t('howMuch')}
          </Txt>
          <Animated.View key={cost} entering={ZoomIn.duration(160)}>
            <Txt v="numXl">₹{cost || '0'}</Txt>
          </Animated.View>
        </View>
        <NumPad onKey={onKey} decimal={false} compact />
        <Btn label={t('save')} icon="check" big disabled={!Number(cost)} onPress={save} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  all: { width: 58, height: 58, borderRadius: 24, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  items: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: { backgroundColor: C.surface, borderRadius: R.md, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', gap: 4 },
  done: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
});
