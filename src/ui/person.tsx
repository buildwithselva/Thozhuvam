import { View } from 'react-native';

import { F } from '@/theme';
import { Txt } from './core';

const TONES = [
  ['#DDEFE4', '#17603F'],
  ['#FFF2C9', '#8A6400'],
  ['#D9ECF5', '#245F7E'],
  ['#FBE7E2', '#A3341E'],
  ['#ECE6F7', '#5B3F94'],
  ['#EFEADF', '#5A4E42'],
];

/** Initials avatar for people. */
export function Person({ name, size = 44, seed }: { name: string; size?: number; seed?: string }) {
  const key = seed ?? name;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  const [bg, fg] = TONES[h % TONES.length];
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2.6, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Txt v="title" color={fg} style={{ fontFamily: F.head, fontSize: size * 0.38, lineHeight: size * 0.46 }}>
        {initials}
      </Txt>
    </View>
  );
}

