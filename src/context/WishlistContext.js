import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WISHLIST_KEY = 'wishlist_products';
const WishlistContext = createContext(null);

// Wishlist is stored purely on-device (AsyncStorage), keyed by product id.
// It does not sync to Shopify or across devices — resets if the app is
// uninstalled. Good enough for a v1; can be upgraded later to sync with
// the Shopify Customer Account API if you want it to follow the user.
export function WishlistProvider({ children }) {
  const [items, setItems] = useState({}); // { [productId]: productSummary }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(WISHLIST_KEY);
        if (saved) setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load wishlist:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (next) => {
    setItems(next);
    try {
      await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    } catch (e) {
      console.error('Failed to save wishlist:', e);
    }
  };

  const isWishlisted = useCallback((productId) => Boolean(items[productId]), [items]);

  const toggleWishlist = useCallback((product) => {
    setItems((prev) => {
      const next = { ...prev };
      if (next[product.id]) {
        delete next[product.id];
      } else {
        next[product.id] = product;
      }
      persist(next);
      return next;
    });
  }, []);

  const wishlistArray = Object.values(items);

  return (
    <WishlistContext.Provider value={{ items: wishlistArray, loading, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
}
