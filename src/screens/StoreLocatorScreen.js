import React, { useState } from 'react';
import { View, ActivityIndicator, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

// Update this URL to your real store locator page URL
const STORE_LOCATOR_URL = 'https://16c2uv8gevk7yf9t-63255314630.shopifypreview.com/pages/store-locator';

export default function StoreLocatorScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Store Locator</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Loading indicator shown while page loads */}
      {loading && !error && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Loading store locations...</Text>
        </View>
      )}

      {/* Error state */}
      {error && (
        <View style={styles.errorState}>
          <Ionicons name="location-outline" size={48} color={colors.textLight} />
          <Text style={styles.errorTitle}>Could not load store locator</Text>
          <Text style={styles.errorBody}>Please check your internet connection and try again.</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => { setError(false); setLoading(true); }}
          >
            <Text style={styles.retryButtonText}>RETRY</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* WebView — embeds your store locator page */}
      {!error && (
        <WebView
          source={{ uri: STORE_LOCATOR_URL }}
          style={styles.webview}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => { setError(true); setLoading(false); }}
          onHttpError={() => { setError(true); setLoading(false); }}
          // Inject CSS to hide the store's header/footer/nav
          // so only the map/list content shows inside the app
          injectedJavaScript={`
            (function() {
              // Hide common header/footer/nav selectors
              const selectors = [
                'header', 'footer', '.header', '.footer',
                '.site-header', '.site-footer',
                '#shopify-section-header', '#shopify-section-footer',
                '.announcement-bar', '.mobile-nav',
              ];
              selectors.forEach(sel => {
                document.querySelectorAll(sel).forEach(el => {
                  el.style.display = 'none';
                });
              });
            })();
            true;
          `}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={false}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: { ...typography.h2, fontSize: 15 },
  webview: { flex: 1 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    zIndex: 10,
  },
  loadingText: { ...typography.small, color: colors.textMuted, marginTop: spacing.md },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  errorTitle: { ...typography.h2, marginTop: spacing.md, marginBottom: spacing.sm },
  errorBody: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  retryButton: {
    backgroundColor: colors.black, paddingVertical: 12, paddingHorizontal: spacing.xl,
    borderRadius: 8, marginTop: spacing.lg,
  },
  retryButtonText: { color: colors.white, fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },
});