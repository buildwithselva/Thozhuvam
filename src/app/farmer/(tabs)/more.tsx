import { router } from 'expo-router';
import { Switch, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { fmtDay } from '@/data/dates';
import { CENTRE } from '@/data/seed';
import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C } from '@/theme';
import { Card, Divider, Icon, IconBubble, PressScale, Row, Segment, Txt, type IconName } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { LogoMark } from '@/ui/logo';
import { enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function More() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const me = s.farmers.find((f) => f.id === s.session.farmerId)!;
  const openQ = s.flags.filter((f) => f.farmerId === me.id && f.status === 'open').length;
  return (
    <Screen title={t('more')} back={false}>
      <Animated.View entering={enter(0)}>
        <Card>
          <Row gap={14}>
            <CowAvatar coat={0} size={64} />
            <View style={{ flex: 1 }}>
              <Txt v="h2">{lang === 'ta' ? me.nameTa : me.name}</Txt>
              <Txt v="small" color={C.soft}>
                {t('farmerCode')} {me.code} · {me.village}
              </Txt>
              <Txt v="small" color={C.soft}>
                {t('farmerSince', { d: fmtDay(me.joined, lang) + ' ' + me.joined.slice(0, 4) })}
              </Txt>
            </View>
          </Row>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <Card>
          <Txt v="title" style={{ marginBottom: 10 }}>
            {t('language')}
          </Txt>
          <Segment
            options={[
              { value: 'en', label: 'English' },
              { value: 'ta', label: 'தமிழ்' },
            ]}
            value={s.lang}
            onChange={(v) => dispatch({ type: 'lang', lang: v })}
          />
          <Divider style={{ marginVertical: 14 }} />
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={12}>
              <IconBubble name="volume-high" size={40} />
              <Txt v="bodyStrong">{t('readAloud')}</Txt>
            </Row>
            <Switch value={s.readAloud} onValueChange={(on) => dispatch({ type: 'readAloud', on })} trackColor={{ true: C.green, false: C.line }} thumbColor={C.white} />
          </Row>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <Card style={{ paddingVertical: 6 }}>
          <Item icon="message-reply-text-outline" label={t('queries')} badge={openQ} onPress={() => router.push('/farmer/queries')} />
          <Divider />
          <Item icon="calendar-heart" label={t('healthCal')} onPress={() => router.push('/farmer/health')} />
          <Divider />
          <Item icon="crystal-ball" label={t('forecast')} onPress={() => router.push('/farmer/forecast')} />
          <Divider />
          <Item icon="account-multiple-plus-outline" label={t('family')} sub={t('familySub')} />
        </Card>
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <Card tone="mint">
          <Txt v="label" color={C.soft}>
            {t('myCentre')}
          </Txt>
          <Txt v="h2">{CENTRE.name}</Txt>
          <Txt v="small" color={C.soft}>
            {CENTRE.village} · {t('centreOwner')}: {CENTRE.owner}
          </Txt>
          <PressScale style={{ marginTop: 12, alignSelf: 'flex-start' }}>
            <Row gap={8} style={{ backgroundColor: C.green, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 }}>
              <Icon name="phone" size={18} color={C.white} />
              <Txt v="bodyStrong" color={C.white}>
                {t('callCentre')}
              </Txt>
            </Row>
          </PressScale>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(4)}>
        <Card style={{ paddingVertical: 6 }}>
          <Item
            icon="logout"
            label={t('signOut')}
            danger
            onPress={() => {
              dispatch({ type: 'signOut' });
              router.replace('/');
            }}
          />
        </Card>
      </Animated.View>

      <Row gap={10} style={{ justifyContent: 'center', marginTop: 6 }}>
        <LogoMark size={28} />
        <Txt v="small" color={C.soft}>
          {t('aboutApp')} · {t('version')}
        </Txt>
      </Row>
      <View style={{ height: 90 }} />
    </Screen>
  );
}

function Item({ icon, label, sub, onPress, badge, danger }: { icon: IconName; label: string; sub?: string; onPress?: () => void; badge?: number; danger?: boolean }) {
  return (
    <PressScale onPress={onPress} scaleTo={0.985} style={{ paddingVertical: 12 }}>
      <Row gap={12}>
        <IconBubble name={icon} size={40} bg={danger ? C.redSoft : C.mint} color={danger ? C.red : C.green} />
        <View style={{ flex: 1 }}>
          <Txt v="bodyStrong" color={danger ? C.red : C.ink}>
            {label}
          </Txt>
          {sub && (
            <Txt v="small" color={C.soft}>
              {sub}
            </Txt>
          )}
        </View>
        {!!badge && (
          <View style={{ minWidth: 24, height: 24, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
            <Txt v="label" color="#241A00">
              {badge}
            </Txt>
          </View>
        )}
        {!danger && <Icon name="chevron-right" size={20} color={C.soft} />}
      </Row>
    </PressScale>
  );
}
