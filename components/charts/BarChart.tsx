import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, G, Line, Text as SvgText } from 'react-native-svg';
import { Colors, Spacing, Typography, BorderRadius } from '@/lib/theme';

interface BarData {
  label: string;
  values: { value: number; color: string; legendLabel?: string }[];
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  title?: string;
  legendItems?: { label: string; color: string }[];
  formatValue?: (v: number) => string;
}

export default function BarChart({ data, height = 200, title, legendItems, formatValue }: BarChartProps) {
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

  const maxVal = Math.max(...data.flatMap(d => d.values.map(v => v.value)), 1);
  const padding = { top: 20, bottom: 40, left: 50, right: 16 };
  const chartWidth = Math.max(data.length * 80, 280);
  const chartHeight = height;
  const plotHeight = chartHeight - padding.top - padding.bottom;
  const plotWidth = chartWidth - padding.left - padding.right;
  const groupWidth = plotWidth / data.length;
  const barWidth = Math.min(groupWidth * 0.35, 28);
  const barGap = 4;

  // Grid lines
  const gridLines = 4;
  const gridStep = maxVal / gridLines;

  const fmt = formatValue || ((v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)));

  return (
    <View style={styles.container}>
      {!!title && <Text style={styles.title}>{title}</Text>}
      {legendItems && legendItems.length > 0 && (
        <View style={styles.legendRow}>
          {legendItems.map((item, i) => (
            <View key={i} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={styles.legendLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={styles.chartWrap}>
        <Svg width={chartWidth} height={chartHeight}>
          {/* Grid lines */}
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
                  stroke={Colors.border}
                  strokeWidth={1}
                  strokeDasharray="4,4"
                />
                <SvgText
                  x={padding.left - 8}
                  y={y + 4}
                  fill={Colors.textMuted}
                  fontSize={10}
                  textAnchor="end"
                >
                  {fmt(val)}
                </SvgText>
              </G>
            );
          })}

          {/* Bars */}
          {data.map((group, gi) => {
            const groupX = padding.left + gi * groupWidth + groupWidth / 2;
            const numBars = group.values.length;
            const totalBarsWidth = numBars * barWidth + (numBars - 1) * barGap;
            const startX = groupX - totalBarsWidth / 2;

            return (
              <G key={`group-${gi}`}>
                {group.values.map((bar, bi) => {
                  const barH = (bar.value / maxVal) * plotHeight;
                  const x = startX + bi * (barWidth + barGap);
                  const y = padding.top + plotHeight - barH;
                  return (
                    <Rect
                      key={`bar-${gi}-${bi}`}
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(barH, 1)}
                      fill={bar.color}
                      rx={3}
                      ry={3}
                    />
                  );
                })}
                <SvgText
                  x={groupX}
                  y={chartHeight - padding.bottom + 16}
                  fill={Colors.textSecondary}
                  fontSize={10}
                  textAnchor="middle"
                >
                  {group.label.length > 10 ? group.label.substring(0, 10) + '…' : group.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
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
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.sm,
  },
  legendLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  chartWrap: {
    overflow: 'hidden',
    borderRadius: BorderRadius.sm,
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
