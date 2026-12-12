import { router } from 'expo-router';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { fmtDay } from '@/data/dates';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C } from '@/theme';
import { Card, Icon, IconBubble, Pill, Row, Txt } from '@/ui/core';
import { enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function Queries() {
  const { s } = useStore();
  const { t, lang } = useT();
  const mine = s.flags.filter((f) => f.farmerId === s.session.farmerId);
  return (
    <Screen title={t('queries')}>
      {mine.length === 0 && (
        <Card tone="mint">
          <Row gap={12}>
            <IconBubble name="check-decagram" bg={C.surface} />
            <Txt v="body" style={{ flex: 1 }}>
              {t('allGood')}
            </Txt>
          </Row>
        </Card>
      )}
      {mine.map((f, i) => {
        const c = s.collections.find((x) => x.id === f.collectionId);
        return (
          <Animated.View key={f.id} entering={enter(i)}>
            <Card onPress={() => c && router.push(`/farmer/shift/${c.id}`)}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt v="label" color={C.soft}>
                  {c ? `${fmtDay(c.date, lang)} · ${c.shift === 'AM' ? t('morning') : t('evening')}` : ''}
                </Txt>
                <Pill label={f.status === 'open' ? t('statusOpen') : f.status === 'fixed' ? t('statusFixed') : t('statusAnswered')} tone={f.status === 'open' ? 'gold' : 'mint'} />
              </Row>
              <Txt v="bodyStrong" style={{ marginTop: 6 }}>
                {f.note}
              </Txt>
              {f.reply && (
                <Row gap={8} style={{ marginTop: 8, alignItems: 'flex-start' }}>
                  <Icon name="reply" size={18} color={C.green} />
                  <View style={{ flex: 1 }}>
                    <Txt v="body" color={C.ink2}>
                      {f.reply}
                    </Txt>
                  </View>
                </Row>
              )}
            </Card>
          </Animated.View>
        );
      })}
    </Screen>
  );
}
