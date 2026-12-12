import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { C } from '@/theme';
import { Txt } from './core';

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.().then((v) => (reduceMotion = v)).catch(() => {});

/** Staggered entrance for list items and cards. */
export const enter = (i = 0) => FadeInDown.delay(80 + i * 70).duration(520).springify().damping(18).stiffness(140);
export const enterUp = (i = 0) => FadeInUp.delay(60 + i * 60).duration(480);

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** 0 → 1 over `ms`, restarting whenever `key` changes. */
export function useProgress(ms = 1100, delay = 0, key: unknown = 0) {
  const [p, setP] = useState(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) return setP(1);
    let raf = 0;
    let start = 0;
    setP(0);
    const tick = (t: number) => {
      if (!start) start = t;
      const k = Math.min(1, Math.max(0, (t - start - delay) / ms));
      setP(easeOut(k));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ms, delay, key]);
  return p;
}

/** Number that counts up from its previous value. */
export function CountUp({
  value,
  format = (n: number) => Math.round(n).toString(),
  v = 'numLg',
  color = C.ink,
  style,
  ms = 1000,
}: {
  value: number;
  format?: (n: number) => string;
  v?: 'num' | 'numLg' | 'numXl' | 'h1' | 'display' | 'title';
  color?: string;
  style?: StyleProp<TextStyle>;
  ms?: number;
}) {
  const from = useRef(0);
  const [shown, setShown] = useState(reduceMotion ? value : 0);
  useEffect(() => {
    if (reduceMotion) return setShown(value);
    let raf = 0;
    let start = 0;
    const a = from.current;
    const tick = (t: number) => {
      if (!start) start = t;
      const k = Math.min(1, (t - start) / ms);
      const n = a + (value - a) * easeOut(k);
      setShown(n);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return (
    <Txt v={v} color={color} style={style}>
      {format(shown)}
    </Txt>
  );
}

/** Two layered milk waves drifting sideways, used inside cards. */
export function MilkWave({ level = 0.5, height = 120, color = 'rgba(255,255,255,0.13)', color2 = 'rgba(255,255,255,0.08)' }: { level?: number; height?: number; color?: string; color2?: string }) {
  const x1 = useSharedValue(0);
  const x2 = useSharedValue(-120);
  const rise = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      rise.value = 1;
      return;
    }
    x1.value = withRepeat(withTiming(-240, { duration: 5200, easing: Easing.linear }), -1, false);
    x2.value = withRepeat(withTiming(-360, { duration: 7800, easing: Easing.linear }), -1, false);
    rise.value = withTiming(1, { duration: 1600, easing: Easing.out(Easing.cubic) });
  }, [rise, x1, x2]);
  const a1 = useAnimatedStyle(() => ({ transform: [{ translateX: x1.value }, { translateY: (1 - rise.value) * height }] }));
  const a2 = useAnimatedStyle(() => ({ transform: [{ translateX: x2.value }, { translateY: (1 - rise.value) * height }] }));
  const top = height * (1 - level);
  const wave = (amp: number) => {
    let d = `M0 ${top}`;
    for (let i = 0; i < 8; i++) d += ` q 30 ${-amp} 60 0 t 60 0`;
    return d + ` V ${height} H 0 Z`;
  };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', left: 0, bottom: 0, width: 1200, height }, a2]}>
        <Svg width={1200} height={height}>
          <Path d={wave(9)} fill={color2} />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, bottom: 0, width: 1200, height }, a1]}>
        <Svg width={1200} height={height}>
          <Path d={wave(6)} fill={color} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Soft pulsing dot (live indicators). */
export function Pulse({ color = C.gold, size = 10 }: { color?: string; size?: number }) {
  const s = useSharedValue(1);
  const o = useSharedValue(0.6);
  useEffect(() => {
    if (reduceMotion) return;
    s.value = withRepeat(withTiming(2.4, { duration: 1400, easing: Easing.out(Easing.quad) }), -1, false);
    o.value = withRepeat(withTiming(0, { duration: 1400 }), -1, false);
  }, [o, s]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: o.value }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: color }, a]} />
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}

/** Animated tick with expanding rings for "saved". */
export function SuccessBurst({ size = 120, run }: { size?: number; run: number }) {
  const sc = useSharedValue(0);
  const ring = useSharedValue(0);
  const p = useProgress(520, 180, run);
  useEffect(() => {
    sc.value = 0;
    ring.value = 0;
    sc.value = withSequence(withSpring(1.12, { damping: 9, stiffness: 220 }), withSpring(1));
    ring.value = withDelay(80, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [run, ring, sc]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  const r = useAnimatedStyle(() => ({ transform: [{ scale: 0.6 + ring.value * 1.0 }], opacity: 1 - ring.value }));
  const len = 64;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size, borderWidth: 3, borderColor: C.gold }, r]} />
      <Animated.View style={[{ width: size * 0.72, height: size * 0.72, borderRadius: size, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }, a]}>
        <Svg width={size * 0.4} height={size * 0.4} viewBox="0 0 48 48">
          <Path d="M10 25 l9 9 l19 -20" stroke={C.white} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len}`} strokeDashoffset={len * (1 - p)} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Gentle floating motion for illustrations. */
export function Float({ children, style, distance = 6, ms = 2600 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; distance?: number; ms?: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    y.value = withRepeat(withSequence(withTiming(-distance, { duration: ms / 2, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: ms / 2, easing: Easing.inOut(Easing.sin) })), -1, false);
  }, [distance, ms, y]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/** Background glow blob. */
export function Glow({ color = C.gold, size = 260, style }: { color?: string; size?: number; style?: StyleProp<ViewStyle> }) {
  const id = useRef('glow' + Math.random().toString(36).slice(2, 8)).current;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.55} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
