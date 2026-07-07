import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CartProvider } from './src/context/CartContext';
import { WishlistProvider } from './src/context/WishlistContext';
import { CustomerProvider } from './src/context/CustomerContext'; 
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <CustomerProvider>
      <CartProvider>
        <WishlistProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </WishlistProvider>
      </CartProvider>
      </CustomerProvider>
    </SafeAreaProvider>
  );
}
