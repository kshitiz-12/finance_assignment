import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';

const CHART_HEIGHT = 56;
const PAD_Y = 6;
const PAD_X = 4;

type Props = {
  values: number[];
};

export function Sparkline({ values }: Props) {
  const { colors, mode } = useTheme();
  const stroke = colors.accent;
  const gridColor = mode === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.07)';
  const [w, setW] = useState(0);
  const gid = React.useId().replace(/[^a-zA-Z0-9]/g, '');

  const onLayout = (e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    if (next > 0 && next !== w) setW(next);
  };

  const innerW = Math.max(0, w - PAD_X * 2);
  const innerH = CHART_HEIGHT - PAD_Y * 2;

  const { pathD, areaD, lastPt } = useMemo(() => {
    if (!values.length || innerW <= 0) {
      return { pathD: '', areaD: '', lastPt: null as { x: number; y: number } | null };
    }
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const span = maxV === minV ? 1 : maxV - minV;
    const n = values.length;
    const ptsInner = values.map((v, i) => {
      const x = PAD_X + (i / Math.max(n - 1, 1)) * innerW;
      const y = PAD_Y + innerH - ((v - minV) / span) * innerH;
      return { x, y };
    });
    let d = `M ${ptsInner[0].x} ${ptsInner[0].y}`;
    for (let i = 1; i < ptsInner.length; i++) {
      const p0 = ptsInner[i - 1];
      const p1 = ptsInner[i];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const bottom = CHART_HEIGHT - PAD_Y;
    const area =
      d + ` L ${ptsInner[ptsInner.length - 1].x} ${bottom} L ${ptsInner[0].x} ${bottom} Z`;
    return {
      pathD: d,
      areaD: area,
      lastPt: ptsInner[ptsInner.length - 1] ?? null,
    };
  }, [values, innerW, innerH]);

  return (
    <View style={{ width: '100%' }} onLayout={onLayout}>
      {w > 0 && values.length > 0 ? (
        <Svg width={w} height={CHART_HEIGHT}>
          <Defs>
            <LinearGradient id={`${gid}sparkFill`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={stroke} stopOpacity="0.3" />
              <Stop offset="0.5" stopColor={stroke} stopOpacity="0.1" />
              <Stop offset="1" stopColor={stroke} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {[0.25, 0.5, 0.75].map((t) => (
            <Line
              key={t}
              x1={PAD_X}
              x2={w - PAD_X}
              y1={PAD_Y + innerH * (1 - t)}
              y2={PAD_Y + innerH * (1 - t)}
              stroke={gridColor}
              strokeWidth={1}
            />
          ))}
          <Path d={areaD} fill={`url(#${gid}sparkFill)`} />
          <Path
            d={pathD}
            fill="none"
            stroke={stroke}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {lastPt ? (
            <>
              <Circle cx={lastPt.x} cy={lastPt.y} r={7} fill={colors.bg} opacity={0.98} />
              <Circle cx={lastPt.x} cy={lastPt.y} r={4} fill={stroke} />
            </>
          ) : null}
        </Svg>
      ) : (
        <View style={{ height: CHART_HEIGHT }} />
      )}
    </View>
  );
}
