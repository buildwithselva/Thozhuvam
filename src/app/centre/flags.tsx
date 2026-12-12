import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { fmtDay } from '@/data/dates';
import { useStore } from '@/data/store';
import type { Flag } from '@/data/types';
import { useT } from '@/i18n';
import { C, F, R, rupees } from '@/theme';
import { Btn, Card, Pill, Row, Segment, Txt } from '@/ui/core';
import { enter } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen, Sheet, Toast, useToast } from '@/ui/screen';

export default function FlagsInbox() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const [active, setActive] = useState<Flag | null>(null);
  const [reply, setReply] = useState('');
  const { toast, show } = useToast();
  const list = s.flags.filter((f) => (tab === 'open' ? f.status === 'open' : f.status !== 'open'));

  const answer = (status: 'answered' | 'fixed') => {
    if (!active) return;
    dispatch({ type: 'answerFlag', flagId: active.id, reply: reply.trim() || (lang === 'ta' ? 'சரிபார்த்தோம்.' : 'Checked.'), status });
    setActive(null);
    setReply('');
    show(t('sent'));
  };

  return (
    <Screen title={t('flagsInbox')}>
      <Segment
        options={[
          { value: 'open', label: `${t('open')} · ${s.flags.filter((f) => f.status === 'open').length}` },
          { value: 'closed', label: t('done') },
        ]}
        value={tab}
        onChange={setTab}
      />
      {list.map((f, i) => {
        const farmer = s.farmers.find((x) => x.id === f.farmerId)!;
        const c = s.collections.find((x) => x.id === f.collectionId);
        return (
          <Animated.View key={f.id} entering={enter(i)} layout={LinearTransition.springify()}>
            <Card onPress={f.status === 'open' ? () => setActive(f) : undefined}>
              <Row gap={12}>
                <Person name={farmer.name} size={44} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong">{lang === 'ta' ? farmer.nameTa : farmer.name}</Txt>
                  <Txt v="small" color={C.soft}>
                    {c ? `${fmtDay(c.date, lang)} · ${c.shift === 'AM' ? t('morning') : t('evening')} · ${c.litres.toFixed(1)} L · ${t('fat')} ${c.fat.toFixed(1)} · ${rupees(c.amount)}` : ''}
                  </Txt>
                </View>
                <Pill label={f.status === 'open' ? t('open') : f.status === 'fixed' ? t('statusFixed') : t('statusAnswered')} tone={f.status === 'open' ? 'gold' : 'mint'} />
              </Row>
              <View style={styles.quote}>
                <Txt v="body">“{f.note}”</Txt>
              </View>
              {f.reply && (
                <Txt v="small" color={C.green} style={{ marginTop: 8 }}>
                  ↳ {f.reply}
                </Txt>
              )}
            </Card>
          </Animated.View>
        );
      })}
      {list.length === 0 && (
        <Card tone="mint">
          <Txt v="body">{t('allGood')}</Txt>
        </Card>
      )}

      <Sheet open={!!active} onClose={() => setActive(null)} title={t('reply')}>
        {active && (
          <Txt v="body" color={C.ink2} style={{ marginBottom: 12 }}>
            “{active.note}”
          </Txt>
        )}
        <TextInput value={reply} onChangeText={setReply} placeholder={t('replyPlaceholder')} placeholderTextColor={C.soft} multiline style={styles.input} />
        <Row gap={10} style={{ marginTop: 14 }}>
          <Btn label={t('reply')} icon="reply" kind="light" onPress={() => answer('answered')} style={{ flex: 1 }} />
          <Btn label={t('markFixed')} icon="check" onPress={() => answer('fixed')} style={{ flex: 1.2 }} />
        </Row>
      </Sheet>
      <Toast text={toast ?? ''} show={!!toast} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quote: { marginTop: 12, backgroundColor: C.goldSoft, borderRadius: R.md, padding: 12 },
  input: { minHeight: 90, backgroundColor: C.surface, borderRadius: 16, padding: 14, fontFamily: F.body, fontSize: 16, color: C.ink, textAlignVertical: 'top', borderWidth: 1, borderColor: C.line },
});
