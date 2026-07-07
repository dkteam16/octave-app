import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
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
  ShopTab: { active: 'home', inactive: 'home-outline' },
  SearchTab: { active: 'search', inactive: 'search-outline' },
  WishlistTab: { active: 'heart', inactive: 'heart-outline' },
  AccountTab: { active: 'person', inactive: 'person-outline' },
  CartTab: { active: 'bag', inactive: 'bag-outline' },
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
          tabBarInactiveTintColor: colors.textLight,
          tabBarStyle: { borderTopColor: colors.border },
          tabBarIcon: ({ focused, color, size }) => {
            const icons = TAB_ICONS[route.name];
            return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="ShopTab" component={HomeStack} />
        <Tab.Screen name="SearchTab" component={SearchStack} />
        <Tab.Screen name="WishlistTab" component={WishlistStack} />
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
