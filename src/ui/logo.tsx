import Svg, { Path, Rect } from 'react-native-svg';

import { C } from '@/theme';

/** Thozhuvam mark: a cattle-shed roof sheltering a milk drop. */
export function LogoMark({ size = 56, bg = C.green, fg = C.milk, accent = C.gold }: { size?: number; bg?: string; fg?: string; accent?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="0" y="0" width="64" height="64" rx="18" fill={bg} />
      <Path d="M10 30 L32 13 L54 30" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M17 30 V50 H47 V30" stroke={fg} strokeOpacity={0.35} strokeWidth="3" strokeLinejoin="round" fill="none" />
      <Path d="M32 25 C37 32 40 36 40 40.5 C40 45 36.4 48.5 32 48.5 C27.6 48.5 24 45 24 40.5 C24 36 27 32 32 25Z" fill={fg} />
      <Path d="M28.5 41 C28.5 43.2 30 44.8 32 45" stroke={bg} strokeWidth="2" strokeLinecap="round" fill="none" opacity={0.5} />
    </Svg>
  );
}
