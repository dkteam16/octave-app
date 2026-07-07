import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

// Each accordion section. Replace `body` text with your real terms
// content, or fetch each section from a Shopify Page via the
// Storefront API's page(handle) query if you'd rather manage this
// content from Shopify Admin instead of code.
const SECTIONS = [
  { title: 'Application and Account Details', body: 'Add your application and account details terms here.' },
  { title: 'Mailing List', body: 'Add your mailing list terms here.' },
  { title: 'Delivery', body: 'Add your delivery terms here.' },
  { title: 'Offer Order Codes', body: 'Add your offer/order code terms here.' },
  { title: 'Returns', body: 'Add your returns policy here.' },
  { title: 'Customs Fees For Non EU Countries', body: 'Add your customs fee information here.' },
  { title: 'Any Problems', body: 'Add contact/support information here.' },
  { title: 'Prices', body: 'Add your pricing terms here.' },
  { title: 'Availability', body: 'Add your stock/availability terms here.' },
];

export default function TermsScreen({ navigation }) {
  const [expanded, setExpanded] = useState(null);

  const toggle = (title) => setExpanded((prev) => (prev === title ? null : title));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>TERMS</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="close" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Terms and Conditions</Text>
        <Text style={styles.intro}>
          The following document outlines the Terms and Conditions for the
          next website.
        </Text>
        <Text style={styles.updated}>
          Terms and Conditions Correct as of {new Date().toLocaleDateString('en-GB', {
            weekday: 'short', month: 'short', day: '2-digit', year: 'numeric',
          })}
        </Text>

        {SECTIONS.map((section) => {
          const isOpen = expanded === section.title;
          return (
            <View key={section.title} style={styles.sectionWrap}>
              <TouchableOpacity style={styles.sectionHeader} onPress={() => toggle(section.title)}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.text} />
              </TouchableOpacity>
              {isOpen && <Text style={styles.sectionBody}>{section.body}</Text>}
            </View>
          );
        })}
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
  headerLabel: { ...typography.navLink, color: colors.textMuted },
  content: { padding: spacing.md },
  heading: { ...typography.h1, fontSize: 18, textAlign: 'center', marginTop: spacing.sm },
  intro: { ...typography.small, color: colors.textMuted, textAlign: 'center', marginTop: spacing.md },
  updated: {
    ...typography.tiny, fontWeight: '600', color: colors.text, textAlign: 'center',
    marginTop: spacing.sm, marginBottom: spacing.lg,
  },
  sectionWrap: { borderTopWidth: 1, borderColor: colors.border },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.md,
  },
  sectionTitle: { ...typography.body, fontWeight: '500', color: colors.text },
  sectionBody: { ...typography.small, color: colors.textMuted, paddingBottom: spacing.md, lineHeight: 18 },
});
