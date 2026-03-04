import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProjectActivity } from '@/lib/types';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import StatusBadge from './StatusBadge';

interface ActivityCardProps {
  activity: ProjectActivity;
  onPress: () => void;
  showGoal?: boolean;
}

function getPriorityDot(priority: string): string {
  switch (priority) {
    case 'critical': return Colors.red;
    case 'high': return Colors.priorityHigh;
    case 'medium': return Colors.amber;
    default: return Colors.green;
  }
}

export default function ActivityCard({ activity, onPress, showGoal = false }: ActivityCardProps) {
  const { t } = useLanguage();
  const { getGoalById, settings } = useApp();
  const goal = showGoal ? getGoalById(activity.goalId) : undefined;
  const travelCost = activity.estimatedDistance * settings.travelRatePerKm;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.leftCol}>
          <View style={[styles.priorityDot, { backgroundColor: getPriorityDot(activity.priority) }]} />
        </View>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>{activity.name}</Text>
            <StatusBadge status={activity.status} size="sm" />
          </View>

          {showGoal && goal && (
            <View style={styles.goalTag}>
              <Ionicons name="flag-outline" size={11} color={Colors.secondary} />
              <Text style={styles.goalTagText} numberOfLines={1}>{goal.title}</Text>
            </View>
          )}

          {!!activity.description && (
            <Text style={styles.description} numberOfLines={2}>{activity.description}</Text>
          )}

          <View style={styles.metaRow}>
            {!!activity.location && (
              <View style={styles.metaItem}>
                <Ionicons name="location-outline" size={12} color={Colors.textMuted} />
                <Text style={styles.metaText} numberOfLines={1}>{activity.location}</Text>
              </View>
            )}
            {activity.estimatedDistance > 0 && (
              <View style={styles.metaItem}>
                <Ionicons name="navigate-outline" size={12} color={Colors.textMuted} />
                <Text style={styles.metaText}>{activity.estimatedDistance} {t('km_unit')}</Text>
              </View>
            )}
          </View>

          {activity.estimatedDistance > 0 && (
            <View style={styles.costRow}>
              <Ionicons name="cash-outline" size={12} color={Colors.secondary} />
              <Text style={styles.costText}>
                {settings.currency} {travelCost.toLocaleString()}
              </Text>
            </View>
          )}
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
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  leftCol: {
    paddingTop: 6,
    alignItems: 'center',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h4,
    color: Colors.textPrimary,
    flex: 1,
  },
  goalTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goalTagText: {
    ...Typography.caption,
    color: Colors.secondary,
    flex: 1,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  costText: {
    ...Typography.bodySmall,
    color: Colors.secondary,
    fontWeight: '600',
  },
});
