import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import { GoalStatus, ActivityPriority } from '@/lib/types';

interface BarChartItemProps {
  label: string;
  value: number;
  total: number;
  color: string;
}

function BarChartItem({ label, value, total, color }: BarChartItemProps) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <View style={barStyles.row}>
      <Text style={barStyles.label} numberOfLines={1}>{label}</Text>
      <View style={barStyles.barTrack}>
        <View style={[barStyles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={barStyles.value}>{value}</Text>
    </View>
  );
}

const barStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    width: 80,
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.round,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: BorderRadius.round,
  },
  value: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    width: 24,
    textAlign: 'right',
    fontWeight: '600',
  },
});

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}

function StatCard({ icon, label, value, sub, color }: StatCardProps) {
  return (
    <View style={[statStyles.card, { borderLeftColor: color }]}>
      <View style={[statStyles.iconBox, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as never} size={20} color={color} />
      </View>
      <View style={statStyles.content}>
        <Text style={statStyles.label}>{label}</Text>
        <Text style={statStyles.value}>{value}</Text>
        {!!sub && <Text style={statStyles.sub}>{sub}</Text>}
      </View>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
    ...Shadows.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { flex: 1 },
  label: { ...Typography.label, color: Colors.textMuted },
  value: { ...Typography.h3, color: Colors.textPrimary, marginTop: 2 },
  sub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 1 },
});

export default function AnalyticsScreen() {
  const { t } = useLanguage();
  const { goals, activities, settings } = useApp();

  // Goal stats
  const goalsByStatus: Record<GoalStatus, number> = {
    planned: 0, in_progress: 0, achieved: 0, on_hold: 0,
  };
  goals.forEach((g) => { goalsByStatus[g.status]++; });

  // Activity stats
  const actByPriority: Record<ActivityPriority, number> = {
    low: 0, medium: 0, high: 0, critical: 0,
  };
  activities.forEach((a) => { actByPriority[a.priority]++; });

  const totalDistance = activities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
  const totalCost = totalDistance * settings.travelRatePerKm;
  const avgDistance = activities.length > 0
    ? Math.round(totalDistance / activities.length)
    : 0;

  const completedActivities = activities.filter((a) => a.status === 'completed').length;
  const completionRate = activities.length > 0
    ? Math.round((completedActivities / activities.length) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader title={t('analytics_title')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overview section */}
        <Text style={styles.sectionTitle}>{t('analytics_overview')}</Text>

        <StatCard
          icon="flag"
          label={t('analytics_total_goals')}
          value={goals.length}
          sub={`${goalsByStatus.in_progress} ${t('status_in_progress')} · ${goalsByStatus.achieved} ${t('status_achieved')}`}
          color={Colors.secondary}
        />
        <StatCard
          icon="layers"
          label={t('analytics_total_activities')}
          value={activities.length}
          sub={`${completionRate}% completion rate`}
          color={Colors.primary}
        />
        <StatCard
          icon="navigate"
          label={t('analytics_total_distance')}
          value={`${totalDistance} km`}
          sub={`Avg ${avgDistance} km/activity`}
          color={Colors.amber}
        />
        <StatCard
          icon="cash"
          label={t('analytics_total_cost')}
          value={`${settings.currency} ${totalCost.toLocaleString()}`}
          sub={`${settings.travelRatePerKm} ${settings.currency}/${t('km_unit')}`}
          color={Colors.green}
        />

        {/* Goals by status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('analytics_by_status')}</Text>
          <BarChartItem
            label={t('status_in_progress')}
            value={goalsByStatus.in_progress}
            total={goals.length}
            color="#1565C0"
          />
          <BarChartItem
            label={t('status_planned')}
            value={goalsByStatus.planned}
            total={goals.length}
            color={Colors.textSecondary}
          />
          <BarChartItem
            label={t('status_achieved')}
            value={goalsByStatus.achieved}
            total={goals.length}
            color={Colors.green}
          />
          <BarChartItem
            label={t('status_on_hold')}
            value={goalsByStatus.on_hold}
            total={goals.length}
            color={Colors.amber}
          />
        </View>

        {/* Activities by priority */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('analytics_by_priority')}</Text>
          <BarChartItem
            label={t('priority_critical')}
            value={actByPriority.critical}
            total={activities.length}
            color={Colors.red}
          />
          <BarChartItem
            label={t('priority_high')}
            value={actByPriority.high}
            total={activities.length}
            color={Colors.priorityHigh}
          />
          <BarChartItem
            label={t('priority_medium')}
            value={actByPriority.medium}
            total={activities.length}
            color={Colors.amber}
          />
          <BarChartItem
            label={t('priority_low')}
            value={actByPriority.low}
            total={activities.length}
            color={Colors.green}
          />
        </View>

        {/* Per-goal breakdown */}
        {goals.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Goals Breakdown</Text>
            {goals.map((goal) => {
              const gActivities = activities.filter((a) => a.goalId === goal.id);
              const gDistance = gActivities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
              const gCost = gDistance * settings.travelRatePerKm;
              return (
                <View key={goal.id} style={styles.goalRow}>
                  <View style={styles.goalRowLeft}>
                    <Text style={styles.goalRowTitle} numberOfLines={1}>{goal.title}</Text>
                    <Text style={styles.goalRowSub}>
                      {gActivities.length} activities · {gDistance} km · {settings.currency} {gCost.toLocaleString()}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  cardTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  goalRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  goalRowLeft: { flex: 1 },
  goalRowTitle: { ...Typography.body, color: Colors.textPrimary, fontWeight: '600' },
  goalRowSub: { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
});
