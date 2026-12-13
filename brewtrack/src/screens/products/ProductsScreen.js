import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { Card, EmptyState, FAB } from '../../components/ui';
import { PRODUCT_CATEGORIES } from '../../constants';
import { colors, radius, spacing } from '../../theme';
import { formatCurrency } from '../../utils/format';

/*
 * PRODUCTS FEATURE  --  Owner: Xavier
 * List with search, category filter chips, availability toggle,
 * edit (tap card), delete (with confirmation) and add (FAB).
 */

const CATEGORY_ICONS = {
  Coffee: 'cafe',
  Tea: 'leaf',
  Bakery: 'restaurant',
  Other: 'pricetag',
};
const FILTERS = ['All', ...PRODUCT_CATEGORIES];

export default function ProductsScreen({ navigation }) {
  const { products, updateProduct, deleteProduct } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => filter === 'All' || p.category === filter)
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, query, filter]);

  const availableCount = products.filter((p) => p.available).length;

  const confirmDelete = (p) =>
    Alert.alert('Delete product', `Delete "${p.name}"? Past orders are not affected.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(p.id) },
    ]);

  const header = (
    <View style={styles.headerWrap}>
      <View style={styles.summary}>
        <Text style={styles.summaryNum}>{products.length}</Text>
        <Text style={styles.summaryLbl}>items</Text>
        <View style={styles.dot} />
        <Text style={styles.summaryNum}>{availableCount}</Text>
        <Text style={styles.summaryLbl}>available</Text>
      </View>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.chips}>
        {FILTERS.map((f) => {
          const on = f === filter;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{f}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={visible}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={
          products.length === 0 ? (
            <EmptyState title="No products yet" message="Tap + to add your first item." />
          ) : (
            <EmptyState
              icon="search-outline"
              title="No matches"
              message="Try a different search or category."
            />
          )
        }
        renderItem={({ item }) => (
          <Card
            style={[styles.card, !item.available && styles.cardOff]}
            onPress={() => navigation.navigate('ProductForm', { productId: item.id })}
          >
            <View style={styles.icon}>
              <Ionicons
                name={CATEGORY_ICONS[item.category] || 'pricetag'}
                size={22}
                color={colors.roast}
              />
            </View>
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.meta}>
                {item.category} · {item.available ? 'Available' : 'Unavailable'}
              </Text>
              <Text style={styles.price}>{formatCurrency(item.price)}</Text>
            </View>
            <View style={styles.actions}>
              <Switch
                value={!!item.available}
                onValueChange={(v) => updateProduct(item.id, { available: v })}
                trackColor={{ false: colors.border, true: colors.caramel }}
                thumbColor="#fff"
                accessibilityLabel={`${item.name} available`}
              />
              <Pressable
                onPress={() => confirmDelete(item)}
                hitSlop={10}
                accessibilityLabel={`Delete ${item.name}`}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
          </Card>
        )}
      />
      <FAB label="Add product" onPress={() => navigation.navigate('ProductForm')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  list: { padding: spacing.md, paddingBottom: 96, gap: spacing.sm },
  headerWrap: { gap: spacing.sm, marginBottom: spacing.xs },
  summary: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  summaryNum: { fontSize: 22, fontWeight: '800', color: colors.espresso },
  summaryLbl: { fontSize: 13, color: colors.textMuted },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.border, marginHorizontal: 6 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.foam,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    minHeight: 44,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.foam,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.espresso, borderColor: colors.espresso },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.roast },
  chipTextOn: { color: '#fff' },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  cardOff: { opacity: 0.65 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  price: { fontSize: 15, fontWeight: '800', color: colors.caramel, marginTop: 4 },
  actions: { alignItems: 'center', gap: spacing.sm },
});
