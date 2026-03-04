import React from 'react';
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

export default function DashboardScreen() {
  const { t } = useLanguage();
  const { goals, activities, settings, isLoading } = useApp();

  const activeGoals = goals.filter((g) => g.status === 'in_progress').length;
  const achievedGoals = goals.filter((g) => g.status === 'achieved').length;
  const totalDistance = activities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
  const totalCost = totalDistance * settings.travelRatePerKm;

  const recentGoals = goals.slice(0, 3);
  const recentActivities = activities.slice(0, 3);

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
                <Text style={styles.seeAll}>See all →</Text>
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
                <Text style={styles.seeAll}>See all →</Text>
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
