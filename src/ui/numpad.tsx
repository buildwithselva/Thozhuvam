import { StyleSheet, View } from 'react-native';

import { C, R } from '@/theme';
import { Icon, PressScale, Txt } from './core';

/** Large number pad built for fast entry with wet or rough hands. */
export function NumPad({ onKey, decimal = true, compact }: { onKey: (k: string) => void; decimal?: boolean; compact?: boolean }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', decimal ? '.' : '', '0', 'del'];
  const h = compact ? 58 : 66;
  return (
    <View style={styles.grid}>
      {keys.map((k, i) =>
        k === '' ? (
          <View key={i} style={[styles.slot, { height: h }]} />
        ) : (
          <PressScale key={i} onPress={() => onKey(k)} outerStyle={styles.slot} style={[styles.key, { height: h }, k === 'del' && { backgroundColor: C.sunk }]} scaleTo={0.92} accessibilityLabel={k === 'del' ? 'Delete' : k}>
            {k === 'del' ? <Icon name="backspace-outline" size={26} color={C.ink2} /> : <Txt v="h1" style={{ fontSize: 28 }}>{k}</Txt>}
          </PressScale>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slot: { width: '31%', flexGrow: 1 },
  key: { borderRadius: R.md, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
});
