import React, { useEffect, useState, useCallback } from 'react';
import { FlatList, ActivityIndicator, StyleSheet, RefreshControl, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCollections } from '../api/products';
import CollectionBanner from '../components/CollectionBanner';
import Header from '../components/Header';
import Footer from '../components/Footer';

// How many collection banners to show on the Home screen.
const HOME_COLLECTION_COUNT = 6;

export default function HomeScreen({ navigation }) {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadCollections = useCallback(async () => {
    try {
      setError(null);
      const items = await getCollections(HOME_COLLECTION_COUNT);
      setCollections(items);
    } catch (e) {
      setError('Could not load collections. Check your Shopify config in src/api/config.js');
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

  // Top nav links reuse the same collections list for now.
  // Swap this for your own fixed menu (e.g. MEN, WOMEN, BOYS, GIRLS)
  // if your nav categories differ from your homepage banners.
  const navCategories = collections.map((c) => ({ title: c.title, handle: c.handle }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={collections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <Header navigation={navigation} categories={navCategories} storeName="OCTAVE METTLE" />
        }
        ListFooterComponent={
          <Footer
            storeName="Octave Mettle Ltd"
            onPressTerms={() => navigation.getParent()?.navigate('MoreTab', { screen: 'Terms' })}
          />
        }
        renderItem={({ item }) => (
          <CollectionBanner
            collection={item}
            onPress={() => navigation.navigate('Collection', { handle: item.handle, title: item.title })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  listContent: { paddingBottom: 24 },
  errorText: { textAlign: 'center', color: '#a32d2d' },
});
