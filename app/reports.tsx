import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';

type ExportFormat = 'pdf' | 'xlsx' | 'docx' | 'png';
type Orientation = 'portrait' | 'landscape';
type ReportScope = 'all' | 'goals' | 'activities' | 'tasks' | 'procurement';

interface ColumnDef {
  key: string;
  labelKey: string;
  enabled: boolean;
  scope: ReportScope[];
}

const DEFAULT_COLUMNS: ColumnDef[] = [
  { key: 'id', labelKey: 'report_col_id', enabled: true, scope: ['all', 'goals', 'activities', 'tasks', 'procurement'] },
  { key: 'title', labelKey: 'report_col_title', enabled: true, scope: ['all', 'goals', 'activities', 'tasks', 'procurement'] },
  { key: 'status', labelKey: 'report_col_status', enabled: true, scope: ['all', 'goals', 'activities', 'tasks'] },
  { key: 'priority', labelKey: 'report_col_priority', enabled: true, scope: ['activities', 'tasks'] },
  { key: 'startDate', labelKey: 'report_col_start_date', enabled: true, scope: ['goals', 'activities'] },
  { key: 'endDate', labelKey: 'report_col_end_date', enabled: true, scope: ['goals', 'activities'] },
  { key: 'deadline', labelKey: 'report_col_deadline', enabled: false, scope: ['tasks'] },
  { key: 'assignee', labelKey: 'report_col_assignee', enabled: false, scope: ['tasks'] },
  { key: 'category', labelKey: 'report_col_category', enabled: true, scope: ['procurement'] },
  { key: 'cost', labelKey: 'report_col_cost', enabled: true, scope: ['all', 'activities', 'procurement'] },
  { key: 'location', labelKey: 'report_col_location', enabled: false, scope: ['activities'] },
  { key: 'distance', labelKey: 'report_col_distance', enabled: false, scope: ['activities'] },
  { key: 'quantity', labelKey: 'report_col_quantity', enabled: false, scope: ['procurement'] },
  { key: 'supplier', labelKey: 'report_col_supplier', enabled: false, scope: ['procurement'] },
];

