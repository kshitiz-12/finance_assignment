import React, { useMemo } from 'react';
import { Dimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';

const W = Dimensions.get('window').width - 72;
const H = 44;

type Props = {
  values: number[];
};

export function Sparkline({ values }: Props) {
  const { colors } = useTheme();
  const stroke = colors.accent;

  const { pathD, areaD } = useMemo(() => {
    if (!values.length) {
      return { pathD: '', areaD: '' };
    }
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const pad = maxV === minV ? 1 : maxV - minV;
    const n = values.length;
    const pts = values.map((v, i) => {
      const x = (i / Math.max(n - 1, 1)) * W;
      const y = H - ((v - minV) / pad) * (H - 8) - 4;
      return { x, y };
    });
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const area = d + ` L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`;
    return { pathD: d, areaD: area };
  }, [values]);

  if (!values.length) return <View style={{ height: H }} />;

  return (
    <Svg width={W} height={H}>
      <Defs>
        <LinearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={stroke} stopOpacity="0.22" />
          <Stop offset="1" stopColor={stroke} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Path d={areaD} fill="url(#sparkFill)" />
      <Path
        d={pathD}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
