import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getCustomer, logoutCustomer } from '../api/customer';

// Use SecureStore on native, AsyncStorage on web
let SecureStore = null;
if (Platform.OS !== 'web') {
  SecureStore = require('expo-secure-store');
}

const TOKEN_KEY = 'shopify_customer_token';

const storage = {
  async get(key) {
    try {
      if (SecureStore) return await SecureStore.getItemAsync(key);
      return await AsyncStorage.getItem(key);
    } catch (e) { return null; }
  },
  async set(key, value) {
    try {
      if (SecureStore) return await SecureStore.setItemAsync(key, value);
      return await AsyncStorage.setItem(key, value);
    } catch (e) {}
  },
  async remove(key) {
    try {
      if (SecureStore) return await SecureStore.deleteItemAsync(key);
      return await AsyncStorage.removeItem(key);
    } catch (e) {}
  },
};

const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app start, restore saved token and fetch customer data
  useEffect(() => {
    (async () => {
      try {
        const savedToken = await storage.get(TOKEN_KEY);
        if (savedToken) {
          const data = await getCustomer(savedToken);
          if (data) {
            setToken(savedToken);
            setCustomer(data);
          } else {
            // Token expired or invalid — clear it
            await storage.remove(TOKEN_KEY);
          }
        }
      } catch (e) {
        console.error('Failed to restore customer session:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const saveSession = useCallback(async (accessToken) => {
    await storage.set(TOKEN_KEY, accessToken);
    setToken(accessToken);
    const data = await getCustomer(accessToken);
    setCustomer(data);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (token) await logoutCustomer(token);
    } catch (e) {}
    await storage.remove(TOKEN_KEY);
    setToken(null);
    setCustomer(null);
  }, [token]);

  const refreshCustomer = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getCustomer(token);
      setCustomer(data);
    } catch (e) {}
  }, [token]);

  return (
    <CustomerContext.Provider value={{
      customer,
      token,
      loading,
      isLoggedIn: Boolean(customer),
      saveSession,
      logout,
      refreshCustomer,
    }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) throw new Error('useCustomer must be used within a CustomerProvider');
  return ctx;
}