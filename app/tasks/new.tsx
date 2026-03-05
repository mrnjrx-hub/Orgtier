import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  StatusBar,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import { Task, TaskStatus, TaskPriority } from '@/lib/types';

function generateId() {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function NewTaskScreen() {
  const { t } = useLanguage();
  const params = useLocalSearchParams<{
    activityId?: string;
    parentTaskId?: string;
    editId?: string;
  }>();
  const { tasks, addTask, updateTask, deleteTask, activities } = useApp();

  const editTask = params.editId
    ? tasks.find((tk) => tk.id === params.editId)
    : undefined;
  const isEditing = !!editTask;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [expectedResults, setExpectedResults] = useState('');
  const [qualitativeObservations, setQualitativeObservations] = useState('');
  const [timeSpent, setTimeSpent] = useState('');
  const [activityId, setActivityId] = useState(params.activityId || '');
  const [parentTaskId, setParentTaskId] = useState(params.parentTaskId || '');

  const [statusModal, setStatusModal] = useState(false);
  const [priorityModal, setPriorityModal] = useState(false);
  const [activityModal, setActivityModal] = useState(false);

  useEffect(() => {
    if (editTask) {
      setTitle(editTask.title);
      setDescription(editTask.description);
      setStatus(editTask.status);
      setPriority(editTask.priority || 'medium');
      setAssignee(editTask.assignee);
      setDueDate(editTask.dueDate);
      setExpectedResults(editTask.expectedResults || '');
      setQualitativeObservations(editTask.qualitativeObservations || '');
      setTimeSpent(editTask.timeSpent ? String(editTask.timeSpent) : '');
      setActivityId(editTask.activityId);
      setParentTaskId(editTask.parentTaskId || '');
    }
  }, [editTask]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert(t('error'), t('required_field'));
      return;
    }
    if (!activityId) {
      Alert.alert(t('error'), t('required_field'));
      return;
    }

    const now = new Date().toISOString();
    const taskData: Task = {
      id: editTask ? editTask.id : generateId(),
      activityId,
      parentTaskId: parentTaskId || undefined,
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      assignee: assignee.trim(),
      dueDate,
      expectedResults: expectedResults.trim(),
      qualitativeObservations: qualitativeObservations.trim(),
      timeSpent: parseFloat(timeSpent) || 0,
      createdAt: editTask ? editTask.createdAt : now,
      updatedAt: now,
    };

    if (isEditing) {
      await updateTask(taskData);
    } else {
      await addTask(taskData);
    }
    router.back();
  };

  const statuses: { value: TaskStatus; label: string }[] = [
    { value: 'pending', label: t('status_pending') },
    { value: 'in_progress', label: t('status_in_progress') },
    { value: 'completed', label: t('status_completed') },
  ];

  const priorities: { value: TaskPriority; label: string }[] = [
    { value: 'low', label: t('priority_low') },
    { value: 'medium', label: t('priority_medium') },
    { value: 'high', label: t('priority_high') },
  ];

  const getStatusLabel = (s: TaskStatus) =>
    statuses.find((st) => st.value === s)?.label || s;
  const getPriorityLabel = (p: TaskPriority) =>
    priorities.find((pr) => pr.value === p)?.label || p;
  const getActivityName = (id: string) =>
    activities.find((a) => a.id === id)?.name || '';

  const parentTask = parentTaskId ? tasks.find((tk) => tk.id === parentTaskId) : undefined;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={isEditing ? t('task_edit') : t('task_new')}
        canGoBack
        rightAction={{
          icon: 'checkmark',
          onPress: handleSave,
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Parent task info */}
        {parentTask && (
          <View style={styles.parentBanner}>
            <Ionicons name="git-branch-outline" size={16} color={Colors.secondary} />
            <Text style={styles.parentText}>
              {t('task_parent')}: {parentTask.title}
            </Text>
          </View>
        )}

        {/* Title */}
        <Text style={styles.label}>{t('task_title')} *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder={t('task_title')}
          placeholderTextColor={Colors.textMuted}
        />

        {/* Description */}
        <Text style={styles.label}>{t('task_description')}</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          placeholder={t('task_description')}
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
        />

        {/* Activity selector */}
        {!params.activityId && (
          <>
            <Text style={styles.label}>{t('activity_name')} *</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={() => setActivityModal(true)}
            >
              <Text
                style={[
                  styles.pickerText,
                  !activityId && { color: Colors.textMuted },
                ]}
              >
                {activityId ? getActivityName(activityId) : t('select_option')}
              </Text>
              <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          </>
        )}

        {/* Status & Priority row */}
        <View style={styles.row}>
          <View style={styles.halfCol}>
            <Text style={styles.label}>{t('task_status')}</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={() => setStatusModal(true)}
            >
              <Text style={styles.pickerText}>{getStatusLabel(status)}</Text>
              <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
          <View style={styles.halfCol}>
            <Text style={styles.label}>{t('task_priority')}</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={() => setPriorityModal(true)}
            >
              <Text style={styles.pickerText}>{getPriorityLabel(priority)}</Text>
              <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Deadline */}
        <Text style={styles.label}>{t('task_deadline')}</Text>
        <TextInput
          style={styles.input}
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={Colors.textMuted}
        />

        {/* Assignee */}
        <Text style={styles.label}>{t('task_assignee')}</Text>
        <TextInput
          style={styles.input}
          value={assignee}
          onChangeText={setAssignee}
          placeholder={t('task_assignee')}
          placeholderTextColor={Colors.textMuted}
        />

        {/* Expected Results */}
        <Text style={styles.label}>{t('task_expected_results')}</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={expectedResults}
          onChangeText={setExpectedResults}
          placeholder={t('task_expected_results')}
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
        />

        {/* Qualitative Observations */}
        <Text style={styles.label}>{t('task_qualitative_observations')}</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={qualitativeObservations}
          onChangeText={setQualitativeObservations}
          placeholder={t('task_qualitative_observations')}
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
        />

        {/* Time Spent */}
        <Text style={styles.label}>{t('task_time_spent')}</Text>
        <TextInput
          style={styles.input}
          value={timeSpent}
          onChangeText={setTimeSpent}
          placeholder="0"
          placeholderTextColor={Colors.textMuted}
          keyboardType="numeric"
        />

        {/* Save button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Ionicons name="checkmark" size={18} color={Colors.white} />
          <Text style={styles.saveBtnText}>{t('save')}</Text>
        </TouchableOpacity>

        {/* Delete button (edit mode) */}
        {isEditing && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => {
              Alert.alert(t('task_delete'), t('task_delete_confirm'), [
                { text: t('cancel'), style: 'cancel' },
                {
                  text: t('delete'),
                  style: 'destructive',
                  onPress: async () => {
                    await deleteTask(editTask!.id);
                    router.back();
                  },
                },
              ]);
            }}
          >
            <Ionicons name="trash-outline" size={16} color={Colors.red} />
            <Text style={styles.deleteBtnText}>{t('task_delete')}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Status Modal */}
      <Modal visible={statusModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('task_status')}</Text>
            {statuses.map((s) => (
              <TouchableOpacity
                key={s.value}
                style={[styles.modalOption, status === s.value && styles.modalOptionActive]}
                onPress={() => {
                  setStatus(s.value);
                  setStatusModal(false);
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    status === s.value && styles.modalOptionTextActive,
                  ]}
                >
                  {s.label}
                </Text>
                {status === s.value && (
                  <Ionicons name="checkmark" size={18} color={Colors.secondary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Priority Modal */}
      <Modal visible={priorityModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPriorityModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('task_priority')}</Text>
            {priorities.map((p) => (
              <TouchableOpacity
                key={p.value}
                style={[styles.modalOption, priority === p.value && styles.modalOptionActive]}
                onPress={() => {
                  setPriority(p.value);
                  setPriorityModal(false);
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    priority === p.value && styles.modalOptionTextActive,
                  ]}
                >
                  {p.label}
                </Text>
                {priority === p.value && (
                  <Ionicons name="checkmark" size={18} color={Colors.secondary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Activity Modal */}
      <Modal visible={activityModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setActivityModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('activity_name')}</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {activities.map((a) => (
                <TouchableOpacity
                  key={a.id}
                  style={[
                    styles.modalOption,
                    activityId === a.id && styles.modalOptionActive,
                  ]}
                  onPress={() => {
                    setActivityId(a.id);
                    setActivityModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      activityId === a.id && styles.modalOptionTextActive,
                    ]}
                  >
                    {a.name}
                  </Text>
                  {activityId === a.id && (
                    <Ionicons name="checkmark" size={18} color={Colors.secondary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  parentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: `${Colors.secondary}15`,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  parentText: {
    ...Typography.bodySmall,
    color: Colors.secondary,
    fontWeight: '600',
    flex: 1,
  },
  label: {
    ...Typography.label,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  input: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    ...Typography.body,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfCol: { flex: 1 },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pickerText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
    ...Shadows.md,
  },
  saveBtnText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: '600',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.red,
    borderRadius: BorderRadius.md,
  },
  deleteBtnText: {
    ...Typography.body,
    color: Colors.red,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.lg,
  },
  modalTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  modalOptionActive: {
    backgroundColor: `${Colors.secondary}10`,
  },
  modalOptionText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  modalOptionTextActive: {
    color: Colors.secondary,
    fontWeight: '600',
  },
});
