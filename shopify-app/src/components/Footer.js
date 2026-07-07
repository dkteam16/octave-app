import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Footer shown at the bottom of the Home screen: a short legal note,
// social icon row, and copyright line. Update `socialLinks` with your
// real profile URLs, and storeName/year as needed.
const socialLinks = {
  facebook: 'https://facebook.com/yourstore',
  instagram: 'https://instagram.com/yourstore',
  pinterest: 'https://pinterest.com/yourstore',
};

export default function Footer({ storeName = 'Your Store', onPressTerms }) {
  const year = new Date().getFullYear();

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity onPress={onPressTerms}>
        <Text style={styles.legalText}>
          *Subject to terms and conditions. More information here.
        </Text>
      </TouchableOpacity>

      <Text style={styles.socialLabel}>Our Social Networks</Text>

      <View style={styles.iconRow}>
        <TouchableOpacity onPress={() => Linking.openURL(socialLinks.facebook)} style={styles.iconButton}>
          <Ionicons name="logo-facebook" size={22} color="#222" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => Linking.openURL(socialLinks.instagram)} style={styles.iconButton}>
          <Ionicons name="logo-instagram" size={22} color="#222" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => Linking.openURL(socialLinks.pinterest)} style={styles.iconButton}>
          <Ionicons name="logo-pinterest" size={22} color="#222" />
        </TouchableOpacity>
      </View>

      <Text style={styles.copyright}>
        © {year} {storeName}. All Rights Reserved.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingVertical: 24, paddingHorizontal: 16, alignItems: 'center' },
  legalText: { fontSize: 11, color: '#888', textAlign: 'center', marginBottom: 16 },
  socialLabel: { fontSize: 12, fontWeight: '600', color: '#333', marginBottom: 10 },
  iconRow: { flexDirection: 'row', gap: 20, marginBottom: 16 },
  iconButton: { padding: 4 },
  copyright: { fontSize: 11, color: '#999' },
});
