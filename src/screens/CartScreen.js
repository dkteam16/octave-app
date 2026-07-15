import React from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { useCart } from '../context/CartContext';
import { colors, spacing, typography, radius } from '../theme';

export default function CartScreen({ navigation }) {
  const { cart, changeQuantity, removeItem } = useCart();

  const handleCheckout = async () => {
    if (!cart?.checkoutUrl) return;
    // Opens Shopify's own hosted checkout (payment, taxes, discounts,
    // Apple Pay / Google Pay) in an in-app browser. This is the
    // recommended pattern: never try to rebuild Shopify's checkout
    // yourself inside the app.
    await WebBrowser.openBrowserAsync(cart.checkoutUrl);
  };

  const isEmpty = !cart || cart.lines.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.heading}>Your Shopping Bag</Text>
      </View>

      {isEmpty ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Your Shopping Bag is empty</Text>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => navigation.getParent()?.navigate('ShopTab', { screen: 'Home' })}
          >
            <Text style={styles.continueButtonText}>CONTINUE SHOPPING</Text>
          </TouchableOpacity>

          <View style={styles.saveForLaterSection}>
            <Text style={styles.saveForLaterTitle}>Save For Later</Text>
            <Text style={styles.saveForLaterEmpty}>
              Items will appear here as you save them from your shopping bag.
            </Text>
          </View>
        </View>
      ) : (
        <>
          <FlatList
            data={cart.lines}
            keyExtractor={(line) => line.id}
            contentContainerStyle={styles.listContent}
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
                      ₹{parseFloat(merch.price.amount).toFixed(0)}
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
                ₹{parseFloat(cart.cost.totalAmount.amount).toFixed(0)}
              </Text>
            </View>
            <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
              <Text style={styles.checkoutButtonText}>CHECKOUT</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: { padding: spacing.md, borderBottomWidth: 1, borderColor: colors.border },
  heading: { ...typography.h2, fontSize: 13, color: colors.textMuted },
  emptyState: { padding: spacing.md },
  emptyText: { ...typography.body, color: colors.text, marginVertical: spacing.lg },
  continueButton: {
    backgroundColor: colors.black, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center',
  },
  continueButtonText: { color: colors.white, fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },
  saveForLaterSection: { marginTop: spacing.xl },
  saveForLaterTitle: { ...typography.h2, fontSize: 14, marginBottom: spacing.sm },
  saveForLaterEmpty: { ...typography.small, color: colors.textLight },
  listContent: { padding: spacing.md },
  lineItem: { flexDirection: 'row', marginBottom: spacing.lg },
  image: { width: 80, height: 80, borderRadius: radius.sm, backgroundColor: colors.backgroundMuted },
  lineInfo: { flex: 1, marginLeft: spacing.md },
  lineTitle: { fontSize: 15, fontWeight: '500', color: colors.text },
  lineVariant: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  linePrice: { fontSize: 14, marginTop: 4, color: colors.text },
  quantityRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  qtyButton: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: colors.borderDark,
    justifyContent: 'center', alignItems: 'center',
  },
  qtyButtonText: { fontSize: 16, color: colors.text },
  qtyValue: { marginHorizontal: spacing.md, fontSize: 14, color: colors.text },
  removeButton: { marginLeft: spacing.md },
  removeText: { color: colors.danger, fontSize: 13 },
  footer: { 
    padding: spacing.md, 
    borderTopWidth: 1, 
    borderTopColor: colors.border,
    marginBottom: Platform.OS === 'ios' ? 90 : 80,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  totalLabel: { fontSize: 16, fontWeight: '500', color: colors.text },
  totalValue: { fontSize: 16, fontWeight: '600', color: colors.text },
  checkoutButton: {
    backgroundColor: colors.black, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center',
  },
  checkoutButtonText: { color: colors.white, fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },
});
