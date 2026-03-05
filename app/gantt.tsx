import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';



const ROW_HEIGHT = 40;
const LABEL_WIDTH = 140;
const DAY_WIDTH = 18;
const HEADER_HEIGHT = 50;

const STATUS_COLORS: Record<string, string> = {
  planned: Colors.textSecondary,
  in_progress: '#1565C0',
  achieved: Colors.green,
  on_hold: Colors.amber,
  completed: Colors.green,
  cancelled: Colors.red,
};

function parseDate(d: string): Date | null {
  if (!d) return null;
  const parsed = new Date(d);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function daysBetween(a: Date, b: Date): number {
  return Math.ceil((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function formatMonth(date: Date): string {
  return date.toLocaleDateString('en', { month: 'short', year: '2-digit' });
}

interface GanttRow {
  id: string;
  label: string;
  startDate: Date;
  endDate: Date;
  status: string;
  isGoal: boolean;
  goalId?: string;
}

export default function GanttScreen() {
  const { t } = useLanguage();
  const { goals, activities } = useApp();
  const [expandedGoals, setExpandedGoals] = useState<Set<string>>(new Set(goals.map(g => g.id)));

  const toggleGoal = (id: string) => {
    setExpandedGoals(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const { rows, timelineStart, timelineDays, months } = useMemo(() => {
    const allRows: GanttRow[] = [];
    let earliest: Date | null = null;
    let latest: Date | null = null;

    // Build rows from goals and their activities
    goals.forEach(goal => {
      const startD = parseDate(goal.startDate);
      const endD = parseDate(goal.endDate);
      if (startD && endD) {
        allRows.push({
          id: goal.id,
          label: goal.title,
          startDate: startD,
          endDate: endD,
          status: goal.status,
          isGoal: true,
        });
        if (!earliest || startD < earliest) earliest = startD;
        if (!latest || endD > latest) latest = endD;
      }

      if (expandedGoals.has(goal.id)) {
        const goalActivities = activities.filter(a => a.goalId === goal.id);
        goalActivities.forEach(act => {
          const aStart = parseDate(act.startDate);
          const aEnd = parseDate(act.endDate);
          if (aStart && aEnd) {
            allRows.push({
              id: act.id,
              label: act.name,
              startDate: aStart,
              endDate: aEnd,
              status: act.status,
              isGoal: false,
              goalId: goal.id,
            });
            if (!earliest || aStart < earliest) earliest = aStart;
            if (!latest || aEnd > latest) latest = aEnd;
          }
        });
      }
    });

    // Add unlinked activities
    const unlinked = activities.filter(a => !a.goalId || !goals.find(g => g.id === a.goalId));
    unlinked.forEach(act => {
      const aStart = parseDate(act.startDate);
      const aEnd = parseDate(act.endDate);
      if (aStart && aEnd) {
        allRows.push({
          id: act.id,
          label: act.name,
          startDate: aStart,
          endDate: aEnd,
          status: act.status,
          isGoal: false,
        });
        if (!earliest || aStart < earliest) earliest = aStart;
        if (!latest || aEnd > latest) latest = aEnd;
      }
    });

    if (!earliest || !latest) {
      earliest = new Date();
      latest = new Date();
      latest.setMonth(latest.getMonth() + 3);
    }

    // Pad timeline 7 days on each side
    const timeStart = new Date(earliest);
    timeStart.setDate(timeStart.getDate() - 7);
    const timeEnd = new Date(latest);
    timeEnd.setDate(timeEnd.getDate() + 7);
    const totalDays = Math.max(daysBetween(timeStart, timeEnd), 30);

    // Generate month markers
    const monthMarkers: { label: string; offsetDays: number }[] = [];
    const monthCursor = new Date(timeStart.getFullYear(), timeStart.getMonth(), 1);
    while (monthCursor <= timeEnd) {
      const offset = daysBetween(timeStart, monthCursor);
      if (offset >= 0) {
        monthMarkers.push({ label: formatMonth(monthCursor), offsetDays: offset });
      }
      monthCursor.setMonth(monthCursor.getMonth() + 1);
    }

    return {
      rows: allRows,
      timelineStart: timeStart,
      timelineDays: totalDays,
      months: monthMarkers,
    };
  }, [goals, activities, expandedGoals]);

  const timelineWidth = timelineDays * DAY_WIDTH;
  const todayOffset = daysBetween(timelineStart, new Date());

  const renderRow = (row: GanttRow, index: number) => {
    const startOffset = daysBetween(timelineStart, row.startDate);
    const duration = Math.max(daysBetween(row.startDate, row.endDate), 1);
    const left = startOffset * DAY_WIDTH;
    const width = duration * DAY_WIDTH;
    const color = STATUS_COLORS[row.status] || Colors.textSecondary;

    return (
      <View key={row.id} style={[styles.row, index % 2 === 0 && styles.rowAlt]}>
        <View style={[styles.barContainer, { width: timelineWidth }]}>
          <View
            style={[
              styles.bar,
              {
                left: Math.max(left, 0),
                width: Math.max(width, 4),
                backgroundColor: color,
                height: row.isGoal ? 22 : 16,
                borderRadius: row.isGoal ? 4 : 8,
                opacity: row.isGoal ? 1 : 0.85,
              },
            ]}
          >
            {width > 50 && (
              <Text style={styles.barLabel} numberOfLines={1}>
                {row.label}
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  const isEmpty = goals.length === 0 && activities.length === 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader title={t('gantt_title')} subtitle={t('gantt_subtitle')} />

      {isEmpty ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={56} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>{t('gantt_empty')}</Text>
          <Text style={styles.emptySubtitle}>{t('gantt_empty_hint')}</Text>
        </View>
      ) : (
        <>
          {/* Legend */}
          <View style={styles.legendBar}>
            {[
              { key: 'status_planned', color: STATUS_COLORS.planned },
              { key: 'status_in_progress', color: STATUS_COLORS.in_progress },
              { key: 'status_achieved', color: STATUS_COLORS.achieved },
              { key: 'status_on_hold', color: STATUS_COLORS.on_hold },
            ].map(item => (
              <View key={item.key} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <Text style={styles.legendText}>{t(item.key as any)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.chartArea}>
            {/* Labels Column */}
            <ScrollView style={styles.labelsColumn} showsVerticalScrollIndicator={false}>
              <View style={{ height: HEADER_HEIGHT, justifyContent: 'flex-end', paddingBottom: 6 }}>
                <Text style={styles.labelHeader}>{t('gantt_items')}</Text>
              </View>
              {rows.map((row, idx) => (
                <TouchableOpacity
                  key={row.id}
                  style={[styles.labelRow, idx % 2 === 0 && styles.rowAlt]}
                  onPress={row.isGoal ? () => toggleGoal(row.id) : undefined}
                  activeOpacity={row.isGoal ? 0.6 : 1}
                >
                  {row.isGoal ? (
                    <Ionicons
                      name={expandedGoals.has(row.id) ? 'chevron-down' : 'chevron-forward'}
                      size={14}
                      color={Colors.secondary}
                      style={{ marginRight: 4 }}
                    />
                  ) : (
                    <View style={{ width: 18 }} />
                  )}
                  <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[row.status] || Colors.textMuted }]} />
                  <Text
                    style={[styles.labelText, row.isGoal && styles.labelTextGoal]}
                    numberOfLines={1}
                  >
                    {row.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Timeline Area */}
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.timelineScroll}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Month headers */}
                <View style={[styles.monthRow, { width: timelineWidth }]}>
                  {months.map((m, i) => (
                    <Text
                      key={i}
                      style={[
                        styles.monthLabel,
                        { left: m.offsetDays * DAY_WIDTH },
                      ]}
                    >
                      {m.label}
                    </Text>
                  ))}
                </View>

                {/* Bars */}
                <View style={{ position: 'relative' }}>
                  {/* Today line */}
                  {todayOffset >= 0 && todayOffset <= timelineDays && (
                    <View
                      style={[
                        styles.todayLine,
                        { left: todayOffset * DAY_WIDTH, height: rows.length * ROW_HEIGHT },
                      ]}
                    />
                  )}
                  {rows.map((row, idx) => renderRow(row, idx))}
                </View>
              </ScrollView>
            </ScrollView>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  legendBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  chartArea: {
    flex: 1,
    flexDirection: 'row',
  },
  labelsColumn: {
    width: LABEL_WIDTH,
    backgroundColor: Colors.cardBg,
    borderRightWidth: 1,
    borderRightColor: Colors.divider,
  },
  labelHeader: {
    ...Typography.label,
    color: Colors.textMuted,
    paddingHorizontal: Spacing.sm,
  },
  labelRow: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.divider,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  labelText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  labelTextGoal: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  timelineScroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  monthRow: {
    height: HEADER_HEIGHT,
    justifyContent: 'flex-end',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.cardBg,
  },
  monthLabel: {
    position: 'absolute',
    ...Typography.label,
    color: Colors.textMuted,
    bottom: 6,
  },
  row: {
    height: ROW_HEIGHT,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.divider,
  },
  rowAlt: {
    backgroundColor: 'rgba(244, 247, 246, 0.5)',
  },
  barContainer: {
    position: 'relative',
    height: '100%',
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  barLabel: {
    fontSize: 9,
    color: Colors.white,
    fontWeight: '600',
  },
  todayLine: {
    position: 'absolute',
    width: 2,
    backgroundColor: Colors.red,
    zIndex: 10,
    top: 0,
  },
});
