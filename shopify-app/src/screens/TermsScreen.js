import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Same pattern as AboutScreen — replace with your real terms, or pull
// from a Shopify Page so legal content stays editable from Admin
// without needing an app update.
export default function TermsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Terms and conditions</Text>
        <Text style={styles.body}>
          Add your store's terms and conditions here. Many stores keep this
          content in Shopify Admin under Online Store {'>'} Pages, and fetch it
          with the Storefront API instead of hardcoding it in the app.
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
