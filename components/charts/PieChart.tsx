import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { Colors, Spacing, Typography, BorderRadius } from '@/lib/theme';

interface PieSlice {
  label: string;
  value: number;
  color: string;
}

interface PieChartProps {
  data: PieSlice[];
  size?: number;
  innerRadius?: number;
  title?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return [
    'M', start.x, start.y,
    'A', r, r, 0, largeArcFlag, 0, end.x, end.y,
    'L', cx, cy,
    'Z',
  ].join(' ');
}

export default function PieChart({ data, size = 160, innerRadius = 0, title }: PieChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 4;

  if (total === 0) {
    return (
      <View style={styles.container}>
        {!!title && <Text style={styles.title}>{title}</Text>}
        <View style={[styles.emptyCircle, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={styles.emptyText}>0%</Text>
        </View>
      </View>
    );
  }

  let currentAngle = 0;
  const slices = data.filter(d => d.value > 0).map((slice) => {
    const sliceAngle = (slice.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    currentAngle = endAngle;

    // Handle full circle case
    if (sliceAngle >= 359.99) {
      return {
        ...slice,
        path: `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`,
        percentage: Math.round((slice.value / total) * 100),
      };
    }

    return {
      ...slice,
      path: describeArc(cx, cy, radius, startAngle, endAngle),
      percentage: Math.round((slice.value / total) * 100),
    };
  });

  return (
    <View style={styles.container}>
      {!!title && <Text style={styles.title}>{title}</Text>}
      <View style={styles.chartRow}>
        <Svg width={size} height={size}>
          <G>
            {slices.map((slice, i) => (
              <Path key={i} d={slice.path} fill={slice.color} />
            ))}
          </G>
          {innerRadius > 0 && (
            <Path
              d={`M ${cx} ${cy - innerRadius} A ${innerRadius} ${innerRadius} 0 1 1 ${cx - 0.01} ${cy - innerRadius} Z`}
              fill={Colors.cardBg}
            />
          )}
        </Svg>
        <View style={styles.legend}>
          {slices.map((slice, i) => (
            <View key={i} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: slice.color }]} />
              <View style={styles.legendText}>
                <Text style={styles.legendLabel} numberOfLines={1}>{slice.label}</Text>
                <Text style={styles.legendValue}>{slice.value} ({slice.percentage}%)</Text>
              </View>
            </View>
          ))}
        </View>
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
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  legend: {
    flex: 1,
    gap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.sm,
  },
  legendText: {
    flex: 1,
  },
  legendLabel: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  legendValue: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  emptyCircle: {
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  emptyText: {
    ...Typography.h3,
    color: Colors.textMuted,
  },
});
