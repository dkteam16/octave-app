import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function ProductCard({ product, onPress }) {
  const price = product.priceRange?.minVariantPrice;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: product.featuredImage?.url }}
        style={styles.image}
        resizeMode="cover"
      />
      <Text style={styles.title} numberOfLines={1}>{product.title}</Text>
      {price && (
        <Text style={styles.price}>
          {price.currencyCode} {parseFloat(price.amount).toFixed(2)}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    marginBottom: 16,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    backgroundColor: '#f2f2f2',
  },
  title: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  price: {
    marginTop: 2,
    fontSize: 14,
    color: '#666',
  },
});
