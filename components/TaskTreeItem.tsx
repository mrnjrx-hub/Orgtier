import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Task } from '@/lib/types';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';

interface TaskTreeItemProps {
  task: Task;
  depth?: number;
  allTasks: Task[];
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'completed':
      return Colors.green;
    case 'in_progress':
      return '#1565C0';
    case 'pending':
    default:
      return Colors.textMuted;
  }
}

function getStatusIcon(status: string): string {
  switch (status) {
    case 'completed':
      return 'checkmark-circle';
    case 'in_progress':
      return 'time';
    case 'pending':
    default:
      return 'ellipse-outline';
  }
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'high':
      return Colors.red;
    case 'medium':
      return Colors.amber;
    case 'low':
    default:
      return Colors.green;
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(d);
    taskDate.setHours(0, 0, 0, 0);

    if (taskDate.getTime() === today.getTime()) return 'Today';
    if (taskDate.getTime() < today.getTime()) return 'Overdue';

    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch {
    return dateStr;
  }
}

export default function TaskTreeItem({ task, depth = 0, allTasks }: TaskTreeItemProps) {
  const { t } = useLanguage();
  const { deleteTask, updateTask } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);
  const animatedHeight = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const children = allTasks.filter((t) => t.parentTaskId === task.id);
  const hasChildren = children.length > 0;
  const maxDepthIndent = Math.min(depth, 5);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(animatedHeight, {
        toValue: isExpanded ? 1 : 0,
        useNativeDriver: false,
        tension: 80,
        friction: 12,
      }),
      Animated.spring(rotateAnim, {
        toValue: isExpanded ? 1 : 0,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }),
    ]).start();
  }, [isExpanded, animatedHeight, rotateAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  const handleToggleStatus = async () => {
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

  const handleDelete = () => {
    Alert.alert(t('task_delete'), t('task_delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () => deleteTask(task.id),
      },
    ]);
  };

  const handleAddSubtask = () => {
    router.push(
      `/tasks/new?activityId=${task.activityId}&parentTaskId=${task.id}` as never
    );
  };

  const handleEdit = () => {
    router.push(`/tasks/new?editId=${task.id}` as never);
  };

  const dueDateFormatted = formatDate(task.dueDate);
  const isOverdue =
    dueDateFormatted === 'Overdue' && task.status !== 'completed';
  const isDueToday =
    dueDateFormatted === 'Today' && task.status !== 'completed';

  return (
    <View style={[styles.wrapper, { marginLeft: maxDepthIndent * 16 }]}>
      {/* Depth connector line */}
      {depth > 0 && (
        <View style={styles.connectorLine} />
      )}

      <View
        style={[
          styles.card,
          task.status === 'completed' && styles.cardCompleted,
          isOverdue && styles.cardOverdue,
        ]}
      >
        {/* Top row */}
        <View style={styles.topRow}>
          {/* Status toggle */}
          <TouchableOpacity onPress={handleToggleStatus} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons
              name={getStatusIcon(task.status) as never}
              size={22}
              color={getStatusColor(task.status)}
            />
          </TouchableOpacity>

          {/* Title and meta */}
          <TouchableOpacity style={styles.titleArea} onPress={handleEdit} activeOpacity={0.7}>
            <Text
              style={[
                styles.title,
                task.status === 'completed' && styles.titleCompleted,
              ]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
            <View style={styles.metaRow}>
              {task.priority && (
                <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(task.priority) }]} />
              )}
              {task.dueDate ? (
                <Text
                  style={[
                    styles.metaText,
                    isOverdue && styles.metaOverdue,
                    isDueToday && styles.metaDueToday,
                  ]}
                >
                  {dueDateFormatted}
                </Text>
              ) : null}
              {task.timeSpent > 0 && (
                <Text style={styles.metaText}>
                  {task.timeSpent}{t('hours_short')}
                </Text>
              )}
              {hasChildren && (
                <Text style={styles.metaText}>
                  {children.length} {t('task_subtasks').toLowerCase()}
                </Text>
              )}
            </View>
          </TouchableOpacity>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={handleAddSubtask}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={styles.actionBtn}
            >
              <Ionicons name="add-circle-outline" size={18} color={Colors.secondary} />
            </TouchableOpacity>

            {hasChildren && (
              <TouchableOpacity
                onPress={() => setIsExpanded(!isExpanded)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.actionBtn}
              >
                <Animated.View style={{ transform: [{ rotate }] }}>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                </Animated.View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Long press for delete */}
        <TouchableOpacity
          onLongPress={handleDelete}
          activeOpacity={1}
          style={styles.longPressArea}
        >
          {/* Expected results preview */}
          {!!task.expectedResults && task.status !== 'completed' && (
            <Text style={styles.expectedResults} numberOfLines={1}>
              {task.expectedResults}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Children (animated accordion) */}
      {hasChildren && (
        <Animated.View
          style={[
            styles.childrenContainer,
            {
              maxHeight: animatedHeight.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 2000],
              }),
              opacity: animatedHeight,
            },
          ]}
        >
          {children.map((child) => (
            <TaskTreeItem
              key={child.id}
              task={child}
              depth={depth + 1}
              allTasks={allTasks}
            />
          ))}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  connectorLine: {
    position: 'absolute',
    left: -8,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.border,
    borderRadius: 1,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.secondary,
    ...Shadows.sm,
  },
  cardCompleted: {
    borderLeftColor: Colors.green,
    opacity: 0.75,
  },
  cardOverdue: {
    borderLeftColor: Colors.red,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  titleArea: {
    flex: 1,
  },
  title: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaText: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  metaOverdue: {
    color: Colors.red,
    fontWeight: '600',
  },
  metaDueToday: {
    color: Colors.amber,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  longPressArea: {
    marginTop: 0,
  },
  expectedResults: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 4,
    marginLeft: 30,
    fontStyle: 'italic',
  },
  childrenContainer: {
    overflow: 'hidden',
    marginTop: 2,
  },
});
