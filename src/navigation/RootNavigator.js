import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, Platform } from 'react-native';
import { useCart } from '../context/CartContext';
import { colors } from '../theme';

import HomeScreen from '../screens/HomeScreen';
import CollectionScreen from '../screens/CollectionScreen';
import ProductScreen from '../screens/ProductScreen';
import CartScreen from '../screens/CartScreen';
import LoginScreen from '../screens/LoginScreen';
import AboutScreen from '../screens/AboutScreen';
import TermsScreen from '../screens/TermsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SearchScreen from '../screens/SearchScreen';
import WishlistScreen from '../screens/WishlistScreen';
import StoreLocatorScreen from '../screens/StoreLocatorScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Shared screens reused across multiple tab stacks: Collection, Product,
// Settings, Terms, About. Each tab gets its own stack so back/forward
// works independently per tab, while these screens stay consistent.
function sharedScreens(StackNav) {
  return (
    <>
      <StackNav.Screen
        name="Collection"
        component={CollectionScreen}
        options={({ route }) => ({ title: route.params?.title || '', headerBackTitle: '' })}
      />
      <StackNav.Screen name="Product" component={ProductScreen} options={{ title: '', headerBackTitle: '' }} />
      <StackNav.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
      <StackNav.Screen name="Terms" component={TermsScreen} options={{ headerShown: false }} />
      <StackNav.Screen name="About" component={AboutScreen} options={{ title: 'About' }} />
    </>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
           <Stack.Screen name="StoreLocator" component={StoreLocatorScreen} options={{ headerShown: false }} />
      {sharedScreens(Stack)}
    </Stack.Navigator>
  );
}

function SearchStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SearchHome" component={SearchScreen} options={{ headerShown: false }} />
      {sharedScreens(Stack)}
    </Stack.Navigator>
  );
}

function WishlistStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="WishlistHome" component={WishlistScreen} options={{ headerShown: false }} />
      {sharedScreens(Stack)}
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Cart" component={CartScreen} options={{ headerShown: false }} />
      {sharedScreens(Stack)}
    </Stack.Navigator>
  );
}

function AccountStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      {sharedScreens(Stack)}
    </Stack.Navigator>
  );
}

const TAB_ICONS = {
  ShopTab: { active: 'home-outline', inactive: 'home-outline' },
  WishlistTab: { active: 'heart-outline', inactive: 'heart-outline' },
  SearchTab: { active: 'search-outline', inactive: 'search-outline' },
  AccountTab: { active: 'person-outline', inactive: 'person-outline' },
  CartTab: { active: 'bag-outline', inactive: 'bag-outline' },
};

export default function RootNavigator() {
  const { cart } = useCart();
  const itemCount = cart?.totalQuantity || 0;

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: false,
          tabBarActiveTintColor: colors.black,
          tabBarInactiveTintColor: colors.text,
          tabBarStyle: styles.tabBar,
          safeAreaInsets: { bottom: 0, top: 0, left: 0, right: 0 },
          tabBarIcon: ({ focused, color, size }) => {
            const icons = TAB_ICONS[route.name];
            return (
              <View style={[
                styles.iconContainer,
                focused && styles.iconContainerActive
              ]}>
                <Ionicons name={focused ? icons.active : icons.inactive} size={24} color={color} />
              </View>
            );
          },
        })}
      >
        <Tab.Screen name="ShopTab" component={HomeStack} />
        <Tab.Screen name="WishlistTab" component={WishlistStack} />
        <Tab.Screen name="SearchTab" component={SearchStack} />
        <Tab.Screen name="AccountTab" component={AccountStack} />
        <Tab.Screen
          name="CartTab"
          component={CartStack}
          options={{
            tabBarBadge: itemCount > 0 ? itemCount : undefined,
            tabBarBadgeStyle: { backgroundColor: colors.black, fontSize: 10 },
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 20,
    left: 20,
    right: 20,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ffffff',
    borderTopWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    paddingBottom: 0,
  },
  iconContainer: {
    width: 64,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerActive: {
    backgroundColor: '#f0f0f0',
  },
});
