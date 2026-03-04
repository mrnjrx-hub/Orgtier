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
import { GoalStatus, StrategicGoal } from '@/lib/types';

const STATUS_OPTIONS: GoalStatus[] = ['planned', 'in_progress', 'achieved', 'on_hold'];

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

export default function NewGoalScreen() {
  const { t } = useLanguage();
  const { addGoal, updateGoal, goals } = useApp();
  const params = useLocalSearchParams<{ editId?: string }>();
  const editGoal = params.editId ? goals.find((g) => g.id === params.editId) : undefined;

  const [title, setTitle] = useState(editGoal?.title || '');
  const [description, setDescription] = useState(editGoal?.description || '');
  const [startDate, setStartDate] = useState(editGoal?.startDate || '');
  const [endDate, setEndDate] = useState(editGoal?.endDate || '');
  const [status, setStatus] = useState<GoalStatus>(editGoal?.status || 'planned');
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const statusKeys: Record<GoalStatus, 'status_planned' | 'status_in_progress' | 'status_achieved' | 'status_on_hold'> = {
    planned: 'status_planned',
    in_progress: 'status_in_progress',
    achieved: 'status_achieved',
    on_hold: 'status_on_hold',
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = t('required_field');
    if (!startDate.trim()) errs.startDate = t('required_field');
    if (!endDate.trim()) errs.endDate = t('required_field');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      if (editGoal) {
        await updateGoal({
          ...editGoal,
          title: title.trim(),
          description: description.trim(),
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          status,
          updatedAt: now,
        });
      } else {
        const newGoal: StrategicGoal = {
          id: `goal_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          title: title.trim(),
          description: description.trim(),
          startDate: startDate.trim(),
          endDate: endDate.trim(),
          status,
          createdAt: now,
          updatedAt: now,
        };
        await addGoal(newGoal);
      }
      router.back();
    } catch {
      Alert.alert(t('error'));
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [styles.input];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={editGoal ? t('goal_edit') : t('goal_new')}
        canGoBack
        rightAction={{ icon: 'checkmark', onPress: handleSave, color: Colors.green }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formCard}>
          <Field label={t('goal_title')} required error={errors.title}>
            <TextInput
              style={[...inputStyle, !!errors.title && styles.inputError]}
              value={title}
              onChangeText={setTitle}
              placeholder={t('goal_title')}
              placeholderTextColor={Colors.textMuted}
            />
          </Field>

          <Field label={t('goal_description')}>
            <TextInput
              style={[...inputStyle, styles.textarea]}
              value={description}
              onChangeText={setDescription}
              placeholder={t('goal_description')}
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </Field>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label={t('goal_start_date')} required error={errors.startDate}>
                <TextInput
                  style={[...inputStyle, !!errors.startDate && styles.inputError]}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('goal_end_date')} required error={errors.endDate}>
                <TextInput
                  style={[...inputStyle, !!errors.endDate && styles.inputError]}
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                />
              </Field>
            </View>
          </View>

          <Field label={t('goal_status')}>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setShowStatusPicker(true)}
            >
              <Text style={styles.pickerText}>{t(statusKeys[status])}</Text>
              <Ionicons name="chevron-down" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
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

      {/* Status Picker Modal */}
      <Modal visible={showStatusPicker} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setShowStatusPicker(false)}
        >
          <View style={styles.pickerModal}>
            <Text style={styles.pickerModalTitle}>{t('goal_status')}</Text>
            {STATUS_OPTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.pickerOption, status === s && styles.pickerOptionActive]}
                onPress={() => {
                  setStatus(s);
                  setShowStatusPicker(false);
                }}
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
  pickerText: { ...Typography.body, color: Colors.textPrimary },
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
    width: 300,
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
  pickerOptionText: { ...Typography.body, color: Colors.textPrimary },
  pickerOptionTextActive: { color: Colors.secondary, fontWeight: '600' },
});
