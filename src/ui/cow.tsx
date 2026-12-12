import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';



type Coat = { bg: string; face: string; patch?: string; muzzle: string; ear: string; earIn: string; horn: string; blaze?: string };

const COATS: Coat[] = [
  // HF cross: white with black patches
  { bg: '#E3F0E8', face: '#FBFAF6', patch: '#1E2420', muzzle: '#F2B9AE', ear: '#1E2420', earIn: '#F2B9AE', horn: '#E9DFC7' },
  // Red Sindhi: deep red-brown
  { bg: '#FBE7DC', face: '#A9502F', muzzle: '#E4B6A0', ear: '#8E4026', earIn: '#E4B6A0', horn: '#EADCC0', blaze: '#C46A45' },
  // Jersey: fawn with dark eye rings
  { bg: '#FFF2C9', face: '#C9925A', patch: '#8A5A30', muzzle: '#3B2A20', ear: '#B07A45', earIn: '#E8C9A0', horn: '#EFE3C8' },
  // Kangayam: grey-white with dark muzzle and big horns
  { bg: '#E8EEF2', face: '#E7E3DA', patch: '#B9B3A8', muzzle: '#2B2724', ear: '#D4CEC3', earIn: '#B9B3A8', horn: '#5A4E42' },
];

/** Illustrated cow face. Blinks every few seconds. */
export function CowAvatar({ coat = 0, size = 64, ring }: { coat?: number; size?: number; ring?: string }) {
  const c = COATS[coat % COATS.length];
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    const t = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3200 + coat * 700);
    return () => clearInterval(t);
  }, [coat]);
  const id = `cc${coat}${size}`;
  const big = coat === 3;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2.4, overflow: 'hidden', borderWidth: ring ? 3 : 0, borderColor: ring }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <ClipPath id={id}>
            <Path d="M50 24 C70 24 74 40 72 54 C70 67 66 75 62 82 L38 82 C34 75 30 67 28 54 C26 40 30 24 50 24Z" />
          </ClipPath>
        </Defs>
        <Circle cx="50" cy="50" r="70" fill={c.bg} />
        {/* horns */}
        <Path d={big ? 'M38 30 C30 26 22 16 24 6 C28 14 34 20 42 24Z' : 'M38 29 C33 26 30 20 31 15 C34 19 37 22 42 24Z'} fill={c.horn} />
        <Path d={big ? 'M62 30 C70 26 78 16 76 6 C72 14 66 20 58 24Z' : 'M62 29 C67 26 70 20 69 15 C66 19 63 22 58 24Z'} fill={c.horn} />
        {/* ears */}
        <G>
          <Ellipse cx="21" cy="44" rx="13" ry="6.5" fill={c.ear} transform="rotate(-18 21 44)" />
          <Ellipse cx="22" cy="44.5" rx="8" ry="3.5" fill={c.earIn} transform="rotate(-18 22 44.5)" />
          <Ellipse cx="79" cy="44" rx="13" ry="6.5" fill={c.ear} transform="rotate(18 79 44)" />
          <Ellipse cx="78" cy="44.5" rx="8" ry="3.5" fill={c.earIn} transform="rotate(18 78 44.5)" />
        </G>
        {/* face */}
        <Path d="M50 24 C70 24 74 40 72 54 C70 67 66 75 62 82 L38 82 C34 75 30 67 28 54 C26 40 30 24 50 24Z" fill={c.face} />
        <G clipPath={`url(#${id})`}>
          {coat === 0 && <Path d="M24 30 C36 28 46 36 46 48 C46 58 36 62 26 58Z" fill={c.patch} />}
          {coat === 0 && <Path d="M60 22 C68 24 74 30 76 38 C68 38 62 32 60 22Z" fill={c.patch} />}
          {coat === 2 && <Ellipse cx="40" cy="50" rx="8" ry="7" fill={c.patch} opacity={0.6} />}
          {coat === 2 && <Ellipse cx="60" cy="50" rx="8" ry="7" fill={c.patch} opacity={0.6} />}
          {coat === 3 && <Path d="M28 56 C40 62 60 62 72 56 L72 90 L28 90Z" fill={c.patch} opacity={0.5} />}
          {c.blaze && <Path d="M50 28 C54 34 54 44 50 52 C46 44 46 34 50 28Z" fill={c.blaze} />}
        </G>
        {/* tuft */}
        <Path d="M44 26 C46 21 50 22 50 25 C51 21 55 21 56 26 C53 25 47 25 44 26Z" fill={coat === 0 ? '#1E2420' : c.ear} />
        {/* eyes */}
        {blink ? (
          <G>
            <Path d="M36.5 50 Q40 52 43.5 50" stroke="#1B1B1B" strokeWidth="2" fill="none" strokeLinecap="round" />
            <Path d="M56.5 50 Q60 52 63.5 50" stroke="#1B1B1B" strokeWidth="2" fill="none" strokeLinecap="round" />
          </G>
        ) : (
          <G>
            <Circle cx="40" cy="50" r="3.8" fill="#1B1B1B" />
            <Circle cx="60" cy="50" r="3.8" fill="#1B1B1B" />
            <Circle cx="41.3" cy="48.6" r="1.3" fill="#FFF" />
            <Circle cx="61.3" cy="48.6" r="1.3" fill="#FFF" />
          </G>
        )}
        {/* muzzle */}
        <Ellipse cx="50" cy="74" rx="18" ry="12" fill={c.muzzle} />
        <Ellipse cx="43.5" cy="73" rx="2.6" ry="3.6" fill={coat === 2 || coat === 3 ? '#0F0D0C' : '#B0716A'} />
        <Ellipse cx="56.5" cy="73" rx="2.6" ry="3.6" fill={coat === 2 || coat === 3 ? '#0F0D0C' : '#B0716A'} />
        <Path d="M45 80 Q50 82.5 55 80" stroke={coat === 2 || coat === 3 ? '#0F0D0C' : '#B0716A'} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {/* cheeks */}
        <Ellipse cx="33" cy="60" rx="4" ry="2.5" fill="#F29C8C" opacity={0.35} />
        <Ellipse cx="67" cy="60" rx="4" ry="2.5" fill="#F29C8C" opacity={0.35} />
      </Svg>
    </View>
  );
}

export const coatColor = (coat: number) => COATS[coat % COATS.length].bg;
