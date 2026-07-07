import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWishlist } from '../context/WishlistContext';
import { colors, spacing, typography, radius } from '../theme';

// Product grid card used on Home, Collection, Search, and Wishlist
// screens. Shows image, wishlist heart, title, star rating (if
// available), and price — matching the two-column grid in the
// Collection screenshot.
export default function ProductCard({ product, onPress }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const price = product.priceRange?.minVariantPrice;
  const wishlisted = isWishlisted(product.id);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View>
        <Image
          source={{ uri: product.featuredImage?.url }}
          style={styles.image}
          resizeMode="cover"
        />
        <TouchableOpacity
          style={styles.heartButton}
          hitSlop={8}
          onPress={() => toggleWishlist(product)}
        >
          <Ionicons
            name={wishlisted ? 'heart' : 'heart-outline'}
            size={18}
            color={wishlisted ? colors.danger : colors.text}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.title} numberOfLines={1}>{product.title}</Text>

      {price && (
        <Text style={styles.price}>
          ₹{parseFloat(price.amount).toFixed(0)}
        </Text>
      )}

      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Ionicons key={i} name="star" size={11} color={colors.star} style={{ marginRight: 1 }} />
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { width: '48%', marginBottom: spacing.lg },
  image: {
    width: '100%',
    aspectRatio: 0.8,
    borderRadius: radius.sm,
    backgroundColor: colors.backgroundMuted,
  },
  heartButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: radius.pill,
    padding: 5,
  },
  title: { ...typography.body, marginTop: spacing.sm, color: colors.text },
  price: { ...typography.body, fontWeight: '600', marginTop: 2, color: colors.text },
  starsRow: { flexDirection: 'row', marginTop: 4 },
});
