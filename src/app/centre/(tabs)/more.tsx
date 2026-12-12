import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { atRisk } from '@/data/insights';
import { CENTRE } from '@/data/seed';
import { useStore } from '@/data/store';
import { useT, type TKey } from '@/i18n';
import { C, R, shadow } from '@/theme';
import { Card, Divider, Icon, IconBubble, PressScale, Row, Segment, Txt, type IconName } from '@/ui/core';
import { LogoMark } from '@/ui/logo';
import { enter } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function CentreMore() {
  const { s, dispatch } = useStore();
  const { t } = useT();
  const openFlags = s.flags.filter((f) => f.status === 'open').length;
  const risk = atRisk(s).length;
  const tools: { key: TKey; icon: IconName; href: string; badge?: number; tone?: 'gold' | 'red' }[] = [
    { key: 'flagsInbox', icon: 'message-reply-text-outline', href: '/centre/flags', badge: openFlags, tone: 'gold' },
    { key: 'atRisk', icon: 'account-alert-outline', href: '/centre/risk', badge: risk, tone: 'red' },
    { key: 'paymentRun', icon: 'cash-multiple', href: '/centre/payments' },
    { key: 'rateChart', icon: 'table-large', href: '/centre/rates' },
    { key: 'feedSales', icon: 'sack', href: '/centre/feed-sales' },
    { key: 'dispatch', icon: 'truck-delivery-outline', href: '/centre/dispatch' },
    { key: 'reports', icon: 'chart-box-outline', href: '/centre/reports' },
  ];

  return (
    <Screen title={t('more')} back={false}>
      <Animated.View entering={enter(0)}>
        <Card tone="green" style={{ overflow: 'hidden' }}>
          <Row gap={14}>
            <LogoMark size={54} bg={C.greenDeep} />
            <View style={{ flex: 1 }}>
              <Txt v="h2" color={C.white}>
                {CENTRE.name}
              </Txt>
              <Txt v="small" color="#B9DCC8">
                {CENTRE.village} · {t('centreOwner')}: {CENTRE.owner}
              </Txt>
            </View>
          </Row>
        </Card>
      </Animated.View>

      <View style={styles.grid}>
        {tools.map((tool, i) => (
          <Animated.View key={tool.key} entering={enter(i + 1)} style={{ width: '48%', flexGrow: 1 }}>
            <PressScale onPress={() => router.push(tool.href as never)} style={[styles.tool, shadow]}>
              <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <IconBubble name={tool.icon} bg={tool.tone === 'red' ? C.redSoft : tool.tone === 'gold' ? C.goldSoft : C.mint} color={tool.tone === 'red' ? C.red : tool.tone === 'gold' ? C.goldDeep : C.green} />
                {!!tool.badge && (
                  <View style={[styles.badge, { backgroundColor: tool.tone === 'red' ? C.red : C.gold }]}>
                    <Txt v="label" color={tool.tone === 'red' ? C.white : '#241A00'}>
                      {tool.badge}
                    </Txt>
                  </View>
                )}
              </Row>
              <Txt v="title" style={{ marginTop: 12 }}>
                {t(tool.key)}
              </Txt>
            </PressScale>
          </Animated.View>
        ))}
      </View>

      <Animated.View entering={enter(9)}>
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
          <PressScale
            onPress={() => {
              dispatch({ type: 'signOut' });
              router.replace('/');
            }}>
            <Row gap={12}>
              <IconBubble name="logout" size={40} bg={C.redSoft} color={C.red} />
              <Txt v="bodyStrong" color={C.red}>
                {t('signOut')}
              </Txt>
            </Row>
          </PressScale>
        </Card>
      </Animated.View>
      <Row gap={6} style={{ justifyContent: 'center' }}>
        <Icon name="information-outline" size={14} color={C.soft} />
        <Txt v="small" color={C.soft}>
          {t('version')}
        </Txt>
      </Row>
      <View style={{ height: 90 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tool: { backgroundColor: C.surface, borderRadius: R.lg, padding: 16, minHeight: 120 },
  badge: { minWidth: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7 },
});
