// import React, { useEffect, useState } from 'react';
// import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { Ionicons } from '@expo/vector-icons';
// import { getCollectionByHandle } from '../api/products';
// import ProductCard from '../components/ProductCard';
// import { colors, spacing, typography } from '../theme';

// // Usage: navigation.navigate('Collection', { handle: 'men', title: 'Men' })
// // Optional sub-category pills (Top Wear / Bottom Wear / Lounge Wear in the
// // screenshot) are illustrative — wire `subCategories` to real sub-collections
// // or product tags if your store has that structure.
// export default function CollectionScreen({ route, navigation }) {
//   const { handle, title } = route.params;
//   const [collection, setCollection] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [filters, setFilters] = useState([]);

//   useEffect(() => {
//     (async () => {
//       const data = await getCollectionByHandle(handle, 30);
//       setCollection(data);
//       setFilters(data.filters);
//       setLoading(false);
//     })();
//   }, [handle]);

//   if (loading) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <ActivityIndicator size="large" />
//       </SafeAreaView>
//     );
//   }

//   if (!collection) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <Text>Collection not found.</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container} edges={['top']}>
//       <FlatList
//         data={collection.products}
//         keyExtractor={(item) => item.id}
//         numColumns={2}
//         columnWrapperStyle={styles.row}
//         contentContainerStyle={styles.listContent}
//         ListHeaderComponent={
//           <>
//             <View style={styles.sortFilterRow}>
//               <TouchableOpacity style={styles.sortFilterButton}>
//                 <Ionicons name="swap-vertical-outline" size={16} color={colors.text} />
//                 <Text style={styles.sortFilterText}>SORT</Text>
//               </TouchableOpacity>
//               <View style={styles.divider} />
//               <TouchableOpacity style={styles.sortFilterButton}>
//                 <Ionicons name="options-outline" size={16} color={colors.text} />
//                 <Text style={styles.sortFilterText}>FILTER</Text>
//               </TouchableOpacity>
//             </View>

//             <Text style={styles.itemCount}>{collection.products.length} Items</Text>
//           </>
//         }
//         renderItem={({ item }) => (
//           <ProductCard
//             product={item}
//             onPress={() => navigation.navigate('Product', { handle: item.handle })}
//           />
//         )}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: colors.white },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
//   row: { justifyContent: 'space-between' },
//   sortFilterRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderBottomWidth: 1,
//     borderColor: colors.border,
//     paddingVertical: spacing.sm,
//     marginHorizontal: -spacing.md,
//     marginBottom: spacing.sm,
//   },
//   sortFilterButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg },
//   sortFilterText: { ...typography.navLink, marginLeft: 6, color: colors.text },
//   divider: { width: 1, height: 16, backgroundColor: colors.border },
//   itemCount: { ...typography.small, color: colors.textMuted, marginBottom: spacing.sm },
// });

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { getCollectionByHandle, getSubCategoryMetadata } from "../api/products";
import ProductCard from "../components/ProductCard";
import Header from "../components/Header";
import MegaMenuDrawer from "../components/MegaMenuDrawer";
import useMegaMenu from "../hooks/useMegaMenu";
import { NAV_CATEGORIES } from "../navCategories";
import { colors, spacing, typography } from "../theme";

