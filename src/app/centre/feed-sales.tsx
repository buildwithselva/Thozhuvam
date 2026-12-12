import { useState } from 'react';
import { View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { fmtDay } from '@/data/dates';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, rupees } from '@/theme';
import { Btn, Card, IconBubble, PressScale, Row, Txt } from '@/ui/core';
import { CountUp, enter } from '@/ui/motion';
import { Person } from '@/ui/person';
import { Screen, Sheet, Toast, useToast } from '@/ui/screen';

const PRODUCTS = [
  { item: 'Cattle feed 50 kg', price: 1480 },
  { item: 'Wheat bran 40 kg', price: 1150 },
  { item: 'Mineral mixture 1 kg', price: 160 },
];

export default function FeedSales() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const sales = [...s.feedSales].sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = sales.reduce((a, x) => a + x.amount, 0);
  const [open, setOpen] = useState(false);
  const [farmerId, setFarmerId] = useState(s.farmers[1].id);
  const [prod, setProd] = useState(0);
  const [bags, setBags] = useState(1);
  const { toast, show } = useToast();

  return (
    <Screen title={t('feedSales')} right={<Btn label={t('sellFeed')} icon="plus" kind="gold" onPress={() => setOpen(true)} style={{ minHeight: 46, paddingHorizontal: 14 }} />}>
      <Animated.View entering={enter(0)}>
        <Card tone="gold">
          <Txt v="label" color="#6B5A1A">
            {t('feedBought')}
          </Txt>
          <CountUp value={total} format={(n) => rupees(n)} v="numLg" />
          <Txt v="small" color="#6B5A1A">
            {t('feedDeducted')} · {t('paymentRun')}
          </Txt>
        </Card>
      </Animated.View>
      {sales.map((x, i) => {
        const f = s.farmers.find((y) => y.id === x.farmerId)!;
        return (
          <Animated.View key={x.id} entering={enter(i + 1)} layout={LinearTransition.springify()}>
            <Card style={{ paddingVertical: 14 }}>
              <Row gap={12}>
                <Person name={f.name} size={42} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong">{lang === 'ta' ? f.nameTa : f.name}</Txt>
                  <Txt v="small" color={C.soft}>
                    {x.item} × {x.bags} · {fmtDay(x.date, lang)}
                  </Txt>
                </View>
                <Txt v="title">{rupees(x.amount)}</Txt>
              </Row>
            </Card>
          </Animated.View>
        );
      })}

      <Sheet open={open} onClose={() => setOpen(false)} title={t('sellFeed')}>
        <Txt v="label" color={C.soft} style={{ marginBottom: 8 }}>
          {t('farmers')}
        </Txt>
        <Row gap={8} style={{ flexWrap: 'wrap', marginBottom: 14 }}>
          {s.farmers.slice(0, 8).map((f) => (
            <PressScale key={f.id} onPress={() => setFarmerId(f.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, paddingRight: 10, borderRadius: 14, backgroundColor: farmerId === f.id ? C.green : C.surface }}>
              <Person name={f.name} size={28} />
              <Txt v="label" color={farmerId === f.id ? C.white : C.ink}>
                {f.code}
              </Txt>
            </PressScale>
          ))}
        </Row>
        {PRODUCTS.map((p, i) => (
          <PressScale key={p.item} onPress={() => setProd(i)} style={{ marginBottom: 8 }}>
            <Row gap={12} style={{ padding: 12, borderRadius: 16, backgroundColor: prod === i ? C.mint : C.surface, borderWidth: 2, borderColor: prod === i ? C.green : 'transparent' }}>
              <IconBubble name="sack" size={38} bg={C.goldSoft} color={C.goldDeep} />
              <Txt v="bodyStrong" style={{ flex: 1 }}>
                {p.item}
              </Txt>
              <Txt v="bodyStrong">{rupees(p.price)}</Txt>
            </Row>
          </PressScale>
        ))}
        <Row style={{ justifyContent: 'space-between', marginVertical: 12 }}>
          <Txt v="title">{t('bags')}</Txt>
          <Row gap={12}>
            <Btn label="−" kind="light" onPress={() => setBags((b) => Math.max(1, b - 1))} style={{ minHeight: 46, width: 52, paddingHorizontal: 0 }} />
            <Txt v="numLg" style={{ minWidth: 30, textAlign: 'center' }}>
              {bags}
            </Txt>
            <Btn label="+" kind="light" onPress={() => setBags((b) => b + 1)} style={{ minHeight: 46, width: 52, paddingHorizontal: 0 }} />
          </Row>
        </Row>
        <Btn
          label={`${t('save')} · ${rupees(PRODUCTS[prod].price * bags)}`}
          icon="check"
          big
          onPress={() => {
            dispatch({ type: 'feedSale', farmerId, item: PRODUCTS[prod].item, bags, amount: PRODUCTS[prod].price * bags });
            setOpen(false);
            setBags(1);
            show(t('saved'));
          }}
        />
      </Sheet>
      <Toast text={toast ?? ''} show={!!toast} />
    </Screen>
  );
}
