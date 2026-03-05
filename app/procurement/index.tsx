import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import { ProcurementProduct, ProductCategory } from '@/lib/types';
import { TranslationKey } from '@/lib/i18n';

const CATEGORY_ICONS: Record<ProductCategory, string> = {
  materials: 'cube-outline',
  equipment: 'construct-outline',
  services: 'people-outline',
};

const CATEGORY_COLORS: Record<ProductCategory, string> = {
  materials: Colors.secondary,
  equipment: Colors.amber,
  services: '#1565C0',
};

export default function ProcurementScreen() {
  const { t } = useLanguage();
  const { products, suppliers, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');

  const categories: { key: ProductCategory | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: t('filter'), icon: 'grid-outline' },
    { key: 'materials', label: t('category_materials'), icon: 'cube-outline' },
    { key: 'equipment', label: t('category_equipment'), icon: 'construct-outline' },
    { key: 'services', label: t('category_services'), icon: 'people-outline' },
  ];

  const filteredProducts = useMemo(() => {
    let filtered = products;
    if (activeCategory !== 'all') {
      filtered = filtered.filter((p) => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [products, activeCategory, searchQuery]);

  // Group products by category
  const grouped = useMemo(() => {
    const groups: Record<string, ProcurementProduct[]> = {};
    filteredProducts.forEach((p) => {
      if (!groups[p.category]) groups[p.category] = [];
      groups[p.category].push(p);
    });
    return groups;
  }, [filteredProducts]);

  // Budget calculations
  const totalEstimated = useMemo(
    () => products.reduce((sum, p) => sum + p.estimatedUnitPrice * p.quantity, 0),
    [products]
  );

  const totalIdentified = useMemo(() => {
    let total = 0;
    products.forEach((p) => {
      const productSuppliers = suppliers.filter((s) => s.productId === p.id);
      if (productSuppliers.length > 0) {
        const bestPrice = Math.min(...productSuppliers.map((s) => s.identifiedUnitPrice));
        total += bestPrice * p.quantity;
      }
    });
    return total;
  }, [products, suppliers]);

  const budgetDiff = totalEstimated - totalIdentified;
  const isUnderBudget = budgetDiff >= 0;

  const getProductBestPrice = (productId: string): number | null => {
    const productSuppliers = suppliers.filter((s) => s.productId === productId);
    if (productSuppliers.length === 0) return null;
    return Math.min(...productSuppliers.map((s) => s.identifiedUnitPrice));
  };

  const getSupplierCount = (productId: string): number => {
    return suppliers.filter((s) => s.productId === productId).length;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={t('procurement_title')}
        rightAction={{
          icon: 'add',
          onPress: () => router.push('/procurement/new' as never),
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Budget Overview Widget */}
        {products.length > 0 && (
          <View style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <Ionicons name="wallet-outline" size={20} color={Colors.white} />
              <Text style={styles.budgetTitle}>{t('procurement_budget_overview')}</Text>
            </View>
            <View style={styles.budgetRow}>
              <View style={styles.budgetCol}>
                <Text style={styles.budgetLabel}>{t('procurement_estimated_total')}</Text>
                <Text style={styles.budgetAmount}>
                  {settings.currency} {totalEstimated.toLocaleString()}
                </Text>
              </View>
              <View style={styles.budgetDivider} />
              <View style={styles.budgetCol}>
                <Text style={styles.budgetLabel}>{t('procurement_identified_total')}</Text>
                <Text style={styles.budgetAmount}>
                  {settings.currency} {totalIdentified > 0 ? totalIdentified.toLocaleString() : '—'}
                </Text>
              </View>
            </View>
            {totalIdentified > 0 && (
              <View
                style={[
                  styles.budgetBadge,
                  { backgroundColor: isUnderBudget ? `${Colors.green}30` : `${Colors.red}30` },
                ]}
              >
                <Ionicons
                  name={isUnderBudget ? 'trending-down' : 'trending-up'}
                  size={14}
                  color={isUnderBudget ? Colors.green : Colors.red}
                />
                <Text
                  style={[
                    styles.budgetBadgeText,
                    { color: isUnderBudget ? Colors.green : Colors.red },
                  ]}
                >
                  {isUnderBudget ? t('procurement_under_budget') : t('procurement_over_budget')}
                  {' '}({settings.currency} {Math.abs(budgetDiff).toLocaleString()})
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('search')}
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        {/* Category filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.categoryChip,
                activeCategory === cat.key && styles.categoryChipActive,
              ]}
              onPress={() => setActiveCategory(cat.key)}
            >
              <Ionicons
                name={cat.icon as never}
                size={14}
                color={activeCategory === cat.key ? Colors.white : Colors.textSecondary}
              />
              <Text
                style={[
                  styles.categoryChipText,
                  activeCategory === cat.key && styles.categoryChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Product List */}
        {filteredProducts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={48} color={Colors.border} />
            <Text style={styles.emptyTitle}>{t('procurement_empty')}</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => router.push('/procurement/new' as never)}
            >
              <Ionicons name="add" size={18} color={Colors.white} />
              <Text style={styles.addBtnText}>{t('product_new')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {activeCategory === 'all' ? (
              // Grouped by category
              Object.entries(grouped).map(([category, prods]) => (
                <View key={category} style={styles.categorySection}>
                  <View style={styles.categorySectionHeader}>
                    <View
                      style={[
                        styles.categorySectionIcon,
                        {
                          backgroundColor: `${CATEGORY_COLORS[category as ProductCategory]}20`,
                        },
                      ]}
                    >
                      <Ionicons
                        name={CATEGORY_ICONS[category as ProductCategory] as never}
                        size={16}
                        color={CATEGORY_COLORS[category as ProductCategory]}
                      />
                    </View>
                    <Text style={styles.categorySectionTitle}>
                      {t(`category_${category}` as never)}
                    </Text>
                    <Text style={styles.categorySectionCount}>{prods.length}</Text>
                  </View>
                  {prods.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      bestPrice={getProductBestPrice(product.id)}
                      supplierCount={getSupplierCount(product.id)}
                      currency={settings.currency}
                      t={t}
                    />
                  ))}
                </View>
              ))
            ) : (
              // Flat list
              filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  bestPrice={getProductBestPrice(product.id)}
                  supplierCount={getSupplierCount(product.id)}
                  currency={settings.currency}
                  t={t}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function ProductCard({
  product,
  bestPrice,
  supplierCount,
  currency,
  t,
}: {
  product: ProcurementProduct;
  bestPrice: number | null;
  supplierCount: number;
  currency: string;
  t: (key: TranslationKey) => string;
}) {
  const isOverBudget = bestPrice !== null && bestPrice > product.estimatedUnitPrice;
  const isUnderBudget = bestPrice !== null && bestPrice <= product.estimatedUnitPrice;
  const priceIndicatorColor = isOverBudget ? Colors.red : isUnderBudget ? Colors.green : 'transparent';

  return (
    <TouchableOpacity
      style={[
        styles.productCard,
        bestPrice !== null && {
          borderRightWidth: 4,
          borderRightColor: priceIndicatorColor,
        },
      ]}
      onPress={() => router.push(`/procurement/${product.id}` as never)}
      activeOpacity={0.7}
    >
      <View style={styles.productTop}>
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>
            {product.name}
          </Text>
          {!!product.description && (
            <Text style={styles.productDesc} numberOfLines={1}>
              {product.description}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      </View>

      <View style={styles.productBottom}>
        <View style={styles.productMeta}>
          <Text style={styles.productPrice}>
            {currency} {product.estimatedUnitPrice.toLocaleString()}
          </Text>
          <Text style={styles.productQty}>× {product.quantity}</Text>
        </View>

        <View style={styles.productMeta}>
          {bestPrice !== null && (
            <View
              style={[
                styles.priceBadge,
                { backgroundColor: isOverBudget ? `${Colors.red}15` : `${Colors.green}15` },
              ]}
            >
              <Ionicons
                name={isOverBudget ? 'arrow-up' : 'arrow-down'}
                size={10}
                color={isOverBudget ? Colors.red : Colors.green}
              />
              <Text
                style={[
                  styles.priceBadgeText,
                  { color: isOverBudget ? Colors.red : Colors.green },
                ]}
              >
                {currency} {bestPrice.toLocaleString()}
              </Text>
            </View>
          )}
          <View style={styles.supplierBadge}>
            <Ionicons name="business-outline" size={10} color={Colors.textMuted} />
            <Text style={styles.supplierBadgeText}>
              {supplierCount} {t('procurement_suppliers').toLowerCase()}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },

  // Budget overview
  budgetCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  budgetTitle: {
    ...Typography.label,
    color: 'rgba(255,255,255,0.8)',
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetCol: {
    flex: 1,
    alignItems: 'center',
  },
  budgetLabel: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  budgetAmount: {
    ...Typography.h3,
    color: Colors.white,
  },
  budgetDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: Spacing.sm,
  },
  budgetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    marginTop: Spacing.sm,
  },
  budgetBadgeText: {
    ...Typography.caption,
    fontWeight: '600',
  },

  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: 4,
  },

  // Category filter
  categoryRow: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  categoryChipText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: Colors.white,
  },

  // Category sections
  categorySection: {
    marginBottom: Spacing.md,
  },
  categorySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  categorySectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categorySectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    flex: 1,
  },
  categorySectionCount: {
    ...Typography.caption,
    color: Colors.textMuted,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },

  // Product card
  productCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  productTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  productDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  productBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  productPrice: {
    ...Typography.bodySmall,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  productQty: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  priceBadgeText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  supplierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  supplierBadgeText: {
    ...Typography.caption,
    color: Colors.textMuted,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  addBtnText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: '600',
  },
});
