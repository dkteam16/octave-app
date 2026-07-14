import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { searchProducts } from "../api/products";
import ProductCard from "../components/ProductCard";
import { NAV_CATEGORIES } from "../navCategories";
import { colors, spacing, typography, radius } from "../theme";

const SEARCH_DEBOUNCE_MS = 400;

// Map category titles to their actual Shopify collection handles
const CATEGORY_COLLECTION_MAP = {
  Women: "all-clothing-women",
  Men: "all-clothing-men",
  Boys: "all-clothing-boys",
  Girls: "all-clothing-girls",
  Accessories: "all-accessories",
  Clearance: "shop-all-men-clearance",
};

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  const runSearch = useCallback(async (text) => {
    if (!text.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const items = await searchProducts(text.trim(), 20);
      setResults(items);
    } catch (e) {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const onChangeText = (text) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(text), SEARCH_DEBOUNCE_MS);
  };

  const showingResults = query.trim().length > 0;

  return (
    // ✅ Outer View (not SafeAreaView) so drawer can cover full screen
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* ✅ Top row with settings icon wired to openDrawer on logo tap
            or keep as settings — nav links below trigger the drawer */}
        <View style={styles.topRow}>
          <Text style={styles.logo}>OCTAVE METTLE</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Settings")}>
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            value={query}
            onChangeText={onChangeText}
            autoCapitalize="none"
            returnKeyType="search"
            onSubmitEditing={() => runSearch(query)}
          />
          <Ionicons name="search" size={18} color={colors.textMuted} />
        </View>

        {/* ✅ Category list — tapping a category NOW opens the drawer */}
        {!showingResults && (
          <FlatList
            data={NAV_CATEGORIES}
            keyExtractor={(item) => item.handle}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.categoryRow}
                onPress={() => {
                  const collectionHandle =
                    CATEGORY_COLLECTION_MAP[item.title] || item.handle;
                  navigation.navigate("Collection", {
                    handle: collectionHandle,
                    title: item.title,
                  });
                }}
              >
                <View style={styles.categoryIconWrap}>
                  <Ionicons name={item.icon} size={18} color={colors.text} />
                </View>
                <Text style={styles.categoryText}>{item.title}</Text>
                <Ionicons
                  name="chevron-forward"
                  size={14}
                  color={colors.textLight}
                  style={{ marginLeft: "auto" }}
                />
              </TouchableOpacity>
            )}
          />
        )}

        {showingResults && searching && (
          <ActivityIndicator style={{ marginTop: spacing.xl }} size="large" />
        )}

        {showingResults && !searching && (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.resultsList}
            ListEmptyComponent={
              <Text style={styles.noResults}>
                No products found for "{query}"
              </Text>
            }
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  logo: { ...typography.logo, color: colors.text },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundMuted,
    marginHorizontal: spacing.md,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text },
  categoryList: { paddingTop: spacing.sm, paddingBottom: 100 },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  categoryIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.backgroundMuted,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  categoryText: { ...typography.body, color: colors.text, flex: 1 },
  resultsList: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: 100,
  },
  row: { justifyContent: "space-between" },
  noResults: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xl,
  },
});
