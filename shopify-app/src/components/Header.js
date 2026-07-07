import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Top header: logo, horizontal nav links, delivery note.
// `categories` is a list of { title, handle } used to build the nav row
// and link into CollectionScreen when tapped.
export default function Header({ navigation, categories = [], storeName = 'STORE NAME' }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <Text style={styles.logo}>{storeName}</Text>
        <Ionicons name="settings-outline" size={20} color="#222" />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.navRow}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.handle}
            style={styles.navItem}
            onPress={() => navigation.navigate('Collection', { handle: cat.handle, title: cat.title })}
          >
            <Text style={styles.navText}>{cat.title.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.deliveryRow}>
        <Text style={styles.deliveryText}>Delivery within 4–6 working days</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  logo: { fontSize: 16, fontWeight: '700', letterSpacing: 1 },
  navRow: { paddingHorizontal: 16, paddingVertical: 10 },
  navItem: { marginRight: 18 },
  navText: { fontSize: 12, fontWeight: '500', color: '#333' },
  deliveryRow: { paddingHorizontal: 16, paddingBottom: 8 },
  deliveryText: { fontSize: 11, color: '#888', textAlign: 'center' },
});
