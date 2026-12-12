import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { rateFor } from '@/data/seed';
import { useT } from '@/i18n';
import { C, F, R, rupees } from '@/theme';
import { Card, PressScale, Row, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

const FATS = [3.5, 3.8, 4.0, 4.2, 4.5, 4.8, 5.0];
const SNFS = [8.0, 8.2, 8.4, 8.5, 8.7, 9.0];

export default function Rates() {
  const { t } = useT();
  const [pick, setPick] = useState({ fat: 4.2, snf: 8.5 });
  const all = FATS.flatMap((f) => SNFS.map((s) => rateFor(f, s)));
  const min = Math.min(...all);
  const max = Math.max(...all);
  return (
    <Screen title={t('rateChart')} subtitle="Cow milk · fat × SNF">
      <Animated.View entering={enter(0)}>
        <Card tone="green">
          <Txt v="label" color="#B9DCC8">
            {t('fat')} {pick.fat.toFixed(1)} · {t('snf')} {pick.snf.toFixed(1)}
          </Txt>
          <CountUp value={rateFor(pick.fat, pick.snf)} format={(n) => rupees(n, 2) + ' / L'} v="numLg" color={C.white} ms={400} />
        </Card>
      </Animated.View>
      <Animated.View entering={enter(1)}>
        <Card style={{ padding: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <Row gap={4}>
                <View style={[styles.cell, styles.head]}>
                  <Txt v="small" color={C.soft}>
                    {t('fat')} \ {t('snf')}
                  </Txt>
                </View>
                {SNFS.map((s) => (
                  <View key={s} style={[styles.cell, styles.head]}>
                    <Txt v="label">{s.toFixed(1)}</Txt>
                  </View>
                ))}
              </Row>
              {FATS.map((f) => (
                <Row key={f} gap={4} style={{ marginTop: 4 }}>
                  <View style={[styles.cell, styles.head]}>
                    <Txt v="label">{f.toFixed(1)}</Txt>
                  </View>
                  {SNFS.map((s) => {
                    const r = rateFor(f, s);
                    const k = (r - min) / (max - min);
                    const on = pick.fat === f && pick.snf === s;
                    return (
                      <PressScale key={s} onPress={() => setPick({ fat: f, snf: s })} scaleTo={0.9} style={[styles.cell, { backgroundColor: `rgba(23,96,63,${0.08 + k * 0.62})` }, on && { borderWidth: 2.5, borderColor: C.gold }]}>
                        <Txt v="label" color={k > 0.55 ? C.white : C.ink} style={{ fontFamily: F.head }}>
                          {r.toFixed(1)}
                        </Txt>
                      </PressScale>
                    );
                  })}
                </Row>
              ))}
            </View>
          </ScrollView>
        </Card>
      </Animated.View>
      <Txt v="small" color={C.soft} style={{ paddingHorizontal: 4 }}>
        Rate = ₹24 + ₹7 per 1.0 fat above 3.0 + ₹5 per 1.0 SNF above 8.0. Set by the dairy; editable when the backend is connected.
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cell: { width: 58, height: 46, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center' },
  head: { backgroundColor: C.sunk },
});
