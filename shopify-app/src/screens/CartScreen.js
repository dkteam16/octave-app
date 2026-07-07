import React from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { useCart } from '../context/CartContext';

export default function CartScreen() {
  const { cart, changeQuantity, removeItem } = useCart();

  const handleCheckout = async () => {
    if (!cart?.checkoutUrl) return;
    // Opens Shopify's own hosted checkout (payment, taxes, discounts,
    // Apple Pay / Google Pay) in an in-app browser. This is the
    // recommended pattern: never try to rebuild Shopify's checkout
    // yourself inside the app.
    await WebBrowser.openBrowserAsync(cart.checkoutUrl);
  };

  if (!cart || cart.lines.length === 0) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.emptyText}>Your cart is empty.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={cart.lines}
        keyExtractor={(line) => line.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={<Text style={styles.heading}>Your cart</Text>}
        renderItem={({ item: line }) => {
          const merch = line.merchandise;
          return (
            <View style={styles.lineItem}>
              <Image
                source={{ uri: merch.product.featuredImage?.url }}
                style={styles.image}
              />
              <View style={styles.lineInfo}>
                <Text style={styles.lineTitle} numberOfLines={1}>{merch.product.title}</Text>
                <Text style={styles.lineVariant}>{merch.title}</Text>
                <Text style={styles.linePrice}>
                  {merch.price.currencyCode} {parseFloat(merch.price.amount).toFixed(2)}
                </Text>

                <View style={styles.quantityRow}>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => changeQuantity(line.id, Math.max(1, line.quantity - 1))}
                  >
                    <Text style={styles.qtyButtonText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{line.quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => changeQuantity(line.id, line.quantity + 1)}
                  >
                    <Text style={styles.qtyButtonText}>+</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => removeItem(line.id)} style={styles.removeButton}>
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            {cart.cost.totalAmount.currencyCode} {parseFloat(cart.cost.totalAmount.amount).toFixed(2)}
          </Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutButtonText}>Checkout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#666' },
  listContent: { padding: 16 },
  heading: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  lineItem: { flexDirection: 'row', marginBottom: 20 },
  image: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#f2f2f2' },
  lineInfo: { flex: 1, marginLeft: 12 },
  lineTitle: { fontSize: 15, fontWeight: '500' },
  lineVariant: { fontSize: 13, color: '#888', marginTop: 2 },
  linePrice: { fontSize: 14, marginTop: 4 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  qtyButton: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#ddd',
    justifyContent: 'center', alignItems: 'center',
  },
  qtyButtonText: { fontSize: 16 },
  qtyValue: { marginHorizontal: 12, fontSize: 14 },
  removeButton: { marginLeft: 16 },
  removeText: { color: '#a32d2d', fontSize: 13 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#eee' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { fontSize: 16, fontWeight: '500' },
  totalValue: { fontSize: 16, fontWeight: '600' },
  checkoutButton: { backgroundColor: '#000', paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  checkoutButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
