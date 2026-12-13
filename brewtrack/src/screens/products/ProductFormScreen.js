import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { Card, PrimaryButton } from '../../components/ui';
import { PRODUCT_CATEGORIES } from '../../constants';
import { colors, radius, spacing } from '../../theme';

/*
 * PRODUCTS FEATURE  --  Owner: Xavier
 * Add / edit form. Optional route.params.productId puts it in edit mode.
 */
export default function ProductFormScreen({ navigation, route }) {
  const { products, addProduct, updateProduct, deleteProduct } = useApp();
  const productId = route.params?.productId;
  const existing = products.find((p) => p.id === productId);

  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(existing ? Number(existing.price).toFixed(2) : '');
  const [category, setCategory] = useState(existing?.category ?? PRODUCT_CATEGORIES[0]);
  const [available, setAvailable] = useState(existing?.available ?? true);
  const [errors, setErrors] = useState({});

  React.useEffect(() => {
    navigation.setOptions({ title: existing ? 'Edit Product' : 'New Product' });
  }, [navigation, existing]);

  const validate = () => {
    const e = {};
    const trimmed = name.trim();
    const num = Number(price.replace(',', '.'));
    if (!trimmed) e.name = 'Name is required.';
    else if (
      products.some((p) => p.id !== productId && p.name.toLowerCase() === trimmed.toLowerCase())
    )
      e.name = 'A product with this name already exists.';
    if (!price.trim()) e.price = 'Price is required.';
    else if (!Number.isFinite(num) || num <= 0) e.price = 'Enter a price greater than 0.';
    else if (num > 9999) e.price = 'Price is too large.';
    setErrors(e);
    return Object.keys(e).length === 0 ? { name: trimmed, price: Math.round(num * 100) / 100 } : null;
  };

  const save = () => {
    const valid = validate();
    if (!valid) return;
    const data = { ...valid, category, available };
    if (existing) updateProduct(existing.id, data);
    else addProduct(data);
    navigation.goBack();
  };

  const remove = () =>
    Alert.alert('Delete product', `Delete "${existing.name}"? Past orders are not affected.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteProduct(existing.id);
          navigation.goBack();
        },
      },
    ]);

  if (productId && !existing) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>This product no longer exists.</Text>
        <PrimaryButton title="Back" variant="secondary" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Card style={styles.group}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Vanilla Latte"
            placeholderTextColor={colors.textMuted}
            maxLength={40}
          />
          {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

          <Text style={[styles.label, styles.gap]}>Price</Text>
          <View style={[styles.input, styles.priceRow, errors.price && styles.inputError]}>
            <Text style={styles.currency}>$</Text>
            <TextInput
              style={styles.priceInput}
              value={price}
              onChangeText={setPrice}
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              maxLength={7}
            />
          </View>
          {errors.price ? <Text style={styles.error}>{errors.price}</Text> : null}
        </Card>

        <Card style={styles.group}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.chips}>
            {PRODUCT_CATEGORIES.map((c) => {
              const on = c === category;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={[styles.group, styles.switchRow]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Available</Text>
            <Text style={styles.hint}>Unavailable items can't be added to new orders.</Text>
          </View>
          <Switch
            value={available}
            onValueChange={setAvailable}
            trackColor={{ false: colors.border, true: colors.caramel }}
            thumbColor="#fff"
          />
        </Card>

        <PrimaryButton title={existing ? 'Save changes' : 'Add product'} onPress={save} />
        <PrimaryButton title="Cancel" variant="secondary" onPress={() => navigation.goBack()} />
        {existing ? (
          <PrimaryButton title="Delete product" variant="danger" onPress={remove} />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md, backgroundColor: colors.cream },
  group: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: colors.roast, textTransform: 'uppercase', letterSpacing: 0.6 },
  gap: { marginTop: spacing.sm },
  hint: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  input: {
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    fontSize: 16,
    color: colors.text,
  },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger, fontSize: 13 },
  priceRow: { flexDirection: 'row', alignItems: 'center' },
  currency: { fontSize: 16, color: colors.textMuted, marginRight: 4 },
  priceInput: { flex: 1, fontSize: 16, color: colors.text, minHeight: 46 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 4 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.espresso, borderColor: colors.espresso },
  chipText: { fontWeight: '600', color: colors.roast },
  chipTextOn: { color: '#fff' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