const getSubCategories = (handle) => {
  if (!handle) return [];
  const handleLower = handle.toLowerCase();

  const clearanceCategory = NAV_CATEGORIES.find(
    (cat) => cat.title === "Clearance",
  );

  // 1. Check if this handle belongs to a Clearance subcategory group (Men/Women/Boys/Girls)
  if (clearanceCategory && clearanceCategory.subCategories) {
    for (const group of clearanceCategory.subCategories) {
      if (
        group.items &&
        group.items.some(
          (item) => item.handle.toLowerCase() === handleLower,
        )
      ) {
        // Found the group this clearance handle belongs to — return its items
        return group.items
          .filter((item) => item.handle.toLowerCase() !== handleLower)
          .map((item) => ({
            title: item.title,
            handle: item.handle,
          }));
      }
    }
  }

  // 2. For non-clearance: find parent category via exact handle match or "Clothing" subcategory
  let parentCategory = null;

  for (const cat of NAV_CATEGORIES) {
    if (cat.handle && cat.handle.toLowerCase() === handleLower) {
      parentCategory = cat;
      break;
    }
    if (cat.subCategories) {
      const clothingSub = cat.subCategories.find(
        (sub) => sub.title === "Clothing",
      );
      if (clothingSub && clothingSub.items) {
        const found = clothingSub.items.some(
          (item) => item.handle.toLowerCase() === handleLower,
        );
        if (found) {
          parentCategory = cat;
          break;
        }
      }
    }
  }

  // 3. Fallback: string matching on handle name
  if (!parentCategory) {
    if (handleLower.includes("women")) {
      parentCategory = NAV_CATEGORIES.find((cat) => cat.title === "Women");
    } else if (handleLower.includes("girl")) {
      parentCategory = NAV_CATEGORIES.find((cat) => cat.title === "Girls");
    } else if (handleLower.includes("boy")) {
      parentCategory = NAV_CATEGORIES.find((cat) => cat.title === "Boys");
    } else if (handleLower.includes("men") || handleLower.includes("man")) {
      parentCategory = NAV_CATEGORIES.find((cat) => cat.title === "Men");
    }
  }

  // If we found a parent category, extract all its 'Clothing' items
  if (parentCategory && parentCategory.subCategories) {
    const clothingSub = parentCategory.subCategories.find(
      (sub) => sub.title === "Clothing",
    );
    if (clothingSub && clothingSub.items) {
      return clothingSub.items
        .filter((item) => item.title !== "All Clothing")
        .map((item) => ({
          title: item.title,
          handle: item.handle,
        }));
    }
  }

  return [];
};

