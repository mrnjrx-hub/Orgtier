import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import GoalCard from '@/components/GoalCard';
import ActivityCard from '@/components/ActivityCard';
import { Task } from '@/lib/types';

function StatCard({
  icon,
  label,
  value,
  color,
  onPress,
}: {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.statCard} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.statIconBox, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as never} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function FocusTaskItem({
  task,
  activityName,
  isOverdue,
  isDueToday,
  onToggle,
  onPress,
}: {
  task: Task;
  activityName: string;
  isOverdue: boolean;
  isDueToday: boolean;
  onToggle: () => void;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.focusTask} onPress={onPress} activeOpacity={0.7}>
      <TouchableOpacity onPress={onToggle} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons
          name={
            task.status === 'completed'
              ? 'checkmark-circle'
              : task.status === 'in_progress'
              ? 'time'
              : ('ellipse-outline' as never)
          }
          size={22}
          color={
            task.status === 'completed'
              ? Colors.green
              : task.status === 'in_progress'
              ? '#1565C0'
              : Colors.textMuted
          }
        />
      </TouchableOpacity>
      <View style={styles.focusTaskContent}>
        <Text
          style={[
            styles.focusTaskTitle,
            task.status === 'completed' && styles.focusTaskCompleted,
          ]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        <Text style={styles.focusTaskMeta} numberOfLines={1}>
          {activityName}
        </Text>
      </View>
      <View style={styles.focusTaskRight}>
        {task.priority === 'high' && (
          <View style={[styles.priorityIndicator, { backgroundColor: Colors.red }]} />
        )}
        {isOverdue && (
          <View style={[styles.dueBadge, { backgroundColor: `${Colors.red}15` }]}>
            <Text style={[styles.dueBadgeText, { color: Colors.red }]}>!</Text>
          </View>
        )}
        {isDueToday && !isOverdue && (
          <View style={[styles.dueBadge, { backgroundColor: `${Colors.amber}15` }]}>
            <Ionicons name="today-outline" size={10} color={Colors.amber} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const { t } = useLanguage();
  const { goals, activities, tasks, settings, isLoading, updateTask } = useApp();

  const activeGoals = goals.filter((g) => g.status === 'in_progress').length;
  const achievedGoals = goals.filter((g) => g.status === 'achieved').length;
  const totalDistance = activities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
  const totalCost = totalDistance * settings.travelRatePerKm;

  const recentGoals = goals.slice(0, 3);
  const recentActivities = activities.slice(0, 3);

  // Focus Mode: tasks due today or high priority
  const todayStr = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today.toISOString().split('T')[0];
  }, []);

  const focusTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (task.status === 'completed') return false;
        const isDueToday = task.dueDate && task.dueDate.startsWith(todayStr);
        const isOverdue = task.dueDate && task.dueDate < todayStr;
        const isHighPriority = task.priority === 'high';
        return isDueToday || isOverdue || isHighPriority;
      })
      .sort((a, b) => {
        // Overdue first, then today, then high priority
        const aOverdue = a.dueDate && a.dueDate < todayStr ? 0 : 1;
        const bOverdue = b.dueDate && b.dueDate < todayStr ? 0 : 1;
        if (aOverdue !== bOverdue) return aOverdue - bOverdue;

        const aDueToday = a.dueDate && a.dueDate.startsWith(todayStr) ? 0 : 1;
        const bDueToday = b.dueDate && b.dueDate.startsWith(todayStr) ? 0 : 1;
        if (aDueToday !== bDueToday) return aDueToday - bDueToday;

        const aPrio = a.priority === 'high' ? 0 : 1;
        const bPrio = b.priority === 'high' ? 0 : 1;
        return aPrio - bPrio;
      });
  }, [tasks, todayStr]);

  const overdueTasks = focusTasks.filter(
    (t) => t.dueDate && t.dueDate < todayStr
  ).length;
  const dueTodayTasks = focusTasks.filter(
    (t) => t.dueDate && t.dueDate.startsWith(todayStr)
  ).length;
  const completedToday = tasks.filter(
    (t) =>
      t.status === 'completed' &&
      t.updatedAt &&
      t.updatedAt.startsWith(todayStr)
  ).length;

  const getActivityName = (activityId: string) =>
    activities.find((a) => a.id === activityId)?.name || '';

  const isTaskOverdue = (task: Task) =>
    !!task.dueDate && task.dueDate < todayStr && task.status !== 'completed';
  const isTaskDueToday = (task: Task) =>
    !!task.dueDate && task.dueDate.startsWith(todayStr) && task.status !== 'completed';

  const handleToggleTask = async (task: Task) => {
    const nextStatus =
      task.status === 'pending'
        ? 'in_progress'
        : task.status === 'in_progress'
        ? 'completed'
        : 'pending';
    await updateTask({
      ...task,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader title={t('dashboard_title')} subtitle="OrgTier" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome banner */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>{t('dashboard_welcome')}</Text>
            <Text style={styles.bannerSubtitle}>{t('dashboard_overview')}</Text>
          </View>
          <Ionicons name="business" size={40} color="rgba(45,122,120,0.4)" />
        </View>

        {/* Focus Mode Section */}
        {(focusTasks.length > 0 || completedToday > 0) && (
          <View style={styles.focusSection}>
            <View style={styles.focusHeader}>
              <Ionicons name="flash" size={18} color={Colors.amber} />
              <Text style={styles.focusSectionTitle}>{t('focus_title')}</Text>
            </View>

            {/* Focus stats */}
            <View style={styles.focusStats}>
              {overdueTasks > 0 && (
                <View style={[styles.focusStat, { backgroundColor: `${Colors.red}15` }]}>
                  <Ionicons name="alert-circle" size={14} color={Colors.red} />
                  <Text style={[styles.focusStatText, { color: Colors.red }]}>
                    {overdueTasks} {t('focus_overdue')}
                  </Text>
                </View>
              )}
              {dueTodayTasks > 0 && (
                <View style={[styles.focusStat, { backgroundColor: `${Colors.amber}15` }]}>
                  <Ionicons name="today" size={14} color={Colors.amber} />
                  <Text style={[styles.focusStatText, { color: Colors.amber }]}>
                    {dueTodayTasks} {t('focus_due_today')}
                  </Text>
                </View>
              )}
              {completedToday > 0 && (
                <View style={[styles.focusStat, { backgroundColor: `${Colors.green}15` }]}>
                  <Ionicons name="checkmark-circle" size={14} color={Colors.green} />
                  <Text style={[styles.focusStatText, { color: Colors.green }]}>
                    {completedToday} {t('focus_completed_today')}
                  </Text>
                </View>
              )}
            </View>

            {/* Focus task list */}
            {focusTasks.slice(0, 8).map((task) => (
              <FocusTaskItem
                key={task.id}
                task={task}
                activityName={getActivityName(task.activityId)}
                isOverdue={isTaskOverdue(task)}
                isDueToday={isTaskDueToday(task)}
                onToggle={() => handleToggleTask(task)}
                onPress={() => router.push(`/tasks/new?editId=${task.id}` as never)}
              />
            ))}

            {focusTasks.length === 0 && completedToday > 0 && (
              <View style={styles.focusEmpty}>
                <Ionicons name="checkmark-done" size={24} color={Colors.green} />
                <Text style={styles.focusEmptyText}>{t('focus_no_tasks')}</Text>
              </View>
            )}
          </View>
        )}

        {/* Quick Stats */}
        <Text style={styles.sectionTitle}>{t('dashboard_quick_stats')}</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="flag"
            label={t('analytics_total_goals')}
            value={goals.length}
            color={Colors.secondary}
            onPress={() => router.push('/goals')}
          />
          <StatCard
            icon="trending-up"
            label={t('analytics_active_goals')}
            value={activeGoals}
            color={Colors.amber}
            onPress={() => router.push('/goals')}
          />
          <StatCard
            icon="checkmark-circle"
            label={t('status_achieved')}
            value={achievedGoals}
            color={Colors.green}
            onPress={() => router.push('/goals')}
          />
          <StatCard
            icon="layers"
            label={t('analytics_total_activities')}
            value={activities.length}
            color={Colors.primary}
            onPress={() => router.push('/activities')}
          />
          <StatCard
            icon="navigate"
            label={t('analytics_total_distance')}
            value={`${totalDistance} km`}
            color={Colors.secondary}
          />
          <StatCard
            icon="cash"
            label={t('analytics_total_cost')}
            value={`${settings.currency} ${totalCost.toLocaleString()}`}
            color={Colors.green}
          />
        </View>

        {/* Recent Goals */}
        {recentGoals.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('dashboard_recent_goals')}</Text>
              <TouchableOpacity onPress={() => router.push('/goals')}>
                <Text style={styles.seeAll}>{t('see_all')} →</Text>
              </TouchableOpacity>
            </View>
            {recentGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onPress={() => router.push(`/goals/${goal.id}` as never)}
              />
            ))}
          </>
        )}

        {/* Recent Activities */}
        {recentActivities.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('dashboard_recent_activities')}</Text>
              <TouchableOpacity onPress={() => router.push('/activities')}>
                <Text style={styles.seeAll}>{t('see_all')} →</Text>
              </TouchableOpacity>
            </View>
            {recentActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onPress={() => router.push(`/activities/${activity.id}` as never)}
                showGoal
              />
            ))}
          </>
        )}

        {/* Empty state */}
        {goals.length === 0 && activities.length === 0 && !isLoading && (
          <View style={styles.emptyState}>
            <Ionicons name="business-outline" size={64} color={Colors.border} />
            <Text style={styles.emptyTitle}>{t('dashboard_welcome')}</Text>
            <Text style={styles.emptyText}>Start by creating your first strategic goal.</Text>
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => router.push('/goals/new' as never)}
            >
              <Ionicons name="add" size={18} color={Colors.white} />
              <Text style={styles.startBtnText}>{t('goal_new')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  banner: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    ...Typography.h2,
    color: Colors.white,
    marginBottom: 4,
  },
  bannerSubtitle: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.7)',
  },

  // Focus section
  focusSection: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: Colors.amber,
    ...Shadows.md,
  },
  focusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  focusSectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  focusStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  focusStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  focusStatText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  focusTask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  focusTaskContent: {
    flex: 1,
  },
  focusTaskTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  focusTaskCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  focusTaskMeta: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 1,
  },
  focusTaskRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priorityIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dueBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dueBadgeText: {
    ...Typography.caption,
    fontWeight: '700',
    fontSize: 12,
  },
  focusEmpty: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  focusEmptyText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },

  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  seeAll: {
    ...Typography.body,
    color: Colors.secondary,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    width: '31%',
    alignItems: 'center',
    ...Shadows.sm,
  },
  statIconBox: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    ...Typography.h4,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  startBtnText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: '600',
  },
});
