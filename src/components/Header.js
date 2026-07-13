// import React from 'react';
// import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { colors, spacing, typography } from '../theme';

// // Top header: logo, horizontal nav links, optional delivery note.
// // `categories` is [{ title, handle }] — pass your real fixed nav
// // (MEN, WOMEN, BOYS, GIRLS, ACCESSORIES, CLEARANCE) or collections.
// export default function Header({
//   navigation,
//   categories = [],
//   storeName = 'OCTAVE METTLE',
//   showDelivery = true,
//   onPressSettings,
// }) {
//   return (
//     <View style={styles.wrapper}>
//       <View style={styles.topRow}>
//         <View style={{ width: 20 }} />
//         <Text style={styles.logo}>{storeName}</Text>
//         <TouchableOpacity onPress={onPressSettings} hitSlop={8}>
//           <Ionicons name="settings-outline" size={20} color={colors.text} />
//         </TouchableOpacity>
//       </View>

//       <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.navRow}>
//         {categories.map((cat) => (
//           <TouchableOpacity
//             key={cat.handle}
//             style={styles.navItem}
//             onPress={() => navigation.navigate('Collection', { handle: cat.handle, title: cat.title })}
//           >
//             <Text style={styles.navText}>{cat.title.toUpperCase()}</Text>
//           </TouchableOpacity>
//         ))}
//       </ScrollView>

//       {showDelivery && (
//         <View style={styles.deliveryRow}>
//           <Text style={styles.deliveryText}>Delivery within 4–6 working days</Text>
//         </View>
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   wrapper: { backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
//   topRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: spacing.md,
//     paddingTop: spacing.sm,
//   },
//   logo: { ...typography.logo, color: colors.text },
//   navRow: { paddingHorizontal: spacing.md, paddingVertical: 10 },
//   navItem: { marginRight: 18 },
//   navText: { ...typography.navLink, color: colors.text },
//   deliveryRow: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
//   deliveryText: { ...typography.tiny, color: colors.textMuted, textAlign: 'center' },
// });

//cat > /home/claude/shopify-app/src/components/Header.js << 'EOF'
import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "../theme";

export default function Header({
  navigation,
  categories = [],
  storeName = "OCTAVE METTLE",
  showDelivery = true,
  onPressSettings,
  onCategoryPress, // called with the category object when nav link tapped
}) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <View style={{ width: 20 }} />
        <Text style={styles.logo}>{storeName}</Text>
        <TouchableOpacity onPress={onPressSettings} hitSlop={8}>
          <Ionicons name="settings-outline" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.navRow}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.handle}
            style={styles.navItem}
            onPress={() => onCategoryPress && onCategoryPress(cat)}
          >
            <Text style={styles.navText}>{cat.title.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {showDelivery && (
        <View style={styles.deliveryRow}>
          <Text style={styles.deliveryText}>
            Delivery within 4–6 working days
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  logo: { ...typography.logo, color: colors.text },
  navRow: { paddingHorizontal: spacing.md, paddingVertical: 10 },
  navItem: { marginRight: 18 },
  navText: { ...typography.navLink, color: colors.text },
  deliveryRow: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  deliveryText: {
    ...typography.tiny,
    color: colors.textMuted,
    textAlign: "center",
  },
});
