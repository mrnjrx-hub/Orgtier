import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import {
  ActivityPriority,
  ActivityStatus,
  ProjectActivity,
} from '@/lib/types';

const PRIORITY_OPTIONS: ActivityPriority[] = ['low', 'medium', 'high', 'critical'];
const STATUS_OPTIONS: ActivityStatus[] = ['planned', 'in_progress', 'completed', 'cancelled'];

interface FieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  error?: string;
}

function Field({ label, required, children, error }: FieldProps) {
  return (
    <View style={fieldStyles.wrapper}>
      <Text style={fieldStyles.label}>
        {label}{required && <Text style={fieldStyles.required}> *</Text>}
      </Text>
      {children}
      {error && <Text style={fieldStyles.error}>{error}</Text>}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrapper: { marginBottom: Spacing.md },
  label: { ...Typography.label, color: Colors.textSecondary, marginBottom: 6 },
  required: { color: Colors.red },
  error: { ...Typography.caption, color: Colors.red, marginTop: 4 },
});

type PickerModal = 'priority' | 'status' | 'goal' | null;

export default function NewActivityScreen() {
  const { t } = useLanguage();
  const { addActivity, updateActivity, activities, goals, settings } = useApp();
  const params = useLocalSearchParams<{ editId?: string; goalId?: string }>();

  const editActivity = params.editId ? activities.find((a) => a.id === params.editId) : undefined;

  const [name, setName] = useState(editActivity?.name || '');
  const [description, setDescription] = useState(editActivity?.description || '');
  const [priority, setPriority] = useState<ActivityPriority>(editActivity?.priority || 'medium');
  const [status, setStatus] = useState<ActivityStatus>(editActivity?.status || 'planned');
  const [goalId, setGoalId] = useState(editActivity?.goalId || params.goalId || '');
  const [location, setLocation] = useState(editActivity?.location || '');
  const [estimatedDistance, setEstimatedDistance] = useState(
    editActivity?.estimatedDistance?.toString() || '0'
  );
  const [observations, setObservations] = useState(editActivity?.observations || '');
  const [startDate, setStartDate] = useState(editActivity?.startDate || '');
  const [endDate, setEndDate] = useState(editActivity?.endDate || '');
  const [openPicker, setOpenPicker] = useState<PickerModal>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const distanceNum = parseFloat(estimatedDistance) || 0;
  const travelCost = distanceNum * settings.travelRatePerKm;

  const priorityKeys: Record<ActivityPriority, 'priority_low' | 'priority_medium' | 'priority_high' | 'priority_critical'> = {
    low: 'priority_low',
    medium: 'priority_medium',
    high: 'priority_high',
    critical: 'priority_critical',
  };

  const statusKeys: Record<ActivityStatus, 'status_planned' | 'status_in_progress' | 'status_completed' | 'status_cancelled'> = {
    planned: 'status_planned',
    in_progress: 'status_in_progress',
    completed: 'status_completed',
    cancelled: 'status_cancelled',
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = t('required_field');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      if (editActivity) {
        await updateActivity({
          ...editActivity,
          name: name.trim(),
          description: description.trim(),
          priority,
          status,
          goalId,
          location: location.trim(),
          estimatedDistance: distanceNum,
          observations: observations.trim(),
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          updatedAt: now,
        });
      } else {
        const newActivity: ProjectActivity = {
          id: `act_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          name: name.trim(),
          description: description.trim(),
          priority,
          status,
          goalId,
          location: location.trim(),
          estimatedDistance: distanceNum,
          observations: observations.trim(),
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          createdAt: now,
          updatedAt: now,
        };
        await addActivity(newActivity);
      }
      router.back();
    } catch {
      Alert.alert(t('error'));
    } finally {
      setSaving(false);
    }
  };

  const selectedGoal = goals.find((g) => g.id === goalId);
  const inputStyle = styles.input;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={editActivity ? t('activity_edit') : t('activity_new')}
        canGoBack
        rightAction={{ icon: 'checkmark', onPress: handleSave, color: Colors.green }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formCard}>
          <Field label={t('activity_name')} required error={errors.name}>
            <TextInput
              style={[inputStyle, !!errors.name && styles.inputError]}
              value={name}
              onChangeText={setName}
              placeholder={t('activity_name')}
              placeholderTextColor={Colors.textMuted}
            />
          </Field>

          <Field label={t('activity_description')}>
            <TextInput
              style={[inputStyle, styles.textarea]}
              value={description}
              onChangeText={setDescription}
              placeholder={t('activity_description')}
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </Field>

          <Field label={t('activity_goal')}>
            <TouchableOpacity style={styles.picker} onPress={() => setOpenPicker('goal')}>
              <Text style={[styles.pickerText, !selectedGoal && styles.pickerPlaceholder]}>
                {selectedGoal ? selectedGoal.title : t('activity_no_goal')}
              </Text>
              <Ionicons name="chevron-down" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
          </Field>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label={t('activity_priority')}>
                <TouchableOpacity style={styles.picker} onPress={() => setOpenPicker('priority')}>
                  <Text style={styles.pickerText}>{t(priorityKeys[priority])}</Text>
                  <Ionicons name="chevron-down" size={16} color={Colors.textSecondary} />
                </TouchableOpacity>
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('activity_status')}>
                <TouchableOpacity style={styles.picker} onPress={() => setOpenPicker('status')}>
                  <Text style={styles.pickerText}>{t(statusKeys[status])}</Text>
                  <Ionicons name="chevron-down" size={16} color={Colors.textSecondary} />
                </TouchableOpacity>
              </Field>
            </View>
          </View>

          <Field label={t('activity_location')}>
            <TextInput
              style={inputStyle}
              value={location}
              onChangeText={setLocation}
              placeholder={t('activity_location')}
              placeholderTextColor={Colors.textMuted}
            />
          </Field>

          <Field label={t('activity_distance')}>
            <TextInput
              style={inputStyle}
              value={estimatedDistance}
              onChangeText={setEstimatedDistance}
              placeholder="0"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />
          </Field>

          {/* Travel cost display */}
          {distanceNum > 0 && (
            <View style={styles.costBadge}>
              <Ionicons name="cash-outline" size={16} color={Colors.secondary} />
              <Text style={styles.costLabel}>{t('activity_travel_cost')}:</Text>
              <Text style={styles.costValue}>
                {settings.currency} {travelCost.toLocaleString()}
              </Text>
              <Text style={styles.costFormula}>
                ({distanceNum} km × {settings.travelRatePerKm})
              </Text>
            </View>
          )}

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label={t('activity_start_date')}>
                <TextInput
                  style={inputStyle}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('activity_end_date')}>
                <TextInput
                  style={inputStyle}
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                />
              </Field>
            </View>
          </View>

          <Field label={t('activity_observations')}>
            <TextInput
              style={[inputStyle, styles.textarea]}
              value={observations}
              onChangeText={setObservations}
              placeholder={t('activity_observations')}
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </Field>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
          <Text style={styles.saveBtnText}>{saving ? t('loading') : t('save')}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Picker Modals */}
      <Modal visible={openPicker === 'priority'} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setOpenPicker(null)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>{t('activity_priority')}</Text>
            {PRIORITY_OPTIONS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.pickerOption, priority === p && styles.pickerOptionActive]}
                onPress={() => { setPriority(p); setOpenPicker(null); }}
              >
                <Text style={[styles.pickerOptionText, priority === p && styles.pickerOptionTextActive]}>
                  {t(priorityKeys[p])}
                </Text>
                {priority === p && <Ionicons name="checkmark" size={16} color={Colors.secondary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={openPicker === 'status'} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setOpenPicker(null)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>{t('activity_status')}</Text>
            {STATUS_OPTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.pickerOption, status === s && styles.pickerOptionActive]}
                onPress={() => { setStatus(s); setOpenPicker(null); }}
              >
                <Text style={[styles.pickerOptionText, status === s && styles.pickerOptionTextActive]}>
                  {t(statusKeys[s])}
                </Text>
                {status === s && <Ionicons name="checkmark" size={16} color={Colors.secondary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={openPicker === 'goal'} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setOpenPicker(null)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>{t('activity_goal')}</Text>
            <TouchableOpacity
              style={[styles.pickerOption, !goalId && styles.pickerOptionActive]}
              onPress={() => { setGoalId(''); setOpenPicker(null); }}
            >
              <Text style={[styles.pickerOptionText, !goalId && styles.pickerOptionTextActive]}>
                {t('activity_no_goal')}
              </Text>
              {!goalId && <Ionicons name="checkmark" size={16} color={Colors.secondary} />}
            </TouchableOpacity>
            {goals.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.pickerOption, goalId === g.id && styles.pickerOptionActive]}
                onPress={() => { setGoalId(g.id); setOpenPicker(null); }}
              >
                <Text style={[styles.pickerOptionText, goalId === g.id && styles.pickerOptionTextActive]} numberOfLines={2}>
                  {g.title}
                </Text>
                {goalId === g.id && <Ionicons name="checkmark" size={16} color={Colors.secondary} />}
              </TouchableOpacity>
            ))}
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
  formCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    ...Typography.body,
    color: Colors.textPrimary,
  },
  inputError: { borderColor: Colors.red },
  textarea: { height: 80, paddingTop: 10 },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  pickerText: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  pickerPlaceholder: { color: Colors.textMuted },
  costBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#E8F5E9',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
    flexWrap: 'wrap',
  },
  costLabel: { ...Typography.bodySmall, color: Colors.textSecondary },
  costValue: { ...Typography.body, color: Colors.secondary, fontWeight: '700' },
  costFormula: { ...Typography.caption, color: Colors.textMuted },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    ...Shadows.md,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { ...Typography.h4, color: Colors.white },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModal: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    width: '85%',
    maxWidth: 340,
    ...Shadows.lg,
  },
  pickerModalTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: 4,
  },
  pickerOptionActive: { backgroundColor: '#E8F5F5' },
  pickerOptionText: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  pickerOptionTextActive: { color: Colors.secondary, fontWeight: '600' },
});
