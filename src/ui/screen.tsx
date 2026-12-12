import * as Speech from 'expo-speech';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C, R } from '@/theme';
import { haptic, Icon, PressScale, Row, Txt, type IconName } from './core';

/** Standard page: header with back button, scrolling body. */
export function Screen({
  title,
  subtitle,
  children,
  back = true,
  right,
  scroll = true,
  bg = C.bg,
  pad = true,
  footer,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  back?: boolean;
  right?: ReactNode;
  scroll?: boolean;
  bg?: string;
  pad?: boolean;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const body = (
    <View style={[pad && { paddingHorizontal: 18 }, { gap: 14, paddingBottom: (footer ? 120 : 36) + insets.bottom }]}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 12, paddingBottom: 8 }}>
        <Row style={{ minHeight: 52, justifyContent: 'space-between' }}>
          <Row gap={6} style={{ flex: 1 }}>
            {back && (
              <PressScale onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.iconBtn} accessibilityLabel="Back">
                <Icon name="arrow-left" size={24} />
              </PressScale>
            )}
            {title && (
              <Animated.View entering={FadeIn.duration(400)} style={{ flex: 1, paddingLeft: back ? 4 : 8 }}>
                <Txt v="h2" numberOfLines={1}>
                  {title}
                </Txt>
                {subtitle && (
                  <Txt v="small" color={C.soft} numberOfLines={1}>
                    {subtitle}
                  </Txt>
                )}
              </Animated.View>
            )}
          </Row>
          {right}
        </Row>
      </View>
      {scroll ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 4 }} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
      {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>{footer}</View>}
    </View>
  );
}

export function IconButton({ name, onPress, label, tone = 'surface' }: { name: IconName; onPress: () => void; label: string; tone?: 'surface' | 'gold' | 'glass' }) {
  const bg = { surface: C.surface, gold: C.gold, glass: 'rgba(255,255,255,0.16)' }[tone];
  const fg = tone === 'glass' ? C.white : tone === 'gold' ? '#241A00' : C.ink;
  return (
    <PressScale onPress={onPress} style={[styles.iconBtn, { backgroundColor: bg }]} accessibilityLabel={label}>
      <Icon name={name} size={22} color={fg} />
    </PressScale>
  );
}

/** Speaks text using the phone's voice (Tamil voice when Tamil is selected). */
export function useSpeak() {
  const { s } = useStore();
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => void Speech.stop(), []);
  const speak = (text: string) => {
    haptic();
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    Speech.speak(text, {
      language: s.lang === 'ta' ? 'ta-IN' : 'en-IN',
      rate: 0.92,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };
  return { speak, speaking };
}

export function SpeakButton({ text, tone = 'gold' }: { text: string; tone?: 'gold' | 'glass' | 'surface' }) {
  const { t } = useT();
  const { speak, speaking } = useSpeak();
  return <IconButton name={speaking ? 'stop' : 'volume-high'} onPress={() => speak(text)} label={t('readAloud')} tone={tone} />;
}

/** Bottom sheet modal with slide + fade. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      {open && (
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,25,17,0.45)' }]}>
            <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
          </Animated.View>
          <Animated.View entering={SlideInDown.springify().damping(20).stiffness(180)} exiting={SlideOutDown.duration(200)} style={[styles.sheet, { paddingBottom: insets.bottom + 18 }]}>
            <View style={styles.grabber} />
            {title && (
              <Txt v="h2" style={{ marginBottom: 12 }}>
                {title}
              </Txt>
            )}
            {children}
          </Animated.View>
        </View>
      )}
    </Modal>
  );
}

/** Floating toast at the top. */
export function Toast({ text, show, icon = 'check-circle' }: { text: string; show: boolean; icon?: IconName }) {
  const insets = useSafeAreaInsets();
  if (!show) return null;
  return (
    <Animated.View entering={SlideInDown.springify().damping(16)} exiting={FadeOut} style={[styles.toast, { bottom: insets.bottom + 100 }]} pointerEvents="none">
      <Icon name={icon} size={20} color={C.gold} />
      <Txt v="bodyStrong" color={C.white}>
        {text}
      </Txt>
    </Animated.View>
  );
}

export function useToast(ms = 2200) {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), ms);
    return () => clearTimeout(t);
  }, [msg, ms]);
  return { toast: msg, show: setMsg };
}

export function Stack({ children, gap = 14, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ gap }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  iconBtn: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 12, backgroundColor: 'rgba(247,244,236,0.96)' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingHorizontal: 20, paddingTop: 10, maxHeight: '88%', ...(Platform.OS === 'web' ? { maxWidth: 520, width: '100%', alignSelf: 'center' } : {}) },
  grabber: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 14 },
  toast: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.greenDeep, paddingHorizontal: 18, paddingVertical: 12, borderRadius: R.pill },
});
