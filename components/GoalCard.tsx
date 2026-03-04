import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StrategicGoal } from '@/lib/types';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';

interface GoalCardProps {
  goal: StrategicGoal;
  onPress: () => void;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function GoalCard({ goal, onPress }: GoalCardProps) {
  const { t } = useLanguage();
  const { getGoalProgress, getActivitiesForGoal } = useApp();
  const progress = getGoalProgress(goal.id);
  const actCount = getActivitiesForGoal(goal.id).length;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.iconBox}>
            <Ionicons name="flag" size={16} color={Colors.secondary} />
          </View>
          <Text style={styles.title} numberOfLines={2}>{goal.title}</Text>
        </View>
        <StatusBadge status={goal.status} size="sm" />
      </View>

      {!!goal.description && (
        <Text style={styles.description} numberOfLines={2}>
          {goal.description}
        </Text>
      )}

      <View style={styles.progressSection}>
        <View style={styles.progressLabelRow}>
          <Text style={styles.progressLabel}>{t('goal_progress')}</Text>
          <Text style={styles.progressPct}>{progress}%</Text>
        </View>
        <ProgressBar progress={progress} showLabel={false} animated />
      </View>

      <View style={styles.footer}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
          <Text style={styles.metaText}>
            {formatDate(goal.startDate)} – {formatDate(goal.endDate)}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="layers-outline" size={12} color={Colors.textMuted} />
          <Text style={styles.metaText}>
            {actCount} {t('goal_activities_count')}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: Spacing.sm,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  title: {
    ...Typography.h4,
    color: Colors.textPrimary,
    flex: 1,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    marginLeft: 36,
  },
  progressSection: {
    marginBottom: Spacing.sm,
    marginLeft: 36,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    ...Typography.label,
    color: Colors.textMuted,
  },
  progressPct: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginLeft: 36,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  metaText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
});