export default function ReportsScreen() {
  const { t } = useLanguage();
  const { goals, activities, tasks, products, suppliers, settings } = useApp();

  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [scope, setScope] = useState<ReportScope>('all');
  const [selectedGoalId, setSelectedGoalId] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [columns, setColumns] = useState<ColumnDef[]>(DEFAULT_COLUMNS);
  const [isGenerating, setIsGenerating] = useState(false);

  const visibleColumns = useMemo(
    () => columns.filter(c => c.enabled && c.scope.includes(scope)),
    [columns, scope]
  );

  const scopeColumns = useMemo(
    () => columns.filter(c => c.scope.includes(scope)),
    [columns, scope]
  );

  const toggleColumn = (key: string) => {
    setColumns(prev => prev.map(c => c.key === key ? { ...c, enabled: !c.enabled } : c));
  };

  // Build data rows based on scope and filters
  const buildDataRows = useCallback(() => {
    const rows: Record<string, string>[] = [];

    const inDateRange = (d: string) => {
      if (!dateFrom && !dateTo) return true;
      if (!d) return true;
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    };

    const statusLabel = (s: string) => {
      const map: Record<string, string> = {
        planned: t('status_planned'),
        in_progress: t('status_in_progress'),
        achieved: t('status_achieved'),
        on_hold: t('status_on_hold'),
        completed: t('status_completed'),
        cancelled: t('status_cancelled'),
        pending: t('status_pending'),
      };
      return map[s] || s;
    };

    const priorityLabel = (p: string) => {
      const map: Record<string, string> = {
        low: t('priority_low'),
        medium: t('priority_medium'),
        high: t('priority_high'),
        critical: t('priority_critical'),
      };
      return map[p] || p;
    };

    if (scope === 'all' || scope === 'goals') {
      goals.forEach(g => {
        if (selectedGoalId && g.id !== selectedGoalId) return;
        if (!inDateRange(g.startDate) && !inDateRange(g.endDate)) return;
        const gActivities = activities.filter(a => a.goalId === g.id);
        const gDist = gActivities.reduce((s, a) => s + (a.estimatedDistance || 0), 0);
        rows.push({
          id: g.id.substring(0, 8),
          title: g.title,
          status: statusLabel(g.status),
          startDate: g.startDate ? new Date(g.startDate).toLocaleDateString() : '',
          endDate: g.endDate ? new Date(g.endDate).toLocaleDateString() : '',
          cost: `${settings.currency} ${(gDist * settings.travelRatePerKm).toLocaleString()}`,
          _type: t('nav_goals'),
        });
      });
    }

    if (scope === 'all' || scope === 'activities') {
      activities.forEach(a => {
        if (selectedGoalId && a.goalId !== selectedGoalId) return;
        if (!inDateRange(a.startDate) && !inDateRange(a.endDate)) return;
        rows.push({
          id: a.id.substring(0, 8),
          title: a.name,
          status: statusLabel(a.status),
          priority: priorityLabel(a.priority),
          startDate: a.startDate ? new Date(a.startDate).toLocaleDateString() : '',
          endDate: a.endDate ? new Date(a.endDate).toLocaleDateString() : '',
          cost: `${settings.currency} ${((a.estimatedDistance || 0) * settings.travelRatePerKm).toLocaleString()}`,
          location: a.location || '',
          distance: `${a.estimatedDistance || 0} km`,
          _type: t('nav_activities'),
        });
      });
    }

    if (scope === 'all' || scope === 'tasks') {
      tasks.forEach(tk => {
        if (selectedGoalId) {
          const act = activities.find(a => a.id === tk.activityId);
          if (!act || act.goalId !== selectedGoalId) return;
        }
        if (!inDateRange(tk.dueDate)) return;
        rows.push({
          id: tk.id.substring(0, 8),
          title: tk.title,
          status: statusLabel(tk.status),
          priority: priorityLabel(tk.priority),
          deadline: tk.dueDate ? new Date(tk.dueDate).toLocaleDateString() : '',
          assignee: tk.assignee || '',
          _type: t('tasks_title'),
        });
      });
    }

    if (scope === 'all' || scope === 'procurement') {
      products.forEach(p => {
        if (selectedCategory && p.category !== selectedCategory) return;
        const catLabels: Record<string, string> = {
          materials: t('category_materials'),
          equipment: t('category_equipment'),
          services: t('category_services'),
        };
        const bestSup = suppliers
          .filter(s => s.productId === p.id)
          .sort((a, b) => a.identifiedUnitPrice - b.identifiedUnitPrice)[0];

        rows.push({
          id: p.id.substring(0, 8),
          title: p.name,
          category: catLabels[p.category] || p.category,
          cost: `${p.currency || settings.currency} ${((p.estimatedUnitPrice || 0) * (p.quantity || 1)).toLocaleString()}`,
          quantity: String(p.quantity || 1),
          supplier: bestSup ? `${bestSup.name} (${bestSup.currency || settings.currency} ${bestSup.identifiedUnitPrice.toLocaleString()})` : '-',
          _type: t('nav_procurement'),
        });
      });
    }

    return rows;
  }, [scope, goals, activities, tasks, products, suppliers, settings, selectedGoalId, selectedCategory, dateFrom, dateTo, t]);

  const generateHtmlTable = useCallback((dataRows: Record<string, string>[]) => {
    const cols = visibleColumns;
    const isLandscape = orientation === 'landscape';

    const headerCells = cols.map(c => `<th style="padding:8px 10px;text-align:left;background:#1A2B3C;color:#fff;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border:1px solid #2D7A78;">${t(c.labelKey as any)}</th>`).join('');

    const bodyRows = dataRows.map((row, idx) => {
      const bg = idx % 2 === 0 ? '#ffffff' : '#F4F7F6';
      const cells = cols.map(c => {
        const val = row[c.key] || '';
        return `<td style="padding:6px 10px;border:1px solid #E0E7E5;font-size:11px;color:#1A2B3C;">${val}</td>`;
      }).join('');
      return `<tr style="background:${bg};">${cells}</tr>`;
    }).join('');

    const now = new Date().toLocaleDateString();
    const scopeLabels: Record<string, string> = {
      all: t('report_scope_all'),
      goals: t('nav_goals'),
      activities: t('nav_activities'),
      tasks: t('tasks_title'),
      procurement: t('nav_procurement'),
    };

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { size: ${isLandscape ? 'landscape' : 'portrait'}; margin: 20mm; }
  body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; color: #1A2B3C; margin: 0; padding: 20px; }
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 3px solid #2D7A78; padding-bottom: 12px; }
  .header h1 { font-size: 20px; color: #1A2B3C; margin: 0; }
  .header .meta { font-size: 11px; color: #6B7C8E; text-align: right; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  .footer { margin-top: 20px; text-align: center; font-size: 10px; color: #9AAAB8; border-top: 1px solid #E0E7E5; padding-top: 8px; }
</style>
</head>
<body>
<div class="header">
  <h1>OrgTier — ${t('report_title')}</h1>
  <div class="meta">
    ${t('report_scope')}: ${scopeLabels[scope] || scope}<br/>
    ${t('report_generated')}: ${now}<br/>
    ${dataRows.length} ${t('report_records')}
  </div>
</div>
<table>
  <thead><tr>${headerCells}</tr></thead>
  <tbody>${bodyRows}</tbody>
</table>
<div class="footer">OrgTier Professional Suite — ${t('report_generated_on_device')}</div>
</body>
</html>`;
  }, [visibleColumns, orientation, scope, t]);

  const generateCSV = useCallback((dataRows: Record<string, string>[]) => {
    const cols = visibleColumns;
    const header = cols.map(c => `"${t(c.labelKey as any)}"`).join(',');
    const rows = dataRows.map(row =>
      cols.map(c => `"${(row[c.key] || '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    return `${header}\n${rows}`;
  }, [visibleColumns, t]);

  const handleGenerate = async () => {
    const dataRows = buildDataRows();
    if (dataRows.length === 0) {
      Alert.alert(t('report_no_data_title'), t('report_no_data_message'));
      return;
    }

    setIsGenerating(true);
    try {
      if (format === 'pdf' || format === 'png') {
        const html = generateHtmlTable(dataRows);
        const { uri } = await Print.printToFileAsync({
          html,
          width: orientation === 'landscape' ? 842 : 595,
          height: orientation === 'landscape' ? 595 : 842,
        });

        // Copy to a known location for sharing
        const destFile = new File(Paths.cache, 'OrgTier_Report.pdf');
        const srcFile = new File(uri);
        try { destFile.delete(); } catch {}
        srcFile.copy(destFile);
        await Sharing.shareAsync(destFile.uri, {
          mimeType: 'application/pdf',
          dialogTitle: t('report_share_title'),
        });
      } else if (format === 'xlsx') {
        // Generate CSV (universally compatible with Excel)
        const csv = generateCSV(dataRows);
        const csvFile = new File(Paths.cache, 'OrgTier_Report.csv');
        csvFile.write(csv);
        await Sharing.shareAsync(csvFile.uri, {
          mimeType: 'text/csv',
          dialogTitle: t('report_share_title'),
          UTI: 'public.comma-separated-values-text',
        });
      } else if (format === 'docx') {
        // Generate HTML document (openable in Word)
        const html = generateHtmlTable(dataRows);
        const htmlFile = new File(Paths.cache, 'OrgTier_Report.html');
        htmlFile.write(html);
        await Sharing.shareAsync(htmlFile.uri, {
          mimeType: 'text/html',
          dialogTitle: t('report_share_title'),
        });
      }

      Alert.alert(t('report_success_title'), t('report_success_message'));
    } catch (error) {
      console.error('Report generation error:', error);
      Alert.alert(t('error'), t('report_generation_error'));
    } finally {
      setIsGenerating(false);
    }
  };

  const formatIcons: Record<ExportFormat, string> = {
    pdf: 'document-text',
    xlsx: 'grid',
    docx: 'document',
    png: 'image',
  };

  const scopeOptions: { key: ReportScope; labelKey: string; icon: string }[] = [
    { key: 'all', labelKey: 'report_scope_all', icon: 'apps' },
    { key: 'goals', labelKey: 'nav_goals', icon: 'flag' },
    { key: 'activities', labelKey: 'nav_activities', icon: 'layers' },
    { key: 'tasks', labelKey: 'tasks_title', icon: 'checkmark-circle' },
    { key: 'procurement', labelKey: 'nav_procurement', icon: 'cart' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader title={t('report_builder_title')} subtitle={t('report_builder_subtitle')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Scope Selector */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('report_scope')}</Text>
          <View style={styles.scopeRow}>
            {scopeOptions.map(opt => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.scopeBtn, scope === opt.key && styles.scopeBtnActive]}
                onPress={() => setScope(opt.key)}
              >
                <Ionicons
                  name={opt.icon as any}
                  size={16}
                  color={scope === opt.key ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.scopeBtnText, scope === opt.key && styles.scopeBtnTextActive]}>
                  {t(opt.labelKey as any)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Data Filters */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('report_filters')}</Text>

          {/* Goal filter */}
          {(scope === 'all' || scope === 'goals' || scope === 'activities' || scope === 'tasks') && goals.length > 0 && (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>{t('report_filter_goal')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.filterChips}>
                  <TouchableOpacity
                    style={[styles.chip, !selectedGoalId && styles.chipActive]}
                    onPress={() => setSelectedGoalId('')}
                  >
                    <Text style={[styles.chipText, !selectedGoalId && styles.chipTextActive]}>
                      {t('report_scope_all')}
                    </Text>
                  </TouchableOpacity>
                  {goals.map(g => (
                    <TouchableOpacity
                      key={g.id}
                      style={[styles.chip, selectedGoalId === g.id && styles.chipActive]}
                      onPress={() => setSelectedGoalId(selectedGoalId === g.id ? '' : g.id)}
                    >
                      <Text
                        style={[styles.chipText, selectedGoalId === g.id && styles.chipTextActive]}
                        numberOfLines={1}
                      >
                        {g.title}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Category filter for procurement */}
          {(scope === 'procurement') && (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>{t('report_filter_category')}</Text>
              <View style={styles.filterChips}>
                {[
                  { key: '', label: t('report_scope_all') },
                  { key: 'materials', label: t('category_materials') },
                  { key: 'equipment', label: t('category_equipment') },
                  { key: 'services', label: t('category_services') },
                ].map(cat => (
                  <TouchableOpacity
                    key={cat.key}
                    style={[styles.chip, selectedCategory === cat.key && styles.chipActive]}
                    onPress={() => setSelectedCategory(cat.key)}
                  >
                    <Text style={[styles.chipText, selectedCategory === cat.key && styles.chipTextActive]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Date filter hint */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>{t('report_filter_period')}</Text>
            <View style={styles.dateRow}>
              <TouchableOpacity
                style={[styles.dateBtn, !!dateFrom && styles.dateBtnActive]}
                onPress={() => {
                  if (dateFrom) {
                    setDateFrom('');
                  } else {
                    // Set from 30 days ago
                    const d = new Date();
                    d.setDate(d.getDate() - 30);
                    setDateFrom(d.toISOString().split('T')[0]);
                  }
                }}
              >
                <Ionicons name="calendar-outline" size={14} color={dateFrom ? Colors.white : Colors.textSecondary} />
                <Text style={[styles.dateBtnText, !!dateFrom && styles.dateBtnTextActive]}>
                  {dateFrom ? `${t('report_from')}: ${new Date(dateFrom).toLocaleDateString()}` : t('report_last_30_days')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dateBtn, !!dateTo && styles.dateBtnActive]}
                onPress={() => {
                  if (dateTo) {
                    setDateTo('');
                  } else {
                    // Set from 90 days ago
                    const d = new Date();
                    d.setDate(d.getDate() - 90);
                    setDateFrom(d.toISOString().split('T')[0]);
                    setDateTo(new Date().toISOString().split('T')[0]);
                  }
                }}
              >
                <Ionicons name="time-outline" size={14} color={dateTo ? Colors.white : Colors.textSecondary} />
                <Text style={[styles.dateBtnText, !!dateTo && styles.dateBtnTextActive]}>
                  {dateTo ? `${t('report_to')}: ${new Date(dateTo).toLocaleDateString()}` : t('report_last_90_days')}
                </Text>
              </TouchableOpacity>

              {(dateFrom || dateTo) && (
                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={() => { setDateFrom(''); setDateTo(''); }}
                >
                  <Ionicons name="close-circle" size={18} color={Colors.red} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* Column Customizer */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('report_columns')}</Text>
          <Text style={styles.cardSubtitle}>{t('report_columns_hint')}</Text>
          {scopeColumns.map(col => (
            <TouchableOpacity
              key={col.key}
              style={styles.columnRow}
              onPress={() => toggleColumn(col.key)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={col.enabled ? 'checkbox' : 'square-outline'}
                size={22}
                color={col.enabled ? Colors.secondary : Colors.textMuted}
              />
              <Text style={styles.columnLabel}>{t(col.labelKey as any)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Format & Orientation */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('report_format')}</Text>

          {/* Format selector */}
          <View style={styles.formatGrid}>
            {(['pdf', 'xlsx', 'docx', 'png'] as ExportFormat[]).map(fmt => (
              <TouchableOpacity
                key={fmt}
                style={[styles.formatBtn, format === fmt && styles.formatBtnActive]}
                onPress={() => setFormat(fmt)}
              >
                <Ionicons
                  name={formatIcons[fmt] as any}
                  size={24}
                  color={format === fmt ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.formatLabel, format === fmt && styles.formatLabelActive]}>
                  {fmt.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Orientation toggle */}
          <View style={styles.orientationRow}>
            <Text style={styles.orientationLabel}>{t('report_orientation')}</Text>
            <View style={styles.orientationToggle}>
              <TouchableOpacity
                style={[styles.orientBtn, orientation === 'portrait' && styles.orientBtnActive]}
                onPress={() => setOrientation('portrait')}
              >
                <Ionicons
                  name="phone-portrait-outline"
                  size={18}
                  color={orientation === 'portrait' ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.orientBtnText, orientation === 'portrait' && styles.orientBtnTextActive]}>
                  {t('report_portrait')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.orientBtn, orientation === 'landscape' && styles.orientBtnActive]}
                onPress={() => setOrientation('landscape')}
              >
                <Ionicons
                  name="phone-landscape-outline"
                  size={18}
                  color={orientation === 'landscape' ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.orientBtnText, orientation === 'landscape' && styles.orientBtnTextActive]}>
                  {t('report_landscape')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Preview Info */}
        <View style={styles.previewCard}>
          <Ionicons name="document-text-outline" size={20} color={Colors.secondary} />
          <View style={styles.previewInfo}>
            <Text style={styles.previewTitle}>{t('report_preview_info')}</Text>
            <Text style={styles.previewSub}>
              {buildDataRows().length} {t('report_records')} · {visibleColumns.length} {t('report_columns_count')} · {format.toUpperCase()} · {orientation === 'portrait' ? t('report_portrait') : t('report_landscape')}
            </Text>
          </View>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          style={[styles.generateBtn, isGenerating && styles.generateBtnDisabled]}
          onPress={handleGenerate}
          disabled={isGenerating}
          activeOpacity={0.8}
        >
          {isGenerating ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Ionicons name="download-outline" size={22} color={Colors.white} />
          )}
          <Text style={styles.generateBtnText}>
            {isGenerating ? t('report_generating') : t('report_generate')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  cardTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  cardSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  // Scope
  scopeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  scopeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  scopeBtnActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  scopeBtnText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  scopeBtnTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  // Filters
  filterSection: {
    marginBottom: Spacing.md,
  },
  filterLabel: {
    ...Typography.label,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  filterChips: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    maxWidth: 140,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.white,
  },
  dateRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateBtnActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  dateBtnText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  dateBtnTextActive: {
    color: Colors.white,
  },
  clearBtn: {
    padding: 4,
  },
  // Columns
  columnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.divider,
  },
  columnLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  // Format
  formatGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  formatBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  formatBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  formatLabel: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  formatLabelActive: {
    color: Colors.white,
  },
  // Orientation
  orientationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orientationLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  orientationToggle: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  orientBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  orientBtnActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  orientBtnText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  orientBtnTextActive: {
    color: Colors.white,
  },
  // Preview
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: `${Colors.secondary}15`,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: `${Colors.secondary}30`,
  },
  previewInfo: { flex: 1 },
  previewTitle: {
    ...Typography.body,
    color: Colors.secondary,
    fontWeight: '600',
  },
  previewSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  // Generate
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.md,
    paddingVertical: 14,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  generateBtnDisabled: {
    opacity: 0.7,
  },
  generateBtnText: {
    ...Typography.h4,
    color: Colors.white,
  },
});
