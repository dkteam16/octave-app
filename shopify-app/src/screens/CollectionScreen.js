import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCollectionByHandle } from '../api/products';
import ProductCard from '../components/ProductCard';

// Usage: navigation.navigate('Collection', { handle: 'summer-sale' })
export default function CollectionScreen({ route, navigation }) {
  const { handle } = route.params;
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await getCollectionByHandle(handle, 30);
      setCollection(data);
      setLoading(false);
    })();
  }, [handle]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (!collection) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Collection not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={collection.products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>{collection.title}</Text>
            {collection.description ? (
              <Text style={styles.description}>{collection.description}</Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('Product', { handle: item.handle })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { justifyContent: 'space-between' },
  header: { marginVertical: 16 },
  heading: { fontSize: 24, fontWeight: '600' },
  description: { marginTop: 4, color: '#666' },
});
