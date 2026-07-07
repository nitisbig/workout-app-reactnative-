import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface ChartPoint {
  /** Timestamp (ms). */
  x: number;
  y: number;
  label: string;
}

interface LineChartProps {
  points: ChartPoint[];
  /** Formats a y value for axis/tooltip. */
  formatValue: (v: number) => string;
  height?: number;
}

const PAD_LEFT = 42;
const PAD_RIGHT = 16;
const PAD_TOP = 18;
const PAD_BOTTOM = 26;

function niceTicks(min: number, max: number, count = 3): number[] {
  if (min === max) {
    const pad = Math.max(1, Math.abs(min) * 0.2);
    min -= pad;
    max += pad;
  }
  const span = max - min;
  const step = Math.pow(10, Math.floor(Math.log10(span / count)));
  const err = (span / count) / step;
  const mult = err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
  const niceStep = step * mult;
  const start = Math.ceil(min / niceStep) * niceStep;
  const ticks: number[] = [];
  for (let v = start; v <= max + 1e-9; v += niceStep) ticks.push(Math.round(v * 100) / 100);
  return ticks;
}

/**
 * Minimal single-series line chart: 2px line, recessive grid, tap a point
 * to inspect it. The latest point is always direct-labeled.
 */
export function LineChart({ points, formatValue, height = 200 }: LineChartProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  if (points.length === 0) return null;

  const ys = points.map((p) => p.y);
  const xs = points.map((p) => p.x);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);
  if (yMin === yMax) {
    yMin = yMin * 0.9 - 1;
    yMax = yMax * 1.1 + 1;
  } else {
    const pad = (yMax - yMin) * 0.15;
    yMin = Math.max(0, yMin - pad);
    yMax = yMax + pad;
  }
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const xSpan = xMax - xMin || 1;

  const plotW = width - PAD_LEFT - PAD_RIGHT;
  const plotH = height - PAD_TOP - PAD_BOTTOM;

  const px = (x: number) =>
    points.length === 1 ? PAD_LEFT + plotW / 2 : PAD_LEFT + ((x - xMin) / xSpan) * plotW;
  const py = (y: number) => PAD_TOP + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`)
    .join(' ');

  const ticks = niceTicks(yMin, yMax);

  const selectNearest = (locationX: number) => {
    let best = 0;
    let bestDist = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(px(p.x) - locationX);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setSelected(best);
  };

  const sel = selected !== null ? points[selected] : null;
  const last = points[points.length - 1];

  return (
    <View>
      {/* Tooltip row keeps a fixed height so the chart doesn't jump. */}
      <View style={styles.tooltipRow}>
        {sel ? (
          <ThemedText style={styles.tooltipText}>
            <ThemedText style={[styles.tooltipValue, { color: theme.accent }]}>
              {formatValue(sel.y)}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.tooltipDate}>
              {'  '}
              {sel.label}
            </ThemedText>
          </ThemedText>
        ) : (
          <ThemedText themeColor="textTertiary" style={styles.tooltipHint}>
            Tap the chart to inspect a session
          </ThemedText>
        )}
      </View>

      <View
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => selectNearest(e.nativeEvent.locationX)}
        onResponderMove={(e) => selectNearest(e.nativeEvent.locationX)}
        onResponderRelease={() => {}}>
        {width > 0 && (
          <Svg width={width} height={height}>
            {ticks.map((t) => (
              <Line
                key={t}
                x1={PAD_LEFT}
                x2={width - PAD_RIGHT}
                y1={py(t)}
                y2={py(t)}
                stroke={theme.border}
                strokeWidth={1}
              />
            ))}
            {ticks.map((t) => (
              <SvgText
                key={`l${t}`}
                x={PAD_LEFT - 8}
                y={py(t) + 3.5}
                fontSize={10}
                fill={theme.textTertiary}
                textAnchor="end">
                {formatValue(t)}
              </SvgText>
            ))}

            <Path d={path} stroke={theme.accent} strokeWidth={2} fill="none" strokeLinejoin="round" />

            {points.map((p, i) => {
              const isSel = i === selected;
              const isLast = i === points.length - 1;
              if (!isSel && !isLast && points.length > 12) return null;
              return (
                <Circle
                  key={i}
                  cx={px(p.x)}
                  cy={py(p.y)}
                  r={isSel ? 5 : 3.5}
                  fill={theme.accent}
                  stroke={theme.card}
                  strokeWidth={2}
                />
              );
            })}

            {/* Direct label on the latest point (skipped while inspecting another). */}
            {(selected === null || selected === points.length - 1) && (
              <SvgText
                x={Math.min(px(last.x), width - PAD_RIGHT - 4)}
                y={py(last.y) - 10}
                fontSize={11}
                fontWeight="700"
                fill={theme.accent}
                textAnchor="end">
                {formatValue(last.y)}
              </SvgText>
            )}

            <SvgText
              x={PAD_LEFT}
              y={height - 8}
              fontSize={10}
              fill={theme.textTertiary}
              textAnchor="start">
              {points[0].label}
            </SvgText>
            <SvgText
              x={width - PAD_RIGHT}
              y={height - 8}
              fontSize={10}
              fill={theme.textTertiary}
              textAnchor="end">
              {last.label}
            </SvgText>
          </Svg>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tooltipRow: {
    height: 24,
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  tooltipText: {
    fontSize: 14,
  },
  tooltipValue: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  tooltipDate: {
    fontSize: 12,
  },
  tooltipHint: {
    fontSize: 12,
  },
});
