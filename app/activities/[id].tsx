import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import StatusBadge from '@/components/StatusBadge';
import TaskTreeItem from '@/components/TaskTreeItem';

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Ionicons name={icon as never} size={16} color={Colors.secondary} style={{ marginTop: 2, width: 20 }} />
      <View style={{ flex: 1 }}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={infoStyles.value}>{value || '—'}</Text>
      </View>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.sm,
  },
  label: { ...Typography.label, color: Colors.textMuted, marginBottom: 2 },
  value: { ...Typography.body, color: Colors.textPrimary },
});

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
  } catch { return dateStr; }
}

export default function ActivityDetailScreen() {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    activities,
    getGoalById,
    deleteActivity,
    settings,
    getRootTasksForActivity,
    getTasksForActivity,
  } = useApp();

  const activity = activities.find((a) => a.id === id);
  const linkedGoal = activity ? getGoalById(activity.goalId) : undefined;
  const travelCost = activity ? activity.estimatedDistance * settings.travelRatePerKm : 0;

  const rootTasks = activity ? getRootTasksForActivity(activity.id) : [];
  const allActivityTasks = activity ? getTasksForActivity(activity.id) : [];
  const completedTasks = allActivityTasks.filter((t) => t.status === 'completed').length;
  const totalTasks = allActivityTasks.length;

  if (!activity) {
    return (
      <View style={styles.container}>
        <AppHeader title="Activity" canGoBack />
        <View style={styles.notFound}>
          <Text style={{ ...Typography.body, color: Colors.textSecondary }}>Activity not found.</Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(t('activity_delete'), t('activity_delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteActivity(activity.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={activity.name}
        canGoBack
        rightAction={{
          icon: 'create-outline',
          onPress: () => router.push(`/activities/new?editId=${activity.id}` as never),
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status & Priority row */}
        <View style={styles.badgeRow}>
          <StatusBadge status={activity.status} animate />
          <StatusBadge status={activity.priority} />
        </View>

        {/* Travel cost card */}
        {activity.estimatedDistance > 0 && (
          <View style={styles.costCard}>
            <View style={styles.costHeader}>
              <Ionicons name="car-outline" size={20} color={Colors.secondary} />
              <Text style={styles.costTitle}>{t('activity_travel_cost')}</Text>
            </View>
            <Text style={styles.costAmount}>
              {settings.currency} {travelCost.toLocaleString()}
            </Text>
            <Text style={styles.costFormula}>
              {activity.estimatedDistance} {t('km_unit')} × {settings.travelRatePerKm} {settings.currency}/{t('km_unit')}
            </Text>
          </View>
        )}

        {/* Goal link */}
        {linkedGoal && (
          <TouchableOpacity
            style={styles.goalLink}
            onPress={() => router.push(`/goals/${linkedGoal.id}` as never)}
          >
            <Ionicons name="flag-outline" size={16} color={Colors.secondary} />
            <View style={styles.goalLinkContent}>
              <Text style={styles.goalLinkLabel}>{t('activity_linked_goal')}</Text>
              <Text style={styles.goalLinkTitle}>{linkedGoal.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        )}

        {/* Details card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          {!!activity.description && (
            <InfoRow icon="document-text-outline" label={t('activity_description')} value={activity.description} />
          )}
          {!!activity.location && (
            <InfoRow icon="location-outline" label={t('activity_location')} value={activity.location} />
          )}
          <InfoRow
            icon="navigate-outline"
            label={t('activity_distance')}
            value={`${activity.estimatedDistance} ${t('km_unit')}`}
          />
          {(!!activity.startDate || !!activity.endDate) && (
            <InfoRow
              icon="calendar-outline"
              label={t('goal_period')}
              value={`${formatDate(activity.startDate)} – ${formatDate(activity.endDate)}`}
            />
          )}
          {!!activity.observations && (
            <InfoRow icon="clipboard-outline" label={t('activity_observations')} value={activity.observations} />
          )}
        </View>

        {/* Task Tree Section */}
        <View style={styles.taskSection}>
          <View style={styles.taskHeader}>
            <View style={styles.taskHeaderLeft}>
              <Text style={styles.sectionTitle}>{t('tasks_title')}</Text>
              {totalTasks > 0 && (
                <View style={styles.taskCount}>
                  <Text style={styles.taskCountText}>
                    {completedTasks}/{totalTasks}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              style={styles.addTaskBtn}
              onPress={() =>
                router.push(`/tasks/new?activityId=${activity.id}` as never)
              }
            >
              <Ionicons name="add" size={16} color={Colors.white} />
              <Text style={styles.addTaskText}>{t('task_new')}</Text>
            </TouchableOpacity>
          </View>

          {/* Task progress bar */}
          {totalTasks > 0 && (
            <View style={styles.taskProgressBar}>
              <View
                style={[
                  styles.taskProgressFill,
                  {
                    width: `${(completedTasks / totalTasks) * 100}%`,
                    backgroundColor:
                      completedTasks === totalTasks
                        ? Colors.green
                        : Colors.secondary,
                  },
                ]}
              />
            </View>
          )}

          {/* Task tree */}
          {rootTasks.length > 0 ? (
            <View style={styles.taskTree}>
              {rootTasks.map((task) => (
                <TaskTreeItem
                  key={task.id}
                  task={task}
                  depth={0}
                  allTasks={allActivityTasks}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyTasks}>
              <Ionicons name="list-outline" size={32} color={Colors.border} />
              <Text style={styles.emptyTasksText}>{t('tasks_empty')}</Text>
            </View>
          )}
        </View>

        {/* Delete button */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.red} />
          <Text style={styles.deleteBtnText}>{t('activity_delete')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  costCard: {
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  costHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  costTitle: { ...Typography.label, color: 'rgba(255,255,255,0.8)' },
  costAmount: { ...Typography.h2, color: Colors.white, marginBottom: 4 },
  costFormula: { ...Typography.caption, color: 'rgba(255,255,255,0.7)' },
  goalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  goalLinkContent: { flex: 1 },
  goalLinkLabel: { ...Typography.caption, color: Colors.textMuted },
  goalLinkTitle: { ...Typography.body, color: Colors.secondary, fontWeight: '600' },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  cardTitle: { ...Typography.label, color: Colors.textMuted, marginBottom: Spacing.sm },

  // Task section
  taskSection: {
    marginTop: Spacing.md,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  taskHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  taskCount: {
    backgroundColor: `${Colors.secondary}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  taskCountText: {
    ...Typography.caption,
    color: Colors.secondary,
    fontWeight: '700',
  },
  addTaskBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  addTaskText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '600',
  },
  taskProgressBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  taskProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  taskTree: {
    gap: 4,
  },
  emptyTasks: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  emptyTasksText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },

  // Delete
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.red,
    borderRadius: BorderRadius.md,
  },
  deleteBtnText: { ...Typography.body, color: Colors.red, fontWeight: '600' },
});
