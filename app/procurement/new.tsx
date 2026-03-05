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
import { ProcurementProduct, ProductCategory } from '@/lib/types';

function generateId() {
  return `prod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function NewProductScreen() {
  const { t } = useLanguage();
  const params = useLocalSearchParams<{ editId?: string }>();
  const { products, settings, addProduct, updateProduct } = useApp();

  const editProduct = params.editId
    ? products.find((p) => p.id === params.editId)
    : undefined;
  const isEditing = !!editProduct;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProductCategory>('materials');
  const [technicalSpecs, setTechnicalSpecs] = useState('');
  const [estimatedUnitPrice, setEstimatedUnitPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [categoryModal, setCategoryModal] = useState(false);

  useEffect(() => {
    if (editProduct) {
      setName(editProduct.name);
      setDescription(editProduct.description);
      setCategory(editProduct.category);
      setTechnicalSpecs(editProduct.technicalSpecs);
      setEstimatedUnitPrice(String(editProduct.estimatedUnitPrice));
      setQuantity(String(editProduct.quantity));
    }
  }, [editProduct]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert(t('error'), t('required_field'));
      return;
    }

    const now = new Date().toISOString();
    const productData: ProcurementProduct = {
      id: editProduct ? editProduct.id : generateId(),
      name: name.trim(),
      description: description.trim(),
      category,
      technicalSpecs: technicalSpecs.trim(),
      estimatedUnitPrice: parseFloat(estimatedUnitPrice) || 0,
      quantity: parseInt(quantity, 10) || 1,
      currency: settings.currency,
      createdAt: editProduct ? editProduct.createdAt : now,
      updatedAt: now,
    };

    if (isEditing) {
      await updateProduct(productData);
    } else {
      await addProduct(productData);
    }
    router.back();
  };

  const categories: { value: ProductCategory; label: string; icon: string }[] = [
    { value: 'materials', label: t('category_materials'), icon: 'cube-outline' },
    { value: 'equipment', label: t('category_equipment'), icon: 'construct-outline' },
    { value: 'services', label: t('category_services'), icon: 'people-outline' },
  ];

  const getCategoryLabel = (c: ProductCategory) =>
    categories.find((cat) => cat.value === c)?.label || c;

  const totalEstimate = (parseFloat(estimatedUnitPrice) || 0) * (parseInt(quantity, 10) || 1);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <AppHeader
        title={isEditing ? t('product_edit') : t('product_new')}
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
        {/* Product Name */}
        <Text style={styles.label}>{t('product_name')} *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder={t('product_name')}
          placeholderTextColor={Colors.textMuted}
        />

        {/* Description */}
        <Text style={styles.label}>{t('product_description')}</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          placeholder={t('product_description')}
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
        />

        {/* Category */}
        <Text style={styles.label}>{t('product_category')}</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setCategoryModal(true)}
        >
          <View style={styles.pickerRow}>
            <Ionicons
              name={categories.find((c) => c.value === category)?.icon as never}
              size={18}
              color={Colors.secondary}
            />
            <Text style={styles.pickerText}>{getCategoryLabel(category)}</Text>
          </View>
          <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* Technical Specifications */}
        <Text style={styles.label}>{t('product_technical_specs')}</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={technicalSpecs}
          onChangeText={setTechnicalSpecs}
          placeholder={t('product_technical_specs')}
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={4}
        />

        {/* Price & Quantity row */}
        <View style={styles.row}>
          <View style={styles.col60}>
            <Text style={styles.label}>{t('product_estimated_price')} ({settings.currency})</Text>
            <TextInput
              style={styles.input}
              value={estimatedUnitPrice}
              onChangeText={setEstimatedUnitPrice}
              placeholder="0"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.col40}>
            <Text style={styles.label}>{t('product_quantity')}</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              placeholder="1"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Total estimate badge */}
        {totalEstimate > 0 && (
          <View style={styles.totalBadge}>
            <Ionicons name="calculator-outline" size={16} color={Colors.secondary} />
            <Text style={styles.totalBadgeText}>
              {t('procurement_estimated_total')}: {settings.currency} {totalEstimate.toLocaleString()}
            </Text>
          </View>
        )}

        {/* Save button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Ionicons name="checkmark" size={18} color={Colors.white} />
          <Text style={styles.saveBtnText}>{t('save')}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Category Modal */}
      <Modal visible={categoryModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setCategoryModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('product_category')}</Text>
            {categories.map((c) => (
              <TouchableOpacity
                key={c.value}
                style={[styles.modalOption, category === c.value && styles.modalOptionActive]}
                onPress={() => {
                  setCategory(c.value);
                  setCategoryModal(false);
                }}
              >
                <View style={styles.modalOptionRow}>
                  <Ionicons name={c.icon as never} size={18} color={category === c.value ? Colors.secondary : Colors.textSecondary} />
                  <Text
                    style={[
                      styles.modalOptionText,
                      category === c.value && styles.modalOptionTextActive,
                    ]}
                  >
                    {c.label}
                  </Text>
                </View>
                {category === c.value && (
                  <Ionicons name="checkmark" size={18} color={Colors.secondary} />
                )}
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
  col60: { flex: 3 },
  col40: { flex: 2 },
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
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pickerText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  totalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: `${Colors.secondary}10`,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  totalBadgeText: {
    ...Typography.body,
    color: Colors.secondary,
    fontWeight: '600',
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
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  modalOptionActive: {
    backgroundColor: `${Colors.secondary}10`,
  },
  modalOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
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
