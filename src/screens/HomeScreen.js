// import React, { useEffect, useState, useCallback } from 'react';
// import { FlatList, ActivityIndicator, StyleSheet, RefreshControl, Text } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { getCollections } from '../api/products';
// import CollectionBanner from '../components/CollectionBanner';
// import Header from '../components/Header';
// import Footer from '../components/Footer';
// import { NAV_CATEGORIES } from '../navCategories';
// import { colors } from '../theme';

// // How many collection banners to show on the Home screen.
// const HOME_COLLECTION_COUNT = 6;

// export default function HomeScreen({ navigation }) {
//   const [collections, setCollections] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState(null);

//   const loadCollections = useCallback(async () => {
//     try {
//       setError(null);
//       const items = await getCollections(HOME_COLLECTION_COUNT);
//       setCollections(items);
//     } catch (e) {
//       setError('Could not load collections. Check your Shopify config in src/api/config.js');
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadCollections();
//   }, [loadCollections]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     loadCollections();
//   };

//   if (loading) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <ActivityIndicator size="large" />
//       </SafeAreaView>
//     );
//   }

//   if (error) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <Text style={styles.errorText}>{error}</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container} edges={['top']}>
//       <FlatList
//         data={collections}
//         keyExtractor={(item) => item.id}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         ListHeaderComponent={
//           <Header
//             navigation={navigation}
//             categories={NAV_CATEGORIES}
//             storeName="OCTAVE METTLE"
//             onPressSettings={() => navigation.navigate('Settings')}
//           />
//         }
//         ListFooterComponent={
//           <Footer
//             storeName="Octave METTLE Ltd"
//             onPressTerms={() => navigation.navigate('Terms')}
//           />
//         }
//         renderItem={({ item }) => (
//           <CollectionBanner
//             collection={item}
//             onPress={() => navigation.navigate('Collection', { handle: item.handle, title: item.title })}
//           />
//         )}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: colors.white },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
//   listContent: { paddingBottom: 24 },
//   errorText: { textAlign: 'center', color: '#a32d2d' },
// });

import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getCollections } from "../api/products";
import CollectionBanner from "../components/CollectionBanner";
import Header from "../components/Header";
import Footer from "../components/Footer";
import MegaMenuDrawer from "../components/MegaMenuDrawer";
import { NAV_CATEGORIES } from "../navCategories";
import { colors } from "../theme";

const HOME_COLLECTION_COUNT = 6;

export default function HomeScreen({ navigation }) {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerCategory, setDrawerCategory] = useState(null);

  const loadCollections = useCallback(async () => {
    try {
      setError(null);
      const items = await getCollections(HOME_COLLECTION_COUNT);
      setCollections(items);
    } catch (e) {
      setError(
        "Could not load collections. Check your Shopify config in src/api/config.js",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCollections();
  };

  const handleCategoryPress = (cat) => {
    setDrawerCategory(cat);
    setDrawerVisible(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    // Use View (not SafeAreaView) as outer wrapper so the drawer
    // overlay can cover the full screen including safe area
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FlatList
          data={collections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={
            <Header
              navigation={navigation}
              categories={NAV_CATEGORIES}
              storeName="OCTAVE METTLE"
              onCategoryPress={handleCategoryPress}
              onPressSettings={() => navigation.navigate("Settings")}
            />
          }
          ListFooterComponent={
            <Footer
              storeName="Octave Mettle Ltd"
              onPressTerms={() => navigation.navigate("Terms")}
            />
          }
          renderItem={({ item }) => (
            <CollectionBanner
              collection={item}
              onPress={() =>
                navigation.navigate("Collection", {
                  handle: item.handle,
                  title: item.title,
                })
              }
            />
          )}
        />
      </SafeAreaView>

      {/* Drawer rendered OUTSIDE FlatList and SafeAreaView so it
          covers the full screen and receives touch events properly */}
      <MegaMenuDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        navigation={navigation}
        initialCategory={drawerCategory}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  safeArea: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  listContent: { paddingBottom: 100 },
  errorText: { textAlign: "center", color: "#a32d2d" },
});
