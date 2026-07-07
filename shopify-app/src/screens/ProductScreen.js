import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProductByHandle } from '../api/products';
import { useCart } from '../context/CartContext';

// Usage: navigation.navigate('Product', { handle: 'blue-t-shirt' })
export default function ProductScreen({ route, navigation }) {
  const { handle } = route.params;
  const { width } = useWindowDimensions();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await getProductByHandle(handle);
      setProduct(data);
      // Default to the first variant's options
      if (data?.variants?.length) {
        const defaults = {};
        data.variants[0].selectedOptions.forEach((opt) => {
          defaults[opt.name] = opt.value;
        });
        setSelectedOptions(defaults);
      }
      setLoading(false);
    })();
  }, [handle]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Product not found.</Text>
      </SafeAreaView>
    );
  }

  // Find the variant matching the currently selected options
  const selectedVariant = product.variants.find((variant) =>
    variant.selectedOptions.every((opt) => selectedOptions[opt.name] === opt.value)
  );

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    setAdding(true);
    try {
      await addToCart(selectedVariant.id, 1);
      Alert.alert('Added to cart', `${product.title} was added to your cart.`);
    } catch (e) {
      Alert.alert('Error', 'Could not add this item to your cart. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView>
        {product.images.length > 0 && (
          <Image
            source={{ uri: product.images[0].url }}
            style={{ width, height: width }}
            resizeMode="cover"
          />
        )}

        <View style={styles.content}>
          <Text style={styles.title}>{product.title}</Text>

          {selectedVariant && (
            <Text style={styles.price}>
              {selectedVariant.price.currencyCode} {parseFloat(selectedVariant.price.amount).toFixed(2)}
            </Text>
          )}

          {/* Option pickers, e.g. Size, Color */}
          {product.options.map((option) => (
            <View key={option.name} style={styles.optionGroup}>
              <Text style={styles.optionLabel}>{option.name}</Text>
              <View style={styles.optionValues}>
                {option.values.map((value) => {
                  const isSelected = selectedOptions[option.name] === value;
                  return (
                    <TouchableOpacity
                      key={value}
                      style={[styles.optionPill, isSelected && styles.optionPillSelected]}
                      onPress={() =>
                        setSelectedOptions((prev) => ({ ...prev, [option.name]: value }))
                      }
                    >
                      <Text style={[styles.optionPillText, isSelected && styles.optionPillTextSelected]}>
                        {value}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          <Text style={styles.description}>{product.description}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.addButton,
            (!selectedVariant?.availableForSale || adding) && styles.addButtonDisabled,
          ]}
          disabled={!selectedVariant?.availableForSale || adding}
          onPress={handleAddToCart}
        >
          <Text style={styles.addButtonText}>
            {adding
              ? 'Adding...'
              : selectedVariant?.availableForSale
              ? 'Add to cart'
              : 'Out of stock'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  title: { fontSize: 22, fontWeight: '600' },
  price: { fontSize: 18, color: '#444', marginTop: 4 },
  optionGroup: { marginTop: 16 },
  optionLabel: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
  optionValues: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  optionPillSelected: { borderColor: '#000', backgroundColor: '#000' },
  optionPillText: { fontSize: 14, color: '#000' },
  optionPillTextSelected: { color: '#fff' },
  description: { marginTop: 20, fontSize: 14, lineHeight: 20, color: '#444' },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#eee' },
  addButton: { backgroundColor: '#000', paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  addButtonDisabled: { backgroundColor: '#999' },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
