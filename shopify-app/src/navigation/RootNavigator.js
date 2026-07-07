import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useCart } from '../context/CartContext';

import HomeScreen from '../screens/HomeScreen';
import CollectionScreen from '../screens/CollectionScreen';
import ProductScreen from '../screens/ProductScreen';
import CartScreen from '../screens/CartScreen';
import LoginScreen from '../screens/LoginScreen';
import AboutScreen from '../screens/AboutScreen';
import TermsScreen from '../screens/TermsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Home tab: Home -> Collection -> Product, all stacked so back works.
function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="Collection"
        component={CollectionScreen}
        options={({ route }) => ({ title: route.params?.title || '' })}
      />
      <Stack.Screen name="Product" component={ProductScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Cart' }} />
      <Stack.Screen name="Product" component={ProductScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

function AccountStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Account' }} />
    </Stack.Navigator>
  );
}

function MoreStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About' }} />
      <Stack.Screen name="Terms" component={TermsScreen} options={{ title: 'Terms' }} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const { cart } = useCart();
  const itemCount = cart?.totalQuantity || 0;

  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ headerShown: false }}>
        <Tab.Screen name="ShopTab" component={HomeStack} options={{ title: 'Shop' }} />
        <Tab.Screen
          name="CartTab"
          component={CartStack}
          options={{ title: itemCount > 0 ? `Cart (${itemCount})` : 'Cart' }}
        />
        <Tab.Screen name="AccountTab" component={AccountStack} options={{ title: 'Account' }} />
        <Tab.Screen name="MoreTab" component={MoreStack} options={{ title: 'More' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
