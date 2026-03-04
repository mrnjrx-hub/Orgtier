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
import ProgressBar from '@/components/ProgressBar';
import ActivityCard from '@/components/ActivityCard';

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Ionicons name={icon as never} size={16} color={Colors.secondary} style={infoStyles.icon} />
      <View style={infoStyles.content}>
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
  icon: { marginTop: 2, width: 20 },
  content: { flex: 1 },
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

export default function GoalDetailScreen() {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    getGoalById,
    getActivitiesForGoal,
    getGoalProgress,
    getTotalDistanceForGoal,
    getTotalCostForGoal,
    deleteGoal,
    settings,
  } = useApp();

  const goal = getGoalById(id);
  const activities = getActivitiesForGoal(id);
  const progress = getGoalProgress(id);
  const totalDistance = getTotalDistanceForGoal(id);
  const totalCost = getTotalCostForGoal(id);

  if (!goal) {
    return (
      <View style={styles.container}>
        <AppHeader title="Goal" canGoBack />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Goal not found.</Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(t('goal_delete'), t('goal_delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteGoal(goal.id);
          router.replace('/goals');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={goal.title}
        canGoBack
        rightAction={{ icon: 'create-outline', onPress: () => router.push(`/goals/new?editId=${goal.id}` as never) }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status & Progress card */}
        <View style={styles.card}>
          <View style={styles.statusRow}>
            <StatusBadge status={goal.status} animate />
            <Text style={styles.progressLabel}>{t('goal_progress')}: {progress}%</Text>
          </View>
          <View style={styles.progressWrap}>
            <ProgressBar progress={progress} height={8} showLabel={false} animated />
          </View>
        </View>

        {/* Analytics widget */}
        <View style={styles.analyticsWidget}>
          <View style={styles.widgetHeader}>
            <Ionicons name="analytics-outline" size={18} color={Colors.secondary} />
            <Text style={styles.widgetTitle}>{t('analytics_overview')}</Text>
          </View>
          <View style={styles.widgetStats}>
            <View style={styles.widgetStat}>
              <Text style={styles.widgetStatNum}>{activities.length}</Text>
              <Text style={styles.widgetStatLabel}>{t('goal_analytics_activities')}</Text>
            </View>
            <View style={styles.widgetDivider} />
            <View style={styles.widgetStat}>
              <Text style={styles.widgetStatNum}>{totalDistance} km</Text>
              <Text style={styles.widgetStatLabel}>{t('goal_analytics_total_distance')}</Text>
            </View>
            <View style={styles.widgetDivider} />
            <View style={styles.widgetStat}>
              <Text style={[styles.widgetStatNum, { fontSize: 13 }]}>
                {settings.currency} {totalCost.toLocaleString()}
              </Text>
              <Text style={styles.widgetStatLabel}>{t('goal_analytics_total_cost')}</Text>
            </View>
          </View>
        </View>

        {/* Goal details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('goal_title')}</Text>
          <InfoRow icon="calendar-outline" label={t('goal_period')} value={`${formatDate(goal.startDate)} – ${formatDate(goal.endDate)}`} />
          {!!goal.description && (
            <View style={infoStyles.row}>
              <Ionicons name="document-text-outline" size={16} color={Colors.secondary} style={infoStyles.icon} />
              <View style={infoStyles.content}>
                <Text style={infoStyles.label}>{t('goal_description')}</Text>
                <Text style={infoStyles.value}>{goal.description}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Activities section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t('activities_title')} ({activities.length})
          </Text>
          <TouchableOpacity
            style={styles.addActivityBtn}
            onPress={() => router.push(`/activities/new?goalId=${goal.id}` as never)}
          >
            <Ionicons name="add" size={16} color={Colors.white} />
            <Text style={styles.addActivityBtnText}>{t('activity_new')}</Text>
          </TouchableOpacity>
        </View>

        {activities.length === 0 ? (
          <View style={styles.emptyActivities}>
            <Ionicons name="layers-outline" size={36} color={Colors.border} />
            <Text style={styles.emptyText}>{t('activities_empty')}</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => router.push(`/activities/new?goalId=${goal.id}` as never)}
            >
              <Text style={styles.addBtnText}>{t('activity_new')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onPress={() => router.push(`/activities/${activity.id}` as never)}
            />
          ))
        )}

        {/* Delete button */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.red} />
          <Text style={styles.deleteBtnText}>{t('goal_delete')}</Text>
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
  notFoundText: { ...Typography.body, color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  cardTitle: {
    ...Typography.label,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  progressLabel: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '600' },
  progressWrap: { marginTop: 4 },
  analyticsWidget: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  widgetTitle: { ...Typography.h4, color: Colors.white },
  widgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  widgetStat: { alignItems: 'center', flex: 1 },
  widgetStatNum: {
    ...Typography.h3,
    color: Colors.white,
    textAlign: 'center',
  },
  widgetStatLabel: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: 2,
  },
  widgetDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginVertical: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  sectionTitle: { ...Typography.h4, color: Colors.textPrimary },
  addActivityBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  addActivityBtnText: { ...Typography.bodySmall, color: Colors.white, fontWeight: '600' },
  emptyActivities: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  emptyText: { ...Typography.body, color: Colors.textSecondary },
  addBtn: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
  },
  addBtnText: { ...Typography.body, color: Colors.white, fontWeight: '600' },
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
