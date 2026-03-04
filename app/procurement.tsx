import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import AppHeader from '@/components/AppHeader';

export default function ProcurementScreen() {
  const { t } = useLanguage();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader title={t('procurement_title')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Coming soon card */}
        <View style={styles.comingSoonCard}>
          <View style={styles.iconWrap}>
            <Ionicons name="cart-outline" size={48} color={Colors.secondary} />
          </View>
          <Text style={styles.comingSoonTitle}>{t('procurement_title')}</Text>
          <Text style={styles.comingSoonText}>{t('procurement_coming_soon')}</Text>
        </View>

        {/* Phase overview */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Phase 3 Roadmap</Text>

          {[
            { icon: 'cube-outline', text: 'Procurement Items Management' },
            { icon: 'business-outline', text: 'Supplier Directory' },
            { icon: 'receipt-outline', text: 'Purchase Order Tracking' },
            { icon: 'analytics-outline', text: 'Procurement Analytics' },
            { icon: 'checkmark-done-outline', text: 'Approval Workflows' },
          ].map((item, index) => (
            <View key={index} style={styles.roadmapItem}>
              <View style={styles.roadmapDot}>
                <Ionicons name={item.icon as never} size={16} color={Colors.textMuted} />
              </View>
              <Text style={styles.roadmapText}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Stats placeholder */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="cube-outline" size={24} color={Colors.border} />
            <Text style={styles.statNum}>—</Text>
            <Text style={styles.statLabel}>Items</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="business-outline" size={24} color={Colors.border} />
            <Text style={styles.statNum}>—</Text>
            <Text style={styles.statLabel}>Suppliers</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="cash-outline" size={24} color={Colors.border} />
            <Text style={styles.statNum}>—</Text>
            <Text style={styles.statLabel}>Budget</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  comingSoonCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${Colors.secondary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  comingSoonTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  comingSoonText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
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
    marginBottom: Spacing.md,
  },
  roadmapItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  roadmapDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roadmapText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    ...Shadows.sm,
  },
  statNum: {
    ...Typography.h3,
    color: Colors.textMuted,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
});
