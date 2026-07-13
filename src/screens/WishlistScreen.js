import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import Header from "../components/Header";
import MegaMenuDrawer from "../components/MegaMenuDrawer";
import useMegaMenu from "../hooks/useMegaMenu";
import { NAV_CATEGORIES } from "../navCategories";
import { colors, spacing, typography, radius } from "../theme";

export default function WishlistScreen({ navigation }) {
  const { items } = useWishlist();
  const { drawerVisible, drawerCategory, openDrawer, closeDrawer } =
    useMegaMenu();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.container} edges={["top"]}>
        {/* ✅ Header with mega menu wired up */}
        <Header
          navigation={navigation}
          categories={NAV_CATEGORIES}
          storeName="OCTAVE METTLE"
          showDelivery={false}
          onCategoryPress={openDrawer}
          onPressSettings={() => navigation.navigate("Settings")}
        />
        <View style={styles.headerRow}>
          <Text style={styles.heading}>Favourites</Text>
          <Text style={styles.count}>{items.length}/150</Text>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>You have no saved items</Text>
            <Text style={styles.emptyBody}>
              Start adding your favourites by tapping the heart icon next to
              items. Sign in or register, and we'll sync these across all your
              devices.
            </Text>

            <TouchableOpacity
              style={styles.signInButton}
              onPress={() => navigation.getParent()?.navigate("AccountTab")}
            >
              <Text style={styles.signInButtonText}>SIGN IN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => navigation.getParent()?.navigate("AccountTab")}
            >
              <Text style={styles.registerButtonText}>REGISTER</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() =>
                  navigation.navigate("Product", { handle: item.handle })
                }
              />
            )}
          />
        )}
      </SafeAreaView>
      {/* ✅ Drawer OUTSIDE SafeAreaView so it covers full screen */}
      <MegaMenuDrawer
        visible={drawerVisible}
        onClose={closeDrawer}
        navigation={navigation}
        initialCategory={drawerCategory}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  heading: { ...typography.h1, fontSize: 18 },
  count: { ...typography.small, color: colors.textMuted },
  emptyState: { padding: spacing.md, paddingTop: spacing.xl },
  emptyTitle: { ...typography.h2, fontSize: 15, marginBottom: spacing.sm },
  emptyBody: {
    ...typography.body,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  signInButton: {
    backgroundColor: colors.black,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  signInButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  registerButton: {
    backgroundColor: colors.white,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.black,
  },
  registerButtonText: {
    color: colors.black,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  row: { justifyContent: "space-between" },
});
