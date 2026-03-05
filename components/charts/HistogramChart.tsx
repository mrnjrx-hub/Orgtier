import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Svg, { Rect, G, Line, Text as SvgText } from 'react-native-svg';
import { Colors, Spacing, Typography, BorderRadius } from '@/lib/theme';

interface HistogramData {
  label: string;
  value: number;
  color?: string;
}

interface HistogramChartProps {
  data: HistogramData[];
  height?: number;
  title?: string;
  barColor?: string;
  formatValue?: (v: number) => string;
}

export default function HistogramChart({
  data,
  height = 180,
  title,
  barColor = Colors.secondary,
  formatValue,
}: HistogramChartProps) {
  if (data.length === 0) {
    return (
      <View style={styles.container}>
        {!!title && <Text style={styles.title}>{title}</Text>}
        <View style={[styles.emptyBox, { height }]}>
          <Text style={styles.emptyText}>No data</Text>
        </View>
      </View>
    );
  }

  const maxVal = Math.max(...data.map(d => d.value), 1);
  const padding = { top: 16, bottom: 36, left: 46, right: 12 };
  const barWidth = 32;
  const gap = 12;
  const chartWidth = Math.max(
    padding.left + padding.right + data.length * (barWidth + gap),
    300
  );
  const chartHeight = height;
  const plotHeight = chartHeight - padding.top - padding.bottom;

  const gridLines = 3;
  const gridStep = maxVal / gridLines;

  const fmt = formatValue || ((v: number) =>
    v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` :
    v >= 1000 ? `${(v / 1000).toFixed(1)}k` :
    String(Math.round(v))
  );

  return (
    <View style={styles.container}>
      {!!title && <Text style={styles.title}>{title}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg width={chartWidth} height={chartHeight}>
          {/* Grid */}
          {Array.from({ length: gridLines + 1 }, (_, i) => {
            const y = padding.top + plotHeight - (i * plotHeight / gridLines);
            const val = i * gridStep;
            return (
              <G key={`grid-${i}`}>
                <Line
                  x1={padding.left}
                  y1={y}
                  x2={chartWidth - padding.right}
                  y2={y}
                  stroke={Colors.divider}
                  strokeWidth={1}
                />
                <SvgText
                  x={padding.left - 6}
                  y={y + 4}
                  fill={Colors.textMuted}
                  fontSize={9}
                  textAnchor="end"
                >
                  {fmt(val)}
                </SvgText>
              </G>
            );
          })}

          {/* Bars */}
          {data.map((item, i) => {
            const x = padding.left + i * (barWidth + gap) + gap / 2;
            const barH = (item.value / maxVal) * plotHeight;
            const y = padding.top + plotHeight - barH;
            const color = item.color || barColor;

            return (
              <G key={`bar-${i}`}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barH, 1)}
                  fill={color}
                  rx={3}
                  ry={3}
                />
                <SvgText
                  x={x + barWidth / 2}
                  y={y - 4}
                  fill={Colors.textSecondary}
                  fontSize={9}
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {fmt(item.value)}
                </SvgText>
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight - padding.bottom + 14}
                  fill={Colors.textSecondary}
                  fontSize={8}
                  textAnchor="middle"
                >
                  {item.label.length > 6 ? item.label.substring(0, 6) + '…' : item.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyBox: {
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textMuted,
  },
});
