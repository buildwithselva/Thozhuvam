import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { C, shadowLg } from '@/theme';
import { haptic, Icon, Txt, type IconName } from './core';

/** Floating tab bar with a sliding highlight. */
export type TabItems = Record<string, { label: string; icon: IconName; iconOn: IconName }>;

export function TabBar({ state, navigateToTab, insets, items }: BottomTabBarProps & { items: TabItems }) {
    const [w, setW] = useState(0);
    const n = state.routes.length;
    const slot = w / n;
    const a = useAnimatedStyle(() => ({
      width: slot - 12,
      transform: [{ translateX: withSpring(state.index * slot + 12, { damping: 18, stiffness: 190 }) }],
    }));
    return (
      <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
        <View style={[styles.bar, shadowLg]} onLayout={(e) => setW(e.nativeEvent.layout.width - 12)}>
          {w > 0 && <Animated.View style={[styles.pill, a]} />}
          {state.routes.map((r, i) => {
            const it = items[r.name] ?? { label: r.name, icon: 'circle-outline', iconOn: 'circle' };
            const on = state.index === i;
            return (
              <Pressable
                key={r.key}
                style={styles.item}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={it.label}
                onPress={() => {
                  if (!on) {
                    haptic();
                    navigateToTab(r.key);
                  }
                }}>
                <Icon name={on ? it.iconOn : it.icon} size={24} color={on ? C.greenDeep : 'rgba(255,255,255,0.75)'} />
                <Txt v="label" color={on ? C.greenDeep : 'rgba(255,255,255,0.75)'} style={{ fontSize: 12.5, lineHeight: 16 }}>
                  {it.label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16 },
  bar: { flexDirection: 'row', backgroundColor: C.greenDeep, borderRadius: 26, padding: 6, maxWidth: 520, width: '100%', alignSelf: 'center' },
  pill: { position: 'absolute', top: 6, bottom: 6, left: 0, borderRadius: 20, backgroundColor: C.gold },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 1, minHeight: 58 },
});
