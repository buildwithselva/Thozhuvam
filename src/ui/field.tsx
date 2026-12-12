import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { C, F, R } from '@/theme';
import { Icon, PressScale, Txt, type IconName } from './core';

/** Labelled text box with an optional hint and error line. */
export function Field({ label, hint, error, ...input }: TextInputProps & { label: string; hint?: string; error?: string | null }) {
  return (
    <View style={{ gap: 6 }}>
      {!!label && (
        <Txt v="label" color={C.ink2}>
          {label}
        </Txt>
      )}
      <TextInput
        placeholderTextColor={C.soft}
        {...input}
        style={[styles.input, !!error && { borderColor: C.red }]}
        accessibilityLabel={label || input.placeholder}
      />
      {error ? (
        <Txt v="small" color={C.red}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt v="small" color={C.soft}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

/** Label above a group of chips or other controls. */
export function FieldGroup({ label, error, children }: { label: string; error?: string | null; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Txt v="label" color={C.ink2}>
        {label}
      </Txt>
      {children}
      {error ? (
        <Txt v="small" color={C.red}>
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

/** Selectable chip. */
export function Chip({ label, on, onPress, icon, tone = 'green' }: { label: string; on: boolean; onPress: () => void; icon?: IconName; tone?: 'green' | 'gold' }) {
  const bg = tone === 'gold' ? C.gold : C.green;
  const fg = on ? (tone === 'gold' ? '#241A00' : C.white) : C.ink;
  return (
    <PressScale onPress={onPress} style={[styles.chip, on && { backgroundColor: bg, borderColor: bg }]} accessibilityLabel={label}>
      {icon && <Icon name={icon} size={16} color={on ? fg : C.green} />}
      <Txt v="label" color={fg}>
        {label}
      </Txt>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 54, backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, fontFamily: F.body, fontSize: 17, color: C.ink },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
});
