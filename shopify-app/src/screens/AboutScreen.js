import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Simple static page. Replace this text with your own, or fetch it
// from a Shopify "Page" (Online Store > Pages) using the
// page(handle: "about") query on the Storefront API if you'd rather
// manage this content from Shopify Admin instead of code.
export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>About us</Text>
        <Text style={styles.body}>
          Write your store's about content here, or wire this screen up
          to a Shopify Page using the Storefront API's page(handle) query.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24 },
  heading: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  body: { fontSize: 15, lineHeight: 22, color: '#444' },
});
