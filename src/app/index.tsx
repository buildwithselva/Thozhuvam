import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/data/store';
import type { Lang } from '@/data/types';
import { useT } from '@/i18n';
import { C, F, R, shadow } from '@/theme';
import { Btn, Icon, IconBubble, PressScale, Row, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { LogoMark } from '@/ui/logo';
import { Float, Glow, MilkWave } from '@/ui/motion';

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { s, dispatch } = useStore();
  const { t } = useT();
  const langs: { v: Lang; title: string; sub: string }[] = [
    { v: 'en', title: 'English', sub: 'Default' },
    { v: 'ta', title: 'தமிழ்', sub: 'Tamil' },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <View style={[styles.hero, { paddingTop: insets.top + 24 }]}>
        <Glow size={340} style={{ top: -120, right: -120 }} />
        <Glow size={260} color="#7FD3A4" style={{ bottom: 40, left: -130 }} />
        <Animated.View entering={ZoomIn.delay(100).springify().damping(12)}>
          <Float distance={5}>
            <LogoMark size={76} bg={C.greenDeep} />
          </Float>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(250).duration(600)} style={{ alignItems: 'center', marginTop: 18 }}>
          <Txt v="display" color={C.white} style={{ fontSize: 44, lineHeight: 50 }}>
            Thozhuvam
          </Txt>
          <Txt v="title" color={C.gold} style={{ fontFamily: F.head, marginTop: -2 }}>
            தொழுவம்
          </Txt>
        </Animated.View>
        <Animated.View entering={FadeIn.delay(450).duration(700)}>
          <Txt v="body" color="#D3EADC" style={{ textAlign: 'center', marginTop: 10, maxWidth: 300 }}>
            {t('tagline')}
          </Txt>
        </Animated.View>
        <Row gap={0} style={{ marginTop: 26, marginBottom: 46 }}>
          {[0, 1, 2, 3].map((c, i) => (
            <Animated.View key={c} entering={FadeInDown.delay(550 + i * 110).springify().damping(13)} style={{ zIndex: 4 - Math.abs(1.5 - i), marginLeft: i ? -12 : 0 }}>
              <Float distance={4 + (i % 2) * 3} ms={2400 + i * 300}>
                <CowAvatar coat={c} size={i === 1 || i === 2 ? 76 : 62} ring={C.green} />
              </Float>
            </Animated.View>
          ))}
        </Row>
        <MilkWave level={0.42} height={70} color={C.bg} color2="rgba(247,244,236,0.4)" />
      </View>

      <View style={[styles.body, { paddingBottom: insets.bottom + 20 }]}>
        <Animated.View entering={FadeInDown.delay(700).duration(500)}>
          <Txt v="h2">{t('chooseLanguage')}</Txt>
        </Animated.View>
        <Row gap={12}>
          {langs.map((l, i) => {
            const on = s.lang === l.v;
            return (
              <Animated.View key={l.v} entering={FadeInDown.delay(800 + i * 90).springify().damping(16)} style={{ flex: 1 }}>
                <PressScale onPress={() => dispatch({ type: 'lang', lang: l.v })} style={[styles.lang, on && styles.langOn]} accessibilityLabel={l.title}>
                  <View style={[styles.radio, on && { borderColor: C.green }]}>{on && <View style={styles.dot} />}</View>
                  <Txt v="h2" style={{ marginTop: 10 }}>
                    {l.title}
                  </Txt>
                  <Txt v="small" color={C.soft}>
                    {l.sub}
                  </Txt>
                </PressScale>
              </Animated.View>
            );
          })}
        </Row>
        <View style={{ gap: 12, marginTop: 6 }}>
          {([
            ['feat1', 'feat1Sub', 'notebook-outline'],
            ['feat2', 'feat2Sub', 'cow'],
            ['feat3', 'feat3Sub', 'shield-lock-outline'],
          ] as const).map(([a, b, icon], i) => (
            <Animated.View key={a} entering={FadeInDown.delay(950 + i * 110).duration(500)}>
              <Row gap={12}>
                <IconBubble name={icon} size={42} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong">{t(a)}</Txt>
                  <Txt v="small" color={C.soft}>
                    {t(b)}
                  </Txt>
                </View>
              </Row>
            </Animated.View>
          ))}
        </View>
        <View style={{ flex: 1, minHeight: 12 }} />
        <Animated.View entering={FadeInDown.delay(1300).duration(500)}>
          <Btn label={t('continue')} icon="arrow-right" kind="primary" big onPress={() => router.push('/role')} />
          <Row gap={6} style={{ justifyContent: 'center', marginTop: 12 }}>
            <Icon name="shield-check-outline" size={16} color={C.soft} />
            <Txt v="small" color={C.soft}>
              {t('sampleData')}
            </Txt>
          </Row>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: C.green, alignItems: 'center', paddingHorizontal: 24, overflow: 'hidden' },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  lang: { backgroundColor: C.surface, borderRadius: R.lg, padding: 16, borderWidth: 2, borderColor: 'transparent', ...(shadow as object) },
  langOn: { borderColor: C.green, backgroundColor: C.mintSoft },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.green },
});
