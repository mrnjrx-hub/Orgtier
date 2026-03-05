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
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/lib/theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import AppHeader from '@/components/AppHeader';
import { Supplier } from '@/lib/types';

function generateId() {
  return `sup_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Ionicons name={icon as never} size={16} color={Colors.secondary} style={{ marginTop: 2, width: 20 }} />
      <View style={{ flex: 1 }}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={infoStyles.value}>{value || '—'}</Text>
      </View>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.sm,
  },
  label: { ...Typography.label, color: Colors.textMuted, marginBottom: 2 },
  value: { ...Typography.body, color: Colors.textPrimary },
});

export default function ProductDetailScreen() {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    products,
    settings,
    deleteProduct,
    getSuppliersForProduct,
    addSupplier,
    updateSupplier,
    deleteSupplier,
  } = useApp();

  const product = products.find((p) => p.id === id);
  const productSuppliers = product ? getSuppliersForProduct(product.id) : [];

  const [supplierModal, setSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  // Supplier form state
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supAddress, setSupAddress] = useState('');
  const [supPrice, setSupPrice] = useState('');

  if (!product) {
    return (
      <View style={styles.container}>
        <AppHeader title={t('procurement_title')} canGoBack />
        <View style={styles.notFound}>
          <Text style={{ ...Typography.body, color: Colors.textSecondary }}>
            Product not found.
          </Text>
        </View>
      </View>
    );
  }

  const categoryLabel = t(`category_${product.category}` as never);
  const totalEstimated = product.estimatedUnitPrice * product.quantity;
  const bestPrice = productSuppliers.length > 0 ? productSuppliers[0].identifiedUnitPrice : null;
  const totalIdentified = bestPrice !== null ? bestPrice * product.quantity : null;

  const handleDeleteProduct = () => {
    Alert.alert(t('product_delete'), t('product_delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteProduct(product.id);
          router.back();
        },
      },
    ]);
  };

  const openSupplierForm = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setSupName(supplier.name);
      setSupContact(supplier.contact);
      setSupPhone(supplier.phone);
      setSupEmail(supplier.email);
      setSupAddress(supplier.address);
      setSupPrice(String(supplier.identifiedUnitPrice));
    } else {
      setEditingSupplier(null);
      setSupName('');
      setSupContact('');
      setSupPhone('');
      setSupEmail('');
      setSupAddress('');
      setSupPrice('');
    }
    setSupplierModal(true);
  };

  const handleSaveSupplier = async () => {
    if (!supName.trim()) {
      Alert.alert(t('error'), t('required_field'));
      return;
    }
    const now = new Date().toISOString();
    const supplierData: Supplier = {
      id: editingSupplier ? editingSupplier.id : generateId(),
      productId: product.id,
      name: supName.trim(),
      contact: supContact.trim(),
      phone: supPhone.trim(),
      email: supEmail.trim(),
      address: supAddress.trim(),
      identifiedUnitPrice: parseFloat(supPrice) || 0,
      currency: settings.currency,
      createdAt: editingSupplier ? editingSupplier.createdAt : now,
      updatedAt: now,
    };

    if (editingSupplier) {
      await updateSupplier(supplierData);
    } else {
      await addSupplier(supplierData);
    }
    setSupplierModal(false);
  };

  const handleDeleteSupplier = (supplierId: string) => {
    Alert.alert(t('supplier_delete'), t('supplier_delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () => deleteSupplier(supplierId),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={product.name}
        canGoBack
        rightAction={{
          icon: 'create-outline',
          onPress: () => router.push(`/procurement/new?editId=${product.id}` as never),
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Category badge */}
        <View style={styles.categoryBadge}>
          <Ionicons
            name={
              product.category === 'materials'
                ? 'cube-outline'
                : product.category === 'equipment'
                ? 'construct-outline'
                : 'people-outline'
            }
            size={14}
            color={Colors.secondary}
          />
          <Text style={styles.categoryText}>{categoryLabel}</Text>
        </View>

        {/* Price card */}
        <View style={styles.priceCard}>
          <View style={styles.priceRow}>
            <View style={styles.priceCol}>
              <Text style={styles.priceLabel}>{t('product_estimated_price')}</Text>
              <Text style={styles.priceAmount}>
                {settings.currency} {product.estimatedUnitPrice.toLocaleString()}
              </Text>
              <Text style={styles.priceTotal}>
                Total: {settings.currency} {totalEstimated.toLocaleString()}
              </Text>
            </View>
            {totalIdentified !== null && (
              <>
                <View style={styles.priceDivider} />
                <View style={styles.priceCol}>
                  <Text style={styles.priceLabel}>{t('procurement_best_price')}</Text>
                  <Text
                    style={[
                      styles.priceAmount,
                      {
                        color:
                          bestPrice! <= product.estimatedUnitPrice
                            ? Colors.green
                            : Colors.red,
                      },
                    ]}
                  >
                    {settings.currency} {bestPrice!.toLocaleString()}
                  </Text>
                  <Text style={styles.priceTotal}>
                    Total: {settings.currency} {totalIdentified.toLocaleString()}
                  </Text>
                </View>
              </>
            )}
          </View>
          <View style={styles.priceQty}>
            <Ionicons name="layers-outline" size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.priceQtyText}>
              {t('product_quantity')}: {product.quantity}
            </Text>
          </View>
        </View>

        {/* Details card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          {!!product.description && (
            <InfoRow icon="document-text-outline" label={t('product_description')} value={product.description} />
          )}
          {!!product.technicalSpecs && (
            <InfoRow icon="hardware-chip-outline" label={t('product_technical_specs')} value={product.technicalSpecs} />
          )}
          <InfoRow icon="pricetag-outline" label={t('product_category')} value={categoryLabel} />
        </View>

        {/* Suppliers section */}
        <View style={styles.suppliersHeader}>
          <Text style={styles.sectionTitle}>
            {t('procurement_suppliers')} ({productSuppliers.length})
          </Text>
          <TouchableOpacity
            style={styles.addSupplierBtn}
            onPress={() => openSupplierForm()}
          >
            <Ionicons name="add" size={16} color={Colors.white} />
            <Text style={styles.addSupplierText}>{t('procurement_add_supplier')}</Text>
          </TouchableOpacity>
        </View>

        {productSuppliers.length === 0 ? (
          <View style={styles.noSuppliers}>
            <Ionicons name="business-outline" size={32} color={Colors.border} />
            <Text style={styles.noSuppliersText}>{t('procurement_no_suppliers')}</Text>
          </View>
        ) : (
          productSuppliers.map((supplier, index) => {
            const isOverBudget = supplier.identifiedUnitPrice > product.estimatedUnitPrice;
            const isBest = index === 0;
            return (
              <TouchableOpacity
                key={supplier.id}
                style={[
                  styles.supplierCard,
                  isBest && styles.supplierCardBest,
                ]}
                onPress={() => openSupplierForm(supplier)}
                onLongPress={() => handleDeleteSupplier(supplier.id)}
                activeOpacity={0.7}
              >
                {/* Rank */}
                <View
                  style={[
                    styles.rankBadge,
                    isBest && styles.rankBadgeBest,
                  ]}
                >
                  <Text style={[styles.rankText, isBest && styles.rankTextBest]}>
                    #{index + 1}
                  </Text>
                </View>

                <View style={styles.supplierInfo}>
                  <View style={styles.supplierTop}>
                    <Text style={styles.supplierName}>{supplier.name}</Text>
                    {isBest && (
                      <View style={styles.bestBadge}>
                        <Ionicons name="trophy" size={10} color={Colors.green} />
                        <Text style={styles.bestText}>{t('procurement_best_price')}</Text>
                      </View>
                    )}
                  </View>

                  {!!supplier.contact && (
                    <Text style={styles.supplierMeta}>
                      <Ionicons name="person-outline" size={11} color={Colors.textMuted} />
                      {' '}{supplier.contact}
                    </Text>
                  )}
                  {!!supplier.phone && (
                    <Text style={styles.supplierMeta}>
                      <Ionicons name="call-outline" size={11} color={Colors.textMuted} />
                      {' '}{supplier.phone}
                    </Text>
                  )}
                  {!!supplier.email && (
                    <Text style={styles.supplierMeta}>
                      <Ionicons name="mail-outline" size={11} color={Colors.textMuted} />
                      {' '}{supplier.email}
                    </Text>
                  )}

                  <View style={styles.supplierPriceRow}>
                    <Text
                      style={[
                        styles.supplierPrice,
                        { color: isOverBudget ? Colors.red : Colors.green },
                      ]}
                    >
                      {settings.currency} {supplier.identifiedUnitPrice.toLocaleString()}
                    </Text>
                    <View
                      style={[
                        styles.priceIndicator,
                        {
                          backgroundColor: isOverBudget
                            ? `${Colors.red}15`
                            : `${Colors.green}15`,
                        },
                      ]}
                    >
                      <Ionicons
                        name={isOverBudget ? 'arrow-up' : 'arrow-down'}
                        size={10}
                        color={isOverBudget ? Colors.red : Colors.green}
                      />
                      <Text
                        style={[
                          styles.priceIndicatorText,
                          { color: isOverBudget ? Colors.red : Colors.green },
                        ]}
                      >
                        {isOverBudget ? '+' : '-'}
                        {Math.abs(
                          supplier.identifiedUnitPrice - product.estimatedUnitPrice
                        ).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* Delete button */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteProduct}>
          <Ionicons name="trash-outline" size={16} color={Colors.red} />
          <Text style={styles.deleteBtnText}>{t('product_delete')}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Supplier Form Modal */}
      <Modal visible={supplierModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingSupplier ? t('supplier_edit') : t('supplier_new')}
              </Text>
              <TouchableOpacity onPress={() => setSupplierModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.formLabel}>{t('supplier_name')} *</Text>
              <TextInput
                style={styles.formInput}
                value={supName}
                onChangeText={setSupName}
                placeholder={t('supplier_name')}
                placeholderTextColor={Colors.textMuted}
              />

              <Text style={styles.formLabel}>{t('supplier_contact')}</Text>
              <TextInput
                style={styles.formInput}
                value={supContact}
                onChangeText={setSupContact}
                placeholder={t('supplier_contact')}
                placeholderTextColor={Colors.textMuted}
              />

              <Text style={styles.formLabel}>{t('supplier_phone')}</Text>
              <TextInput
                style={styles.formInput}
                value={supPhone}
                onChangeText={setSupPhone}
                placeholder={t('supplier_phone')}
                placeholderTextColor={Colors.textMuted}
                keyboardType="phone-pad"
              />

              <Text style={styles.formLabel}>{t('supplier_email')}</Text>
              <TextInput
                style={styles.formInput}
                value={supEmail}
                onChangeText={setSupEmail}
                placeholder={t('supplier_email')}
                placeholderTextColor={Colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.formLabel}>{t('supplier_address')}</Text>
              <TextInput
                style={[styles.formInput, { minHeight: 60 }]}
                value={supAddress}
                onChangeText={setSupAddress}
                placeholder={t('supplier_address')}
                placeholderTextColor={Colors.textMuted}
                multiline
              />

              <Text style={styles.formLabel}>{t('supplier_identified_price')} *</Text>
              <TextInput
                style={styles.formInput}
                value={supPrice}
                onChangeText={setSupPrice}
                placeholder="0"
                placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
              />

              <TouchableOpacity
                style={styles.formSaveBtn}
                onPress={handleSaveSupplier}
              >
                <Ionicons name="checkmark" size={18} color={Colors.white} />
                <Text style={styles.formSaveBtnText}>{t('save')}</Text>
              </TouchableOpacity>
            </ScrollView>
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
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: `${Colors.secondary}15`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    marginBottom: Spacing.md,
  },
  categoryText: {
    ...Typography.label,
    color: Colors.secondary,
  },

  // Price card
  priceCard: {
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceCol: {
    flex: 1,
    alignItems: 'center',
  },
  priceLabel: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  priceAmount: {
    ...Typography.h2,
    color: Colors.white,
  },
  priceTotal: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  priceDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.sm,
  },
  priceQty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    justifyContent: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  priceQtyText: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.7)',
  },

  // Details card
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  cardTitle: {
    ...Typography.label,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },

  // Suppliers section
  suppliersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  addSupplierBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  addSupplierText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '600',
  },
  noSuppliers: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  noSuppliersText: {
    ...Typography.body,
    color: Colors.textMuted,
  },

  // Supplier card
  supplierCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  supplierCardBest: {
    borderWidth: 1,
    borderColor: `${Colors.green}40`,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankBadgeBest: {
    backgroundColor: `${Colors.green}20`,
  },
  rankText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  rankTextBest: {
    color: Colors.green,
  },
  supplierInfo: {
    flex: 1,
  },
  supplierTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  supplierName: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
    flex: 1,
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: `${Colors.green}15`,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  bestText: {
    ...Typography.caption,
    color: Colors.green,
    fontWeight: '600',
    fontSize: 9,
  },
  supplierMeta: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  supplierPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  supplierPrice: {
    ...Typography.h4,
  },
  priceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  priceIndicatorText: {
    ...Typography.caption,
    fontWeight: '600',
  },

  // Delete
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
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

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.cardBg,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.md,
    maxHeight: '85%',
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  modalTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  formLabel: {
    ...Typography.label,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  formInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    ...Typography.body,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  formSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  formSaveBtnText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: '600',
  },
});