export default function CollectionScreen({ route, navigation }) {
  const { handle } = route.params;

  const [collection, setCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [pageInfo, setPageInfo] = useState({ hasNextPage: false, endCursor: null });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [subCategoryData, setSubCategoryData] = useState([]);

  const [filters, setFilters] = useState([]);
  const [activeFilter, setActiveFilter] = useState(null);
  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [sortKey, setSortKey] = useState("COLLECTION_DEFAULT");
  const [reverse, setReverse] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const { drawerVisible, drawerCategory, openDrawer, closeDrawer } =
    useMegaMenu();

  useEffect(() => {
    loadCollection();
  }, [handle]);

  const loadCollection = async () => {
    try {
      setLoading(true);
      const data = await getCollectionByHandle(handle, 20);
      setCollection(data);
      setProducts(data?.products || []);
      setPageInfo(data?.pageInfo || { hasNextPage: false, endCursor: null });
      setFilters(data?.filters || []);
      setActiveFilter(null);
      setMinPrice("");
      setMaxPrice("");

      // Load subcategories in parallel (non-blocking)
      loadSubCategories(handle);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!pageInfo.hasNextPage || loadingMore || loading) return;

    try {
      setLoadingMore(true);
      const filtersArray = activeFilter ? [activeFilter] : [];
      const data = await getCollectionByHandle(
        handle,
        20,
        pageInfo.endCursor,
        filtersArray,
        sortKey,
        reverse
      );
      if (data) {
        setProducts((prev) => [...prev, ...data.products]);
        setPageInfo(data.pageInfo || { hasNextPage: false, endCursor: null });
      }
    } catch (error) {
      console.log("Error loading more products:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  const loadSubCategories = async (currentHandle) => {
    const subCats = getSubCategories(currentHandle);
    if (subCats.length === 0) {
      setSubCategoryData([]);
      return;
    }

    // Set initial subcategories state immediately (so they display, with no image)
    setSubCategoryData(subCats.map((cat) => ({ ...cat, image: null })));

    try {
      // Fetch subcategory metadata (names and images) in parallel
      const metaMap = await getSubCategoryMetadata(
        subCats.map((cat) => cat.handle),
      );
      const updatedSubCats = subCats.map((cat) => {
        const metadata = metaMap[cat.handle];
        return {
          ...cat,
          title: metadata?.title || cat.title,
          image: metadata?.imageUrl || null,
        };
      });
      setSubCategoryData(updatedSubCats);
    } catch (error) {
      console.log("Error loading subcategory metadata:", error);
    }
  };

  const applyFilter = async (shopifyFilter) => {
    try {
      setLoading(true);
      const filtersArray = shopifyFilter ? [shopifyFilter] : [];
      const data = await getCollectionByHandle(
        handle,
        20,
        null,
        filtersArray,
        sortKey,
        reverse
      );

      setCollection(data);
      setProducts(data?.products || []);
      setPageInfo(data?.pageInfo || { hasNextPage: false, endCursor: null });
      setFilters(data?.filters || []);
      setActiveFilter(shopifyFilter);
      if (!shopifyFilter) {
        setMinPrice("");
        setMaxPrice("");
      }
      setShowFilter(false);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const applySort = async (newSortKey, newReverse = false) => {
    try {
      setLoading(true);
      setSortKey(newSortKey);
      setReverse(newReverse);

      const filtersArray = activeFilter ? [activeFilter] : [];
      const data = await getCollectionByHandle(
        handle,
        20,
        null,
        filtersArray,
        newSortKey,
        newReverse
      );

      setCollection(data);
      setProducts(data?.products || []);
      setPageInfo(data?.pageInfo || { hasNextPage: false, endCursor: null });
      setFilters(data?.filters || []);
      setShowSort(false);
    } catch (error) {
      console.log("Sort error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!collection) {
    return (
      <View style={styles.center}>
        <Text>Collection not found.</Text>
      </View>
    );
  }

  return (
    // ✅ Outer View so MegaMenuDrawer covers full screen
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
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ paddingVertical: spacing.md }}
              />
            ) : null
          }
          ListHeaderComponent={
            <>
              <View style={styles.sortFilterRow}>
                <TouchableOpacity
                  style={styles.sortFilterButton}
                  onPress={() => setShowSort(true)}
                >
                  <Ionicons
                    name="swap-vertical-outline"
                    size={16}
                    color={colors.text}
                  />

                  <Text style={styles.sortFilterText}>SORT</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TouchableOpacity
                  style={styles.sortFilterButton}
                  onPress={() => setShowFilter(true)}
                >
                  <Ionicons
                    name="options-outline"
                    size={16}
                    color={colors.text}
                  />

                  <Text style={styles.sortFilterText}>FILTER</Text>
                </TouchableOpacity>
              </View>

              {subCategoryData && subCategoryData.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.subCategoriesScroll}
                  contentContainerStyle={styles.subCategoriesScrollContent}
                >
                  {subCategoryData.map((subCat) => {
                    const isActive = handle === subCat.handle;
                    return (
                      <TouchableOpacity
                        key={subCat.handle}
                        style={styles.subCategoryItem}
                        onPress={() =>
                          navigation.navigate("Collection", {
                            handle: subCat.handle,
                            title: subCat.title,
                          })
                        }
                      >
                        <View
                          style={[
                            styles.imageContainer,
                            isActive && styles.imageContainerActive,
                          ]}
                        >
                          {subCat.image ? (
                            <Image
                              source={{ uri: subCat.image }}
                              style={styles.subCategoryImage}
                              resizeMode="cover"
                            />
                          ) : (
                            <View style={styles.imagePlaceholder}>
                              <Ionicons
                                name="shirt-outline"
                                size={24}
                                color={colors.textMuted}
                              />
                            </View>
                          )}
                        </View>
                        <Text
                          numberOfLines={2}
                          ellipsizeMode="tail"
                          style={[
                            styles.subCategoryText,
                            isActive && styles.subCategoryTextActive,
                          ]}
                        >
                          {subCat.title}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              <Text style={styles.itemCount}>
                {products.length} Items
              </Text>
            </>
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() =>
                navigation.navigate("Product", {
                  handle: item.handle,
                })
              }
            />
          )}
        />

        {/* SORT MODAL */}
        <Modal
          visible={showSort}
          transparent
          animationType="slide"
          onRequestClose={() => setShowSort(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Sort By</Text>

              <TouchableOpacity
                style={styles.option}
                onPress={() => applySort("COLLECTION_DEFAULT")}
              >
                <Text>Featured</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                onPress={() => applySort("BEST_SELLING")}
              >
                <Text>Best Selling</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                onPress={() => applySort("PRICE", false)}
              >
                <Text>Price: Low to High</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                onPress={() => applySort("PRICE", true)}
              >
                <Text>Price: High to Low</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                onPress={() => applySort("CREATED", true)}
              >
                <Text>Newest First</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.option}
                onPress={() => setShowSort(false)}
              >
                <Text style={styles.closeText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* FILTER MODAL */}
        <Modal
          visible={showFilter}
          transparent
          animationType="slide"
          onRequestClose={() => setShowFilter(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ScrollView>
                <Text style={styles.modalTitle}>Filters</Text>

                {filters.map((filter) => (
                  <View key={filter.id} style={styles.filterSection}>
                    <Text style={styles.filterHeading}>{filter.label}</Text>

                    {filter.type === "PRICE_RANGE" ? (
                      <View>
                        <TextInput
                          style={styles.priceInput}
                          placeholder="Min Price"
                          keyboardType="numeric"
                          value={minPrice}
                          onChangeText={setMinPrice}
                        />

                        <TextInput
                          style={styles.priceInput}
                          placeholder="Max Price"
                          keyboardType="numeric"
                          value={maxPrice}
                          onChangeText={setMaxPrice}
                        />

                        <TouchableOpacity
                          style={styles.applyButton}
                          onPress={() => {
                            applyFilter({
                              price: {
                                min: Number(minPrice) || 0,
                                max: Number(maxPrice) || undefined,
                              },
                            });
                          }}
                        >
                          <Text style={{ color: "#fff" }}>
                            Apply Price Filter
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      filter.values.map((value) => (
                        <TouchableOpacity
                          key={value.id}
                          style={styles.option}
                          onPress={() => {
                            const shopifyFilter = JSON.parse(value.input);
                            applyFilter(shopifyFilter);
                          }}
                        >
                          <Text>
                            {value.label} ({value.count})
                          </Text>
                        </TouchableOpacity>
                      ))
                    )}
                  </View>
                ))}

                {activeFilter && (
                  <TouchableOpacity
                    style={styles.clearFilterButton}
                    onPress={() => applyFilter(null)}
                  >
                    <Text style={styles.clearFilterText}>Clear Filters</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity onPress={() => setShowFilter(false)}>
                  <Text style={styles.closeText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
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
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: 100,
  },

  row: {
    justifyContent: "space-between",
  },

  sortFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    marginHorizontal: -spacing.md,
    marginBottom: spacing.sm,
  },

  sortFilterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },

  sortFilterText: {
    ...typography.navLink,
    marginLeft: 6,
    color: colors.text,
  },

  divider: {
    width: 1,
    height: 16,
    backgroundColor: colors.border,
  },

  itemCount: {
    ...typography.small,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    textAlign: "center",
  },

  shippingText: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
    fontWeight: "400",
  },

  subCategoriesScroll: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.md,
  },

  subCategoriesScrollContent: {
    paddingHorizontal: spacing.md,
    alignItems: "flex-start",
    paddingVertical: spacing.md,
  },

  subCategoryItem: {
    alignItems: "center",
    marginHorizontal: spacing.xs,
    width: 78,
  },

  imageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    backgroundColor: "#f6f6f6",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
  },

  imageContainerActive: {
    borderWidth: 2,
    borderColor: colors.text,
  },

  subCategoryImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },

  subCategoryText: {
    marginTop: 6,
    fontSize: 10,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
    height: 28,
  },

  subCategoryTextActive: {
    fontWeight: "bold",
    color: colors.text,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 20,
  },

  filterSection: {
    marginBottom: 20,
  },

  filterHeading: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  closeText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    marginBottom: 20,
  },
  priceInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },

  applyButton: {
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  clearFilterButton: {
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 8,
    marginBottom: 10,
  },
  clearFilterText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "600",
  },
});
