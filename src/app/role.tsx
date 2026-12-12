import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useT } from '@/i18n';
import { C, R, shadowLg } from '@/theme';
import { Icon, PressScale, Row, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { enter, Float, Glow } from '@/ui/motion';
import { Screen } from '@/ui/screen';

export default function Role() {
  const { t } = useT();
  return (
    <Screen>
      <Animated.View entering={enter(0)}>
        <Txt v="h1">{t('whoAreYou')}</Txt>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <PressScale onPress={() => router.push({ pathname: '/sign-in', params: { role: 'farmer' } })} style={[styles.card, { backgroundColor: C.green }]} accessibilityLabel={t('iAmFarmer')}>
          <Glow size={240} style={{ right: -80, top: -90 }} />
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Row gap={0}>
              <Float distance={4}>
                <CowAvatar coat={0} size={78} ring={C.greenDeep} />
              </Float>
              <View style={{ marginLeft: -16, marginTop: 26 }}>
                <Float distance={5} ms={3000}>
                  <CowAvatar coat={2} size={60} ring={C.greenDeep} />
                </Float>
              </View>
            </Row>
            <View style={styles.arrow}>
              <Icon name="arrow-right" size={24} color="#241A00" />
            </View>
          </Row>
          <Txt v="h1" color={C.white} style={{ marginTop: 22 }}>
            {t('iAmFarmer')}
          </Txt>
          <Txt v="body" color="#D3EADC">
            {t('iAmFarmerSub')}
          </Txt>
        </PressScale>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <PressScale onPress={() => router.push({ pathname: '/sign-in', params: { role: 'centre' } })} style={[styles.card, { backgroundColor: C.surface }]} accessibilityLabel={t('iAmCentre')}>
          <Glow size={220} color="#FFE08A" style={{ right: -70, top: -80 }} />
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={styles.centreIcon}>
              <Float distance={4}>
                <Icon name="beaker-outline" size={40} color={C.green} />
              </Float>
            </View>
            <View style={[styles.arrow, { backgroundColor: C.green }]}>
              <Icon name="arrow-right" size={24} color={C.white} />
            </View>
          </Row>
          <Txt v="h1" style={{ marginTop: 22 }}>
            {t('iAmCentre')}
          </Txt>
          <Txt v="body" color={C.soft}>
            {t('iAmCentreSub')}
          </Txt>
        </PressScale>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: R.xl, padding: 22, overflow: 'hidden', minHeight: 230, ...(shadowLg as object) },
  arrow: { width: 52, height: 52, borderRadius: 18, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  centreIcon: { width: 78, height: 78, borderRadius: 26, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
});
