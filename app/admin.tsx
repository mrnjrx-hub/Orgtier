import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  Share,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import { exportAllData, importAllData } from '@/lib/storage';
import { Language } from '@/lib/types';

interface SettingRowProps {
  icon: string;
  label: string;
  value: string;
  onPress: () => void;
}

function SettingRow({ icon, label, value, onPress }: SettingRowProps) {
  return (
    <TouchableOpacity style={settingStyles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={settingStyles.iconBox}>
        <Ionicons name={icon as never} size={18} color={Colors.secondary} />
      </View>
      <View style={settingStyles.content}>
        <Text style={settingStyles.label}>{label}</Text>
        <Text style={settingStyles.value}>{value}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
    </TouchableOpacity>
  );
}

const settingStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: `${Colors.secondary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { flex: 1 },
  label: { ...Typography.label, color: Colors.textMuted },
  value: { ...Typography.body, color: Colors.textPrimary, marginTop: 1 },
});

export default function AdminScreen() {
  const { t, language, setLanguage } = useLanguage();
  const { settings, updateSettings, reloadData } = useApp();
  const [isExporting, setIsExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [rateInput, setRateInput] = useState(settings.travelRatePerKm.toString());
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [currencyInput, setCurrencyInput] = useState(settings.currency);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await exportAllData();
      const json = JSON.stringify(data, null, 2);
      await Share.share({
        message: json,
        title: `OrgTier Backup ${new Date().toLocaleDateString()}`,
      });
    } catch (err) {
      Alert.alert(t('error'), String(err));
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (!importJson.trim()) return;
    setIsImporting(true);
    try {
      const data = JSON.parse(importJson.trim());
      if (!data.goals || !data.activities) {
        throw new Error('Invalid format');
      }
      await importAllData(data);
      await reloadData();
      setShowImportModal(false);
      setImportJson('');
      Alert.alert('✓', t('admin_import_success'));
    } catch {
      Alert.alert(t('error'), t('admin_import_error'));
    } finally {
      setIsImporting(false);
    }
  };

  const handleSaveRate = async () => {
    const rate = parseFloat(rateInput);
    if (isNaN(rate) || rate < 0) {
      Alert.alert(t('error'), 'Please enter a valid number');
      return;
    }
    await updateSettings({ ...settings, travelRatePerKm: rate });
    setShowRateModal(false);
  };

  const handleSaveCurrency = async () => {
    if (!currencyInput.trim()) return;
    await updateSettings({ ...settings, currency: currencyInput.trim() });
    setShowCurrencyModal(false);
  };

  const LANGUAGES: { code: Language; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'fr', label: 'French', native: 'Français' },
    { code: 'mg', label: 'Malagasy', native: 'Malagasy' },
  ];

  const currentLang = LANGUAGES.find((l) => l.code === language);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader title={t('admin_title')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Settings */}
        <Text style={styles.sectionTitle}>{t('admin_settings')}</Text>
        <View style={styles.card}>
          <SettingRow
            icon="language-outline"
            label={t('admin_language')}
            value={`${currentLang?.label} (${currentLang?.native})`}
            onPress={() => {}} // Language is in the drawer
          />
          <View style={styles.langButtons}>
            {LANGUAGES.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langBtn, language === lang.code && styles.langBtnActive]}
                onPress={() => setLanguage(lang.code)}
              >
                <Text style={[styles.langBtnText, language === lang.code && styles.langBtnTextActive]}>
                  {lang.code.toUpperCase()}
                </Text>
                <Text style={[styles.langBtnNative, language === lang.code && styles.langBtnNativeActive]}>
                  {lang.native}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <SettingRow
            icon="speedometer-outline"
            label={t('admin_travel_rate')}
            value={`${settings.travelRatePerKm} ${settings.currency}/km`}
            onPress={() => {
              setRateInput(settings.travelRatePerKm.toString());
              setShowRateModal(true);
            }}
          />
          <SettingRow
            icon="cash-outline"
            label={t('admin_currency')}
            value={settings.currency}
            onPress={() => {
              setCurrencyInput(settings.currency);
              setShowCurrencyModal(true);
            }}
          />
        </View>

        {/* Data Management */}
        <Text style={styles.sectionTitle}>{t('admin_data_management')}</Text>
        <View style={styles.card}>
          {/* Export */}
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleExport}
            disabled={isExporting}
            activeOpacity={0.8}
          >
            {isExporting ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Ionicons name="download-outline" size={20} color={Colors.white} />
            )}
            <View style={styles.actionBtnContent}>
              <Text style={styles.actionBtnTitle}>{t('admin_export')}</Text>
              <Text style={styles.actionBtnSub}>{t('admin_export_desc')}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          {/* Import */}
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnSecondary]}
            onPress={() => setShowImportModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="cloud-upload-outline" size={20} color={Colors.secondary} />
            <View style={styles.actionBtnContent}>
              <Text style={[styles.actionBtnTitle, { color: Colors.secondary }]}>{t('admin_import')}</Text>
              <Text style={[styles.actionBtnSub, { color: Colors.textSecondary }]}>{t('admin_import_desc')}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* App info */}
        <View style={styles.infoCard}>
          <Ionicons name="business" size={32} color={Colors.secondary} />
          <Text style={styles.infoTitle}>OrgTier Professional Suite</Text>
          <Text style={styles.infoVersion}>Version 1.0 · Phase 1 & 2</Text>
          <Text style={styles.infoSub}>Offline-First Organizational Suite</Text>
        </View>
      </ScrollView>

      {/* Import Modal */}
      <Modal visible={showImportModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.importModal}>
            <View style={styles.importModalHeader}>
              <Text style={styles.importModalTitle}>{t('admin_import')}</Text>
              <TouchableOpacity onPress={() => setShowImportModal(false)}>
                <Ionicons name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.importInstructions}>{t('admin_import_instructions')}</Text>
            <TextInput
              style={styles.importTextarea}
              value={importJson}
              onChangeText={setImportJson}
              placeholder={t('admin_import_placeholder')}
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={10}
              textAlignVertical="top"
              autoCorrect={false}
              autoCapitalize="none"
            />
            <View style={styles.importActions}>
              <TouchableOpacity
                style={styles.importCancelBtn}
                onPress={() => {
                  setShowImportModal(false);
                  setImportJson('');
                }}
              >
                <Text style={styles.importCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.importConfirmBtn, (!importJson.trim() || isImporting) && styles.importConfirmBtnDisabled]}
                onPress={handleImport}
                disabled={!importJson.trim() || isImporting}
              >
                {isImporting ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <Ionicons name="checkmark" size={16} color={Colors.white} />
                )}
                <Text style={styles.importConfirmText}>{t('confirm')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rate Modal */}
      <Modal visible={showRateModal} transparent animationType="fade">
        <View style={styles.miniModalOverlay}>
          <View style={styles.miniModal}>
            <Text style={styles.miniModalTitle}>{t('admin_travel_rate')}</Text>
            <TextInput
              style={styles.miniModalInput}
              value={rateInput}
              onChangeText={setRateInput}
              keyboardType="numeric"
              placeholder="500"
              placeholderTextColor={Colors.textMuted}
            />
            <View style={styles.miniModalActions}>
              <TouchableOpacity style={styles.miniCancelBtn} onPress={() => setShowRateModal(false)}>
                <Text style={styles.miniCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.miniConfirmBtn} onPress={handleSaveRate}>
                <Text style={styles.miniConfirmText}>{t('save')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Currency Modal */}
      <Modal visible={showCurrencyModal} transparent animationType="fade">
        <View style={styles.miniModalOverlay}>
          <View style={styles.miniModal}>
            <Text style={styles.miniModalTitle}>{t('admin_currency')}</Text>
            <TextInput
              style={styles.miniModalInput}
              value={currencyInput}
              onChangeText={setCurrencyInput}
              placeholder="MGA"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="characters"
              maxLength={5}
            />
            <View style={styles.miniModalActions}>
              <TouchableOpacity style={styles.miniCancelBtn} onPress={() => setShowCurrencyModal(false)}>
                <Text style={styles.miniCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.miniConfirmBtn} onPress={handleSaveCurrency}>
                <Text style={styles.miniConfirmText}>{t('save')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  langButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: Spacing.xs,
  },
  langBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  langBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  langBtnText: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  langBtnTextActive: { color: Colors.white },
  langBtnNative: { ...Typography.caption, color: Colors.textMuted, marginTop: 2 },
  langBtnNativeActive: { color: 'rgba(255,255,255,0.8)' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  actionBtnSecondary: {
    backgroundColor: `${Colors.secondary}10`,
    borderWidth: 1,
    borderColor: `${Colors.secondary}30`,
  },
  actionBtnContent: { flex: 1 },
  actionBtnTitle: { ...Typography.h4, color: Colors.white },
  actionBtnSub: { ...Typography.caption, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  actionDivider: { height: Spacing.sm },
  infoCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 6,
    ...Shadows.sm,
  },
  infoTitle: { ...Typography.h3, color: Colors.textPrimary, marginTop: Spacing.sm },
  infoVersion: { ...Typography.body, color: Colors.secondary, fontWeight: '600' },
  infoSub: { ...Typography.caption, color: Colors.textMuted },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  importModal: {
    backgroundColor: Colors.cardBg,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.lg,
  },
  importModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  importModalTitle: { ...Typography.h3, color: Colors.textPrimary },
  importInstructions: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  importTextarea: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    height: 180,
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontFamily: 'monospace',
    marginBottom: Spacing.md,
  },
  importActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  importCancelBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  importCancelText: { ...Typography.body, color: Colors.textSecondary },
  importConfirmBtn: {
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.secondary,
  },
  importConfirmBtnDisabled: { opacity: 0.5 },
  importConfirmText: { ...Typography.body, color: Colors.white, fontWeight: '600' },
  miniModalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniModal: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: 300,
    ...Shadows.lg,
  },
  miniModalTitle: { ...Typography.h4, color: Colors.textPrimary, marginBottom: Spacing.md },
  miniModalInput: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    ...Typography.body,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  miniModalActions: { flexDirection: 'row', gap: Spacing.sm },
  miniCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  miniCancelText: { ...Typography.body, color: Colors.textSecondary },
  miniConfirmBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
  },
  miniConfirmText: { ...Typography.body, color: Colors.white, fontWeight: '600' },
});
