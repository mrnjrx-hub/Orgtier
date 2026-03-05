import React, { useRef, useEffect } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { GoalStatus, ActivityStatus, ActivityPriority, TaskStatus } from '@/lib/types';
import { Colors, Typography, BorderRadius, Spacing } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { TranslationKey } from '@/lib/i18n';

type StatusType = GoalStatus | ActivityStatus | ActivityPriority | TaskStatus;

interface StatusBadgeProps {
  status: StatusType;
  size?: 'sm' | 'md';
  animate?: boolean;
}

function getStatusConfig(status: StatusType): { key: TranslationKey; color: string; bg: string } {
  switch (status) {
    case 'planned':
      return { key: 'status_planned', color: Colors.textSecondary, bg: '#EDF2F1' };
    case 'in_progress':
      return { key: 'status_in_progress', color: '#1565C0', bg: '#E3F2FD' };
    case 'achieved':
    case 'completed':
      return { key: status === 'achieved' ? 'status_achieved' : 'status_completed', color: Colors.green, bg: '#E8F5E9' };
    case 'on_hold':
      return { key: 'status_on_hold', color: Colors.amber, bg: '#FFF8E1' };
    case 'cancelled':
      return { key: 'status_cancelled', color: Colors.red, bg: '#FFEBEE' };
    case 'pending':
      return { key: 'status_pending', color: Colors.textSecondary, bg: '#EDF2F1' };
    case 'low':
      return { key: 'priority_low', color: Colors.green, bg: '#E8F5E9' };
    case 'medium':
      return { key: 'priority_medium', color: Colors.amber, bg: '#FFF8E1' };
    case 'high':
      return { key: 'priority_high', color: Colors.priorityHigh, bg: '#FFF3E0' };
    case 'critical':
      return { key: 'priority_critical', color: Colors.red, bg: '#FFEBEE' };
    default:
      return { key: 'status_planned', color: Colors.textSecondary, bg: '#EDF2F1' };
  }
}

export default function StatusBadge({ status, size = 'md', animate = false }: StatusBadgeProps) {
  const { t } = useLanguage();
  const config = getStatusConfig(status);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (animate) {
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.15, useNativeDriver: true, tension: 300, friction: 10 }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 10 }),
      ]).start();
    }
  }, [status, animate, scaleAnim]);

  const containerStyle = [
    styles.container,
    size === 'sm' && styles.containerSm,
    { backgroundColor: config.bg },
  ];

  const textStyle = [
    styles.text,
    size === 'sm' && styles.textSm,
    { color: config.color },
  ];

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale: scaleAnim }] }]}>
      <Text style={textStyle}>{t(config.key)}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
  },
  containerSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    ...Typography.label,
    fontSize: 11,
  },
  textSm: {
    fontSize: 10,
  },
});
