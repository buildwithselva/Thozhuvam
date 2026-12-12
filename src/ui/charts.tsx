import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { C, F } from '@/theme';
import { Txt } from './core';
import { useProgress } from './motion';

function useWidth(initial = 300) {
  const [w, setW] = useState(initial);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));
  return [w, onLayout] as const;
}

/** Animated bar chart. Bars grow from the baseline; the selected bar is highlighted. */
export function Bars({
  data,
  height = 120,
  color = C.mint,
  active = C.green,
  labels,
  onSelect,
  selected,
  forecastFrom,
  showValues,
  format = (n: number) => String(Math.round(n)),
}: {
  data: number[];
  height?: number;
  color?: string;
  active?: string;
  labels?: string[];
  onSelect?: (i: number) => void;
  selected?: number;
  forecastFrom?: number;
  showValues?: boolean;
  format?: (n: number) => string;
}) {
  const [w, onLayout] = useWidth();
  const p = useProgress(900, 100, data.length);
  const max = Math.max(...data, 1);
  const gap = data.length > 20 ? 3 : 8;
  const bw = (w - gap * (data.length - 1)) / data.length;
  const top = showValues ? 18 : 0;
  const chartH = height - top;
  return (
    <View onLayout={onLayout}>
      <Svg width={w} height={height}>
        <Defs>
          <LinearGradient id="fc" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={C.gold} stopOpacity={0.9} />
            <Stop offset="1" stopColor="#FFD970" stopOpacity={0.9} />
          </LinearGradient>
        </Defs>
        {data.map((v, i) => {
          const stagger = Math.min(1, Math.max(0, p * 1.6 - (i / data.length) * 0.6));
          const h = Math.max(4, (v / max) * (chartH - 4) * stagger);
          const x = i * (bw + gap);
          const isSel = selected === i;
          const isFc = forecastFrom !== undefined && i >= forecastFrom;
          return (
            <G key={i}>
              <Rect x={x} y={height - h} width={bw} height={h} rx={Math.min(8, bw / 2.4)} fill={isFc ? 'url(#fc)' : isSel ? active : color} opacity={isFc ? 0.85 : 1} />
              {showValues && isSel && (
                <SvgText x={x + bw / 2} y={height - h - 6} fontSize={12} fontFamily={F.bodyBold} fill={C.ink} textAnchor="middle">
                  {format(v)}
                </SvgText>
              )}
            </G>
          );
        })}
      </Svg>
      {onSelect && (
        <View style={{ position: 'absolute', inset: 0, flexDirection: 'row', gap }}>
          {data.map((_, i) => (
            <Pressable key={i} style={{ flex: 1 }} onPress={() => onSelect(i)} accessibilityLabel={labels?.[i]} />
          ))}
        </View>
      )}
      {labels && (
        <View style={{ flexDirection: 'row', gap, marginTop: 6 }}>
          {labels.map((l, i) => (
            <Txt key={i} v="small" color={selected === i ? C.ink : C.soft} style={{ flex: 1, textAlign: 'center', fontSize: 12 }} numberOfLines={1}>
              {l}
            </Txt>
          ))}
        </View>
      )}
    </View>
  );
}

/** Smooth line chart that draws itself, with a gradient fill and optional reference line. */
export function LineChart({
  data,
  height = 140,
  color = C.green,
  refValue,
  refLabel,
  dots,
  min: minIn,
  max: maxIn,
}: {
  data: number[];
  height?: number;
  color?: string;
  refValue?: number;
  refLabel?: string;
  dots?: boolean;
  min?: number;
  max?: number;
}) {
  const [w, onLayout] = useWidth();
  const p = useProgress(1300, 120, data.length);
  const pad = 8;
  const min = minIn ?? Math.min(...data, refValue ?? Infinity) * 0.97;
  const max = maxIn ?? Math.max(...data, refValue ?? -Infinity) * 1.03;
  const X = (i: number) => pad + (i / Math.max(1, data.length - 1)) * (w - pad * 2);
  const Y = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (height - pad * 2);
  const pts = data.map((v, i) => [X(i), Y(v)] as const);
  let d = '';
  pts.forEach(([x, y], i) => {
    if (i === 0) d = `M${x} ${y}`;
    else {
      const [px, py] = pts[i - 1];
      const cx = (px + x) / 2;
      d += ` C${cx} ${py} ${cx} ${y} ${x} ${y}`;
    }
  });
  const area = `${d} L${X(data.length - 1)} ${height} L${X(0)} ${height} Z`;
  const len = w * 2.2;
  const id = 'lc' + color.replace('#', '');
  const last = pts[pts.length - 1];
  return (
    <View onLayout={onLayout}>
      <Svg width={w} height={height}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.22} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {refValue !== undefined && (
          <G>
            <Line x1={pad} x2={w - pad} y1={Y(refValue)} y2={Y(refValue)} stroke={C.goldDeep} strokeDasharray="5 6" strokeWidth={1.5} />
            {refLabel && (
              <SvgText x={w - pad} y={Y(refValue) - 6} fontSize={11.5} fontFamily={F.bodySemi} fill={C.goldDeep} textAnchor="end">
                {refLabel}
              </SvgText>
            )}
          </G>
        )}
        <Path d={area} fill={`url(#${id})`} opacity={p} />
        <Path d={d} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray={`${len}`} strokeDashoffset={len * (1 - p)} />
        {dots && pts.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3} fill={C.surface} stroke={color} strokeWidth={2} opacity={p > i / pts.length ? 1 : 0} />)}
        {last && p > 0.95 && (
          <G>
            <Circle cx={last[0]} cy={last[1]} r={9} fill={color} opacity={0.18} />
            <Circle cx={last[0]} cy={last[1]} r={5} fill={color} stroke={C.surface} strokeWidth={2} />
          </G>
        )}
      </Svg>
    </View>
  );
}

/** Progress ring with animated sweep. */
export function Ring({ value, size = 120, stroke = 12, color = C.green, track = C.mint, children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode }) {
  const p = useProgress(1200, 100, value);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${circ}`} strokeDashoffset={circ * (1 - Math.min(1, value) * p)} />
      </Svg>
      {children}
    </View>
  );
}

/** Thin horizontal meter. */
export function Meter({ value, color = C.green, track = C.mint, height = 10 }: { value: number; color?: string; track?: string; height?: number }) {
  const p = useProgress(1000, 150, value);
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.min(100, Math.max(0, value * 100 * p))}%`, height, borderRadius: height, backgroundColor: color }} />
    </View>
  );
}
