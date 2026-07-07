import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { createCart, addCartLine, updateCartLine, removeCartLine, getCart } from '../api/cart';

const CART_ID_KEY = 'shopify_cart_id';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app start, restore a previously saved cart so it survives app restarts.
  useEffect(() => {
    (async () => {
      try {
        const savedId = await SecureStore.getItemAsync(CART_ID_KEY);
        if (savedId) {
          const existing = await getCart(savedId);
          if (existing) setCart(existing);
        }
      } catch (e) {
        console.error('Failed to restore cart:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistCartId = async (id) => {
    await SecureStore.setItemAsync(CART_ID_KEY, id);
  };

  const addToCart = useCallback(async (variantId, quantity = 1) => {
    if (!cart) {
      const newCart = await createCart(variantId, quantity);
      await persistCartId(newCart.id);
      setCart(newCart);
      return newCart;
    }
    const updated = await addCartLine(cart.id, variantId, quantity);
    setCart(updated);
    return updated;
  }, [cart]);

  const changeQuantity = useCallback(async (lineId, quantity) => {
    if (!cart) return;
    const updated = await updateCartLine(cart.id, lineId, quantity);
    setCart(updated);
  }, [cart]);

  const removeItem = useCallback(async (lineId) => {
    if (!cart) return;
    const updated = await removeCartLine(cart.id, lineId);
    setCart(updated);
  }, [cart]);

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, changeQuantity, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
