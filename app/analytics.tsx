import React, { useMemo } from 'react';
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
import PieChart from '@/components/charts/PieChart';
import BarChart from '@/components/charts/BarChart';
import HistogramChart from '@/components/charts/HistogramChart';
import { GoalStatus, ActivityPriority, TaskStatus } from '@/lib/types';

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
  const { goals, activities, tasks, products, suppliers, settings } = useApp();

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

  // Task stats
  const tasksByStatus = useMemo(() => {
    const counts: Record<TaskStatus, number> = { pending: 0, in_progress: 0, completed: 0 };
    tasks.forEach((tk) => { counts[tk.status]++; });
    return counts;
  }, [tasks]);

  const totalDistance = activities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
  const totalCost = totalDistance * settings.travelRatePerKm;
  const avgDistance = activities.length > 0
    ? Math.round(totalDistance / activities.length)
    : 0;

  const completedActivities = activities.filter((a) => a.status === 'completed').length;
  const completionRate = activities.length > 0
    ? Math.round((completedActivities / activities.length) * 100)
    : 0;

  // Task completion pie data
  const taskPieData = useMemo(() => [
    { label: t('status_todo'), value: tasksByStatus.pending, color: Colors.textSecondary },
    { label: t('status_in_progress'), value: tasksByStatus.in_progress, color: '#1565C0' },
    { label: t('status_done'), value: tasksByStatus.completed, color: Colors.green },
  ], [tasksByStatus, t]);

  // Budget comparison bar data
  const budgetBarData = useMemo(() => {
    const categoryMap: Record<string, { estimated: number; identified: number }> = {};

    products.forEach(p => {
      const cat = p.category || 'materials';
      if (!categoryMap[cat]) categoryMap[cat] = { estimated: 0, identified: 0 };
      categoryMap[cat].estimated += (p.estimatedUnitPrice || 0) * (p.quantity || 1);
    });

    suppliers.forEach(s => {
      const product = products.find(p => p.id === s.productId);
      if (product) {
        const cat = product.category || 'materials';
        if (!categoryMap[cat]) categoryMap[cat] = { estimated: 0, identified: 0 };
        // Use the best (lowest) supplier price per product
        const qty = product.quantity || 1;
        categoryMap[cat].identified += (s.identifiedUnitPrice || 0) * qty;
      }
    });

    const catLabels: Record<string, string> = {
      materials: t('category_materials'),
      equipment: t('category_equipment'),
      services: t('category_services'),
    };

    return Object.entries(categoryMap).map(([cat, val]) => ({
      label: catLabels[cat] || cat,
      values: [
        { value: val.estimated, color: Colors.primary, legendLabel: t('procurement_estimated_total') },
        { value: val.identified, color: Colors.secondary, legendLabel: t('procurement_identified_total') },
      ],
    }));
  }, [products, suppliers, t]);

  // Price trend histogram — price per product across suppliers
  const priceTrendData = useMemo(() => {
    return products
      .filter(p => {
        const sups = suppliers.filter(s => s.productId === p.id);
        return sups.length > 0;
      })
      .slice(0, 12) // limit to 12 products for readability
      .map(p => {
        const sups = suppliers.filter(s => s.productId === p.id);
        const avgPrice = sups.length > 0
          ? Math.round(sups.reduce((sum, s) => sum + s.identifiedUnitPrice, 0) / sups.length)
          : 0;
        return {
          label: p.name,
          value: avgPrice,
          color: avgPrice > (p.estimatedUnitPrice || 0) ? Colors.red : Colors.secondary,
        };
      });
  }, [products, suppliers]);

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
          sub={`${completionRate}% ${t('analytics_completion_rate')}`}
          color={Colors.primary}
        />
        <StatCard
          icon="checkmark-done"
          label={t('tasks_title')}
          value={tasks.length}
          sub={`${tasksByStatus.completed} ${t('status_done')} · ${tasksByStatus.pending} ${t('status_pending')}`}
          color="#1565C0"
        />
        <StatCard
          icon="navigate"
          label={t('analytics_total_distance')}
          value={`${totalDistance} km`}
          sub={`${t('analytics_avg')} ${avgDistance} km`}
          color={Colors.amber}
        />
        <StatCard
          icon="cash"
          label={t('analytics_total_cost')}
          value={`${settings.currency} ${totalCost.toLocaleString()}`}
          sub={`${settings.travelRatePerKm} ${settings.currency}/${t('km_unit')}`}
          color={Colors.green}
        />

        {/* Task Completion Pie Chart */}
        <View style={styles.card}>
          <PieChart
            data={taskPieData}
            size={140}
            innerRadius={35}
            title={t('analytics_task_completion')}
          />
        </View>

        {/* Budget Comparison Bar Chart */}
        {budgetBarData.length > 0 && (
          <View style={styles.card}>
            <BarChart
              data={budgetBarData}
              height={220}
              title={t('analytics_budget_comparison')}
              legendItems={[
                { label: t('procurement_estimated_total'), color: Colors.primary },
                { label: t('procurement_identified_total'), color: Colors.secondary },
              ]}
              formatValue={(v) =>
                v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` :
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` :
                String(Math.round(v))
              }
            />
          </View>
        )}

        {/* Price Trend Histogram */}
        {priceTrendData.length > 0 && (
          <View style={styles.card}>
            <HistogramChart
              data={priceTrendData}
              height={200}
              title={t('analytics_price_trends')}
              barColor={Colors.secondary}
              formatValue={(v) =>
                v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` :
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` :
                String(Math.round(v))
              }
            />
            <Text style={styles.trendNote}>{t('analytics_price_trend_note')}</Text>
          </View>
        )}

        {/* Goals by status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('analytics_by_status')}</Text>
          {([
            { key: 'in_progress' as GoalStatus, color: '#1565C0' },
            { key: 'planned' as GoalStatus, color: Colors.textSecondary },
            { key: 'achieved' as GoalStatus, color: Colors.green },
            { key: 'on_hold' as GoalStatus, color: Colors.amber },
          ]).map(({ key, color }) => {
            const pct = goals.length > 0 ? (goalsByStatus[key] / goals.length) * 100 : 0;
            return (
              <View key={key} style={styles.barRow}>
                <Text style={styles.barLabel} numberOfLines={1}>{t(`status_${key}` as any)}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                </View>
                <Text style={styles.barValue}>{goalsByStatus[key]}</Text>
              </View>
            );
          })}
        </View>

        {/* Activities by priority */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('analytics_by_priority')}</Text>
          {([
            { key: 'critical' as ActivityPriority, color: Colors.red },
            { key: 'high' as ActivityPriority, color: Colors.priorityHigh },
            { key: 'medium' as ActivityPriority, color: Colors.amber },
            { key: 'low' as ActivityPriority, color: Colors.green },
          ]).map(({ key, color }) => {
            const pct = activities.length > 0 ? (actByPriority[key] / activities.length) * 100 : 0;
            return (
              <View key={key} style={styles.barRow}>
                <Text style={styles.barLabel} numberOfLines={1}>{t(`priority_${key}` as any)}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                </View>
                <Text style={styles.barValue}>{actByPriority[key]}</Text>
              </View>
            );
          })}
        </View>

        {/* Per-goal breakdown */}
        {goals.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('analytics_goals_breakdown')}</Text>
            {goals.map((goal) => {
              const gActivities = activities.filter((a) => a.goalId === goal.id);
              const gDistance = gActivities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
              const gCost = gDistance * settings.travelRatePerKm;
              return (
                <View key={goal.id} style={styles.goalRow}>
                  <View style={styles.goalRowLeft}>
                    <Text style={styles.goalRowTitle} numberOfLines={1}>{goal.title}</Text>
                    <Text style={styles.goalRowSub}>
                      {gActivities.length} {t('nav_activities').toLowerCase()} · {gDistance} km · {settings.currency} {gCost.toLocaleString()}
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
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  barLabel: {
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
  barValue: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    width: 24,
    textAlign: 'right',
    fontWeight: '600',
  },
  goalRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  goalRowLeft: { flex: 1 },
  goalRowTitle: { ...Typography.body, color: Colors.textPrimary, fontWeight: '600' },
  goalRowSub: { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
  trendNote: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
});
