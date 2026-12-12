import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps, ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { C, F, R, shadow } from '@/theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icon({ name, size = 22, color = C.ink }: { name: IconName; size?: number; color?: string }) {
  return <MaterialCommunityIcons name={name} size={size} color={color} />;
}

type Variant = 'display' | 'h1' | 'h2' | 'title' | 'body' | 'bodyStrong' | 'label' | 'small' | 'num' | 'numLg' | 'numXl';
const V: Record<Variant, TextStyle> = {
  display: { fontFamily: F.display, fontSize: 38, lineHeight: 42, letterSpacing: -0.5 },
  h1: { fontFamily: F.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.3 },
  h2: { fontFamily: F.head, fontSize: 22, lineHeight: 27 },
  title: { fontFamily: F.semi, fontSize: 18, lineHeight: 23 },
  body: { fontFamily: F.body, fontSize: 16.5, lineHeight: 24 },
  bodyStrong: { fontFamily: F.bodySemi, fontSize: 16.5, lineHeight: 24 },
  label: { fontFamily: F.bodySemi, fontSize: 14, lineHeight: 19 },
  small: { fontFamily: F.body, fontSize: 13.5, lineHeight: 18 },
  num: { fontFamily: F.head, fontSize: 22, lineHeight: 26, fontVariant: ['tabular-nums'] },
  numLg: { fontFamily: F.display, fontSize: 34, lineHeight: 38, fontVariant: ['tabular-nums'] },
  numXl: { fontFamily: F.display, fontSize: 52, lineHeight: 56, letterSpacing: -1, fontVariant: ['tabular-nums'] },
};

const LINING: TextStyle = { fontVariant: ['lining-nums'] };

export function Txt({ v = 'body', color = C.ink, style, ...p }: TextProps & { v?: Variant; color?: string; style?: StyleProp<TextStyle> }) {
  return <Text {...p} style={[V[v], LINING, { color }, style]} />;
}

export function haptic(kind: 'light' | 'medium' | 'success' | 'warning' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else if (kind === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Pressable that springs down when touched. */
export function PressScale({
  children,
  onPress,
  style,
  scaleTo = 0.965,
  disabled,
  accessibilityLabel,
  hapticKind = 'light',
  outerStyle,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  outerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  hapticKind?: 'light' | 'medium' | 'success' | null;
}) {
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      style={outerStyle}
      onPressIn={() => (sc.value = withSpring(scaleTo, { damping: 18, stiffness: 420 }))}
      onPressOut={() => (sc.value = withSpring(1, { damping: 12, stiffness: 260 }))}
      onPress={() => {
        if (hapticKind) haptic(hapticKind);
        onPress?.();
      }}>
      <Animated.View style={[style, a, disabled && { opacity: 0.45 }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Card({ children, style, onPress, tone = 'surface' }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: 'surface' | 'mint' | 'gold' | 'red' | 'green' | 'sunk' }) {
  const bg = { surface: C.surface, mint: C.mintSoft, gold: C.goldSoft, red: C.redSoft, green: C.green, sunk: C.sunk }[tone];
  const st = [styles.card, { backgroundColor: bg }, tone === 'surface' && shadow, style];
  if (onPress) return <PressScale onPress={onPress} style={st} outerStyle={{ flexGrow: 1 }}>{children}</PressScale>;
  return <View style={st}>{children}</View>;
}

export function Btn({
  label,
  onPress,
  icon,
  kind = 'primary',
  disabled,
  style,
  big,
}: {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  kind?: 'primary' | 'gold' | 'ghost' | 'light' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  big?: boolean;
}) {
  const bg = { primary: C.green, gold: C.gold, ghost: 'transparent', light: C.mint, danger: C.redSoft }[kind];
  const fg = { primary: C.white, gold: '#241A00', ghost: C.green, light: C.greenDeep, danger: C.red }[kind];
  const flex = StyleSheet.flatten(style)?.flex;
  return (
    <PressScale
      outerStyle={flex ? { flex } : undefined}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hapticKind="medium"
      style={[styles.btn, { backgroundColor: bg, minHeight: big ? 62 : 54 }, kind === 'ghost' && { borderWidth: 1.5, borderColor: C.line }, style]}>
      {icon && <Icon name={icon} size={big ? 24 : 21} color={fg} />}
      <Txt v="title" color={fg} style={big && { fontSize: 19 }}>
        {label}
      </Txt>
    </PressScale>
  );
}

export function Pill({ label, tone = 'mint', icon }: { label: string; tone?: 'mint' | 'gold' | 'red' | 'sunk' | 'green'; icon?: IconName }) {
  const bg = { mint: C.mint, gold: C.goldSoft, red: C.redSoft, sunk: C.sunk, green: C.green }[tone];
  const fg = { mint: C.greenDeep, gold: '#6B4E00', red: C.red, sunk: C.ink2, green: C.white }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon && <Icon name={icon} size={14} color={fg} />}
      <Txt v="label" color={fg} style={{ fontSize: 13 }}>
        {label}
      </Txt>
    </View>
  );
}

export function IconBubble({ name, bg = C.mint, color = C.green, size = 44 }: { name: IconName; bg?: string; color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2.6, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size * 0.5} color={color} />
    </View>
  );
}

export function Row({ children, style, gap = 10 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: C.line }, style]} />;
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: 8, marginBottom: 2 }}>
      <Txt v="h2">{title}</Txt>
      {action && (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button">
          <Row gap={2}>
            <Txt v="label" color={C.green}>
              {action}
            </Txt>
            <Icon name="chevron-right" size={18} color={C.green} />
          </Row>
        </Pressable>
      )}
    </Row>
  );
}

/** Segmented control with an animated thumb. */
export function Segment<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const w = useSharedValue(0);
  const a = useAnimatedStyle(() => ({ width: w.value / options.length - 6, transform: [{ translateX: withTiming((idx * w.value) / options.length, { duration: 260 }) }] }));
  return (
    <View style={styles.seg} onLayout={(e) => (w.value = e.nativeEvent.layout.width - 8)}>
      <Animated.View style={[styles.segThumb, a]} />
      {options.map((o) => (
        <Pressable key={o.value} style={styles.segItem} onPress={() => { haptic(); onChange(o.value); }} accessibilityRole="button" accessibilityState={{ selected: o.value === value }}>
          <Txt v="label" color={o.value === value ? C.greenDeep : C.soft}>
            {o.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: R.lg, padding: 18 },
  btn: { borderRadius: R.lg, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 3, borderRadius: R.pill, alignSelf: 'flex-start' },
  seg: { flexDirection: 'row', backgroundColor: C.sunk, borderRadius: 16, padding: 4, position: 'relative' },
  segThumb: { position: 'absolute', top: 4, bottom: 4, left: 7, backgroundColor: C.surface, borderRadius: 12, ...(shadow as object) },
  segItem: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 42 },
});
