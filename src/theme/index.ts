import { Platform } from 'react-native';

/** Thozhuvam design tokens: milk white, pasture green, marigold. */
export const C = {
  bg: '#F7F4EC',
  surface: '#FFFFFF',
  sunk: '#EFEADF',
  ink: '#132019',
  ink2: '#3D4A43',
  soft: '#6B776F',
  line: '#E5DFD2',
  green: '#17603F',
  greenDeep: '#0D3F28',
  greenMid: '#2E8259',
  mint: '#DDEFE4',
  mintSoft: '#EEF7F1',
  gold: '#F4B400',
  goldDeep: '#C98F00',
  goldSoft: '#FFF2C9',
  red: '#C23B22',
  redSoft: '#FBE7E2',
  sky: '#D9ECF5',
  white: '#FFFFFF',
  milk: '#FFFDF7',
} as const;

export const F = {
  display: 'BalooThambi2_800ExtraBold',
  head: 'BalooThambi2_700Bold',
  semi: 'BalooThambi2_600SemiBold',
  body: 'HindMadurai_400Regular',
  bodyMed: 'HindMadurai_500Medium',
  bodySemi: 'HindMadurai_600SemiBold',
  bodyBold: 'HindMadurai_700Bold',
} as const;

export const R = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const shadow = Platform.select({
  web: { boxShadow: '0 6px 24px -10px rgba(19,32,25,0.25)' } as object,
  default: {
    shadowColor: '#132019',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});

export const shadowLg = Platform.select({
  web: { boxShadow: '0 18px 40px -16px rgba(13,63,40,0.45)' } as object,
  default: {
    shadowColor: '#0D3F28',
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
});

/** ₹ with Indian digit grouping: 14200 -> ₹14,200 */
export function rupees(n: number, decimals = 0) {
  const neg = n < 0;
  const fixed = Math.abs(n).toFixed(decimals);
  const [int, dec] = fixed.split('.');
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return (neg ? '−₹' : '₹') + grouped + (dec ? '.' + dec : '');
}

export const litres = (n: number) => `${n.toFixed(1)} L`;
