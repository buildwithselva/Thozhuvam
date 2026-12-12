import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';

import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R } from '@/theme';
import { Btn, haptic, Icon, Row, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { NumPad } from '@/ui/numpad';
import { Screen } from '@/ui/screen';

export default function SignIn() {
  const { role } = useLocalSearchParams<{ role: 'farmer' | 'centre' }>();
  const isFarmer = role !== 'centre';
  const { s, dispatch } = useStore();
  const { t } = useT();
  const [step, setStep] = useState<'code' | 'pin'>('code');
  const [code, setCode] = useState(isFarmer ? '1024' : '01');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const farmer = s.farmers.find((f) => f.code === code);
  const goodPin = isFarmer ? '1234' : '0000';

  useEffect(() => {
    if (pin.length < 4) return;
    if (pin === goodPin) {
      haptic('success');
      dispatch({ type: 'signIn', role: isFarmer ? 'farmer' : 'centre', farmerId: farmer?.id });
      setTimeout(() => router.replace(isFarmer ? '/farmer' : '/centre'), 250);
    } else {
      haptic('warning');
      setErr(true);
      shake.value = withSequence(withTiming(-12, { duration: 50 }), withTiming(12, { duration: 70 }), withTiming(-8, { duration: 60 }), withSpring(0));
      setTimeout(() => setPin(''), 380);
    }
  }, [pin]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (k: string) => {
    setErr(false);
    if (step === 'code') setCode((c) => (k === 'del' ? c.slice(0, -1) : c.length < 5 ? c + k : c));
    else setPin((p) => (k === 'del' ? p.slice(0, -1) : p.length < 4 ? p + k : p));
  };

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 26, gap: 18 }}>
        <Animated.View entering={FadeInDown.duration(450)} style={{ alignItems: 'center', gap: 10, marginTop: 4 }}>
          {isFarmer && step === 'pin' && farmer ? (
            <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', gap: 6 }}>
              <CowAvatar coat={0} size={64} />
              <Txt v="h2">{s.lang === 'ta' ? farmer.nameTa : farmer.name}</Txt>
            </Animated.View>
          ) : (
            <View style={styles.badge}>
              <Icon name={isFarmer ? 'account-outline' : 'badge-account-outline'} size={34} color={C.green} />
            </View>
          )}
          <Txt v="h1" style={{ textAlign: 'center' }}>
            {step === 'code' ? t('enterCode') : t('enterPin')}
          </Txt>
          <Txt v="body" color={C.soft} style={{ textAlign: 'center' }}>
            {step === 'code' ? t('codeHint') : `${t('demoHint')}: ${goodPin}`}
          </Txt>
        </Animated.View>

        <Animated.View style={[{ alignItems: 'center' }, shakeStyle]}>
          {step === 'code' ? (
            <View style={styles.codeBox}>
              <Txt v="label" color={C.soft}>
                {isFarmer ? t('farmerCode') : t('staffCode')}
              </Txt>
              <Txt v="numXl" style={{ letterSpacing: 6 }}>
                {code || ' '}
              </Txt>
            </View>
          ) : (
            <Row gap={16} style={{ marginVertical: 18 }}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={[styles.pinDot, i < pin.length && { backgroundColor: err ? C.red : C.green, borderColor: err ? C.red : C.green }]}>
                  {i < pin.length && <Animated.View entering={ZoomIn.springify().damping(10)} style={styles.pinFill} />}
                </View>
              ))}
            </Row>
          )}
          {err && (
            <Animated.View entering={FadeIn}>
              <Txt v="label" color={C.red}>
                {t('wrongPin')}
              </Txt>
            </Animated.View>
          )}
          {step === 'code' && isFarmer && (
            <Txt v="label" color={farmer ? C.green : C.soft} style={{ marginTop: 8 }}>
              {farmer ? (s.lang === 'ta' ? farmer.nameTa : farmer.name) + ' · ' + farmer.village : ' '}
            </Txt>
          )}
        </Animated.View>

        <View style={{ flex: 1 }} />
        <NumPad onKey={onKey} decimal={false} />
        {step === 'code' && <Btn label={t('next')} icon="arrow-right" big disabled={isFarmer ? !farmer : code.length < 2} onPress={() => setStep('pin')} />}
        {step === 'pin' && (
          <Btn
            label={t('demoHint')}
            kind="light"
            icon="gesture-tap"
            onPress={() => setPin(goodPin)}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { width: 72, height: 72, borderRadius: 24, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  codeBox: { minWidth: 220, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 26, backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 2, borderColor: C.green },
  pinDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  pinFill: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.white },
});
