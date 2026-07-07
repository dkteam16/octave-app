import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

const SETTINGS_ITEMS = [
  { section: 'App Settings', rows: [
    { label: 'Country / Region', value: '🇮🇳', screen: null },
    { label: 'Settings', screen: null },
  ]},
  { section: 'Featured & Services', rows: [
    { label: 'Enable Push Notifications', screen: null },
  ]},
  { section: 'Help & Support', rows: [
    { label: 'Help', screen: null },
    { label: 'Terms & Conditions', screen: 'Terms' },
    { label: 'Cookies & Privacy Policy', screen: null },
    { label: 'Returns Information', screen: null },
    { label: 'Rate this App', screen: null, value: 'v1.0.0' },
    { label: 'Store Locator', screen: 'StoreLocator' },
  ]},
];

export default function SettingsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="close" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView>
        {SETTINGS_ITEMS.map((group) => (
          <View key={group.section}>
            <Text style={styles.sectionTitle}>{group.section}</Text>
            {group.rows.map((row) => (
              <TouchableOpacity
                key={row.label}
                style={styles.row}
                onPress={() => row.screen && navigation.navigate(row.screen)}
              >
                <Text style={styles.rowLabel}>{row.label}</Text>
                <View style={styles.rowRight}>
                  {row.value ? <Text style={styles.rowValue}>{row.value}</Text> : null}
                  <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderColor: colors.border,
  },
  headerTitle: { ...typography.h1, fontSize: 16 },
  sectionTitle: {
    ...typography.small, color: colors.textMuted, textTransform: 'uppercase',
    paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderColor: colors.border,
  },
  rowLabel: { ...typography.body, color: colors.text },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { ...typography.small, color: colors.textMuted },
});
