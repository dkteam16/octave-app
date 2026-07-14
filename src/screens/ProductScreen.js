// import React, { useEffect, useState } from 'react';
// import {
//   View, Text, Image, ScrollView, TouchableOpacity,
//   ActivityIndicator, StyleSheet, Alert, useWindowDimensions, FlatList,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { Ionicons } from '@expo/vector-icons';
// import { getProductByHandle, getProducts } from '../api/products';
// import { useCart } from '../context/CartContext';
// import { useWishlist } from '../context/WishlistContext';
// import ProductCard from '../components/ProductCard';
// import Header from '../components/Header';
// import MegaMenuDrawer from '../components/MegaMenuDrawer';
// import useMegaMenu from '../hooks/useMegaMenu';
// import { NAV_CATEGORIES } from '../navCategories';
// import { colors, spacing, typography, radius } from '../theme';

// // Usage: navigation.navigate('Product', { handle: 'blue-t-shirt' })
// export default function ProductScreen({ route, navigation }) {
//   const { handle } = route.params;
//   const { width } = useWindowDimensions();
//   const { addToCart } = useCart();
//   const { isWishlisted, toggleWishlist } = useWishlist();

//   const [product, setProduct] = useState(null);
//   const [related, setRelated] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedOptions, setSelectedOptions] = useState({});
//   const [adding, setAdding] = useState(false);
//   const [activeImageIndex, setActiveImageIndex] = useState(0);
//   const [descExpanded, setDescExpanded] = useState(false);
//   const { drawerVisible, drawerCategory, openDrawer, closeDrawer } = useMegaMenu();

//   useEffect(() => {
//     (async () => {
//       const data = await getProductByHandle(handle);
//       setProduct(data);
//       if (data?.variants?.length) {
//         const defaults = {};
//         data.variants[0].selectedOptions.forEach((opt) => {
//           defaults[opt.name] = opt.value;
//         });
//         setSelectedOptions(defaults);
//       }
//       // "You may also like" — simple approach: show other products from
//       // the store. Swap for a real recommendation/related-products query
//       // if you want this tied to collection or tags.
//       try {
//         const others = await getProducts(10);
//         setRelated(others.filter((p) => p.handle !== handle));
//       } catch (e) {
//         // non-critical, fail silently
//       }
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

//   if (!product) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <Text>Product not found.</Text>
//       </SafeAreaView>
//     );
//   }

//   const selectedVariant = product.variants.find((variant) =>
//     variant.selectedOptions.every((opt) => selectedOptions[opt.name] === opt.value)
//   );
//   const wishlisted = isWishlisted(product.id);

//   const handleAddToCart = async () => {
//     if (!selectedVariant) return;
//     setAdding(true);
//     try {
//       await addToCart(selectedVariant.id, 1);
//       Alert.alert('Added to bag', `${product.title} was added to your bag.`);
//     } catch (e) {
//       Alert.alert('Error', 'Could not add this item to your bag. Please try again.');
//     } finally {
//       setAdding(false);
//     }
//   };

//   const onImageScroll = (e) => {
//     const index = Math.round(e.nativeEvent.contentOffset.x / width);
//     setActiveImageIndex(index);
//   };

//   return (
//             // ✅ Outer View so MegaMenuDrawer covers full screen
//         <View style={styles.container}>
//     <SafeAreaView style={styles.container} edges={['bottom']}>
//        {/* ✅ Header with mega menu wired up */}
//               <Header
//                 navigation={navigation}
//                 categories={NAV_CATEGORIES}
//                 storeName="OCTAVE METTLE"
//                 showDelivery={false}
//                 onCategoryPress={openDrawer}
//                 onPressSettings={() => navigation.navigate('Settings')}
//               />
//       <ScrollView>
//         {/* Image carousel with dot indicators */}
//         <View>
//           <ScrollView
//             horizontal
//             pagingEnabled
//             showsHorizontalScrollIndicator={false}
//             onMomentumScrollEnd={onImageScroll}
//           >
//             {product.images.map((img, idx) => (
//               <Image
//                 key={idx}
//                 source={{ uri: img.url }}
//                 style={{ width, height: width * 1.1 }}
//                 resizeMode="cover"
//               />
//             ))}
//           </ScrollView>
//           {product.images.length > 1 && (
//             <View style={styles.dotsRow}>
//               {product.images.map((_, idx) => (
//                 <View
//                   key={idx}
//                   style={[styles.dot, idx === activeImageIndex && styles.dotActive]}
//                 />
//               ))}
//             </View>
//           )}
//         </View>

//         <View style={styles.content}>
//           <Text style={styles.title}>{product.title}</Text>

//           <View style={styles.starsRow}>
//             {[1, 2, 3, 4, 5].map((i) => (
//               <Ionicons key={i} name="star" size={13} color={colors.star} style={{ marginRight: 2 }} />
//             ))}
//             <Text style={styles.ratingText}>4.6</Text>
//           </View>

//           {selectedVariant && (
//             <Text style={styles.price}>
//               ₹{parseFloat(selectedVariant.price.amount).toFixed(0)}
//             </Text>
//           )}

//           {product.options.map((option) => (
//             <View key={option.name} style={styles.optionGroup}>
//               <View style={styles.optionLabelRow}>
//                 <Text style={styles.optionLabel}>{option.name}</Text>
//                 {option.name.toLowerCase() === 'size' && (
//                   <TouchableOpacity>
//                     <Text style={styles.sizeGuideLink}>Size Guide</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>
//               <View style={styles.optionValues}>
//                 {option.values.map((value) => {
//                   const isSelected = selectedOptions[option.name] === value;
//                   return (
//                     <TouchableOpacity
//                       key={value}
//                       style={[styles.optionPill, isSelected && styles.optionPillSelected]}
//                       onPress={() =>
//                         setSelectedOptions((prev) => ({ ...prev, [option.name]: value }))
//                       }
//                     >
//                       <Text style={[styles.optionPillText, isSelected && styles.optionPillTextSelected]}>
//                         {value}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>
//           ))}

//           <View style={styles.addRow}>
//             <TouchableOpacity
//               style={styles.wishlistButton}
//               onPress={() => toggleWishlist(product)}
//               hitSlop={8}
//             >
//               <Ionicons
//                 name={wishlisted ? 'heart' : 'heart-outline'}
//                 size={22}
//                 color={wishlisted ? colors.danger : colors.text}
//               />
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[
//                 styles.addButton,
//                 (!selectedVariant?.availableForSale || adding) && styles.addButtonDisabled,
//               ]}
//               disabled={!selectedVariant?.availableForSale || adding}
//               onPress={handleAddToCart}
//             >
//               <Text style={styles.addButtonText}>
//                 {adding ? 'Adding...' : selectedVariant?.availableForSale ? 'ADD TO BAG' : 'Out of stock'}
//               </Text>
//             </TouchableOpacity>
//           </View>

//           {/* Description accordion */}
//           <TouchableOpacity
//             style={styles.accordionHeader}
//             onPress={() => setDescExpanded((v) => !v)}
//           >
//             <Text style={styles.accordionTitle}>Description</Text>
//             <Ionicons name={descExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.text} />
//           </TouchableOpacity>
//           {descExpanded && (
//             <Text style={styles.description}>{product.description}</Text>
//           )}

//           <View style={styles.divider} />
//         </View>

//         {related.length > 0 && (
//           <View style={styles.relatedSection}>
//             <Text style={styles.relatedHeading}>You May Also Like</Text>
//             <FlatList
//               data={related.slice(0, 6)}
//               keyExtractor={(item) => item.id}
//               horizontal
//               showsHorizontalScrollIndicator={false}
//               contentContainerStyle={{ paddingHorizontal: spacing.md }}
//               renderItem={({ item }) => (
//                 <View style={{ width: 140, marginRight: spacing.md }}>
//                   <ProductCard
//                     product={item}
//                     onPress={() => navigation.push('Product', { handle: item.handle })}
//                   />
//                 </View>
//               )}
//             />
//           </View>
//         )}
//       </ScrollView>
//     </SafeAreaView>
//        {/* ✅ Drawer OUTSIDE SafeAreaView so it covers full screen */}
//           <MegaMenuDrawer
//             visible={drawerVisible}
//             onClose={closeDrawer}
//             navigation={navigation}
//             initialCategory={drawerCategory}
//           />
//         </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: colors.white },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   dotsRow: {
//     position: 'absolute', bottom: 10, left: 0, right: 0,
//     flexDirection: 'row', justifyContent: 'center',
//   },
//   dot: {
//     width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.25)', marginHorizontal: 3,
//   },
//   dotActive: { backgroundColor: colors.text, width: 6, height: 6 },
//   content: { padding: spacing.md },
//   title: { ...typography.h1, fontSize: 16, color: colors.text },
//   starsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
//   ratingText: { ...typography.tiny, color: colors.textMuted, marginLeft: 4 },
//   price: { ...typography.h1, marginTop: spacing.sm, color: colors.text },
//   optionGroup: { marginTop: spacing.lg },
//   optionLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   optionLabel: { ...typography.h2, fontSize: 13 },
//   sizeGuideLink: { ...typography.small, textDecorationLine: 'underline', color: colors.textMuted },
//   optionValues: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
//   optionPill: {
//     width: 40, height: 40, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.borderDark,
//     justifyContent: 'center', alignItems: 'center',
//   },
//   optionPillSelected: { borderColor: colors.black, backgroundColor: colors.black },
//   optionPillText: { fontSize: 13, color: colors.text },
//   optionPillTextSelected: { color: colors.white },
//   addRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg, gap: spacing.md },
//   wishlistButton: {
//     width: 48, height: 48, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderDark,
//     justifyContent: 'center', alignItems: 'center',
//   },
//   addButton: {
//     flex: 1, backgroundColor: colors.black, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center',
//   },
//   addButtonDisabled: { backgroundColor: '#999' },
//   addButtonText: { color: colors.white, fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },
//   accordionHeader: {
//     flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
//     paddingVertical: spacing.md, borderTopWidth: 1, borderColor: colors.border, marginTop: spacing.lg,
//   },
//   accordionTitle: { ...typography.h2, fontSize: 14 },
//   description: { ...typography.body, lineHeight: 20, color: colors.textMuted, paddingBottom: spacing.md },
//   divider: { borderTopWidth: 1, borderColor: colors.border },
//   relatedSection: { marginTop: spacing.lg, paddingBottom: spacing.lg },
//   relatedHeading: { ...typography.h2, fontSize: 14, paddingHorizontal: spacing.md, marginBottom: spacing.md },
// });

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  useWindowDimensions,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { getProductByHandle, getProducts } from "../api/products";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import Header from "../components/Header";
import MegaMenuDrawer from "../components/MegaMenuDrawer";
import useMegaMenu from "../hooks/useMegaMenu";
import { NAV_CATEGORIES } from "../navCategories";
import namer from "color-namer";
import { colors, spacing, typography, radius } from "../theme";

const getColorHex = (colorValue) => {
  if (!colorValue) return "#ccc";

  let value = colorValue.trim();

  // Already #RRGGBB
  if (/^#([0-9a-f]{3}){1,2}$/i.test(value)) {
    return value;
  }

  // Hex without #
  if (/^([0-9a-f]{3}){1,2}$/i.test(value)) {
    return `#${value}`;
  }

  // Not a hex value
  return "#cccccc";
};

const hexToRgb = (hex) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(
    shorthandRegex,
    (m, r, g, b) => r + r + g + g + b + b,
  );
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
};

const getClosestColorName = (hexCode) => {
  const targetRgb = hexToRgb(hexCode);
  if (!targetRgb) return hexCode;

  let minDistance = Infinity;
  let closestName = "";

  for (const [name, hex] of Object.entries(COLOR_MAP)) {
    const rgb = hexToRgb(hex);
    if (!rgb) continue;

    const distance = Math.sqrt(
      Math.pow(targetRgb.r - rgb.r, 2) +
        Math.pow(targetRgb.g - rgb.g, 2) +
        Math.pow(targetRgb.b - rgb.b, 2),
    );

    if (distance < minDistance) {
      minDistance = distance;
      closestName = name;
    }
  }

  return closestName
    ? closestName.charAt(0).toUpperCase() + closestName.slice(1)
    : hexCode;
};

const getColorName = (colorValue) => {
  if (!colorValue) return "";

  let value = colorValue.trim();

  // Add # if missing
  if (/^([0-9a-f]{3}){1,2}$/i.test(value)) {
    value = `#${value}`;
  }

  // If it's a hex value, get the nearest color name
  if (/^#([0-9a-f]{3}){1,2}$/i.test(value)) {
    try {
      return namer(value).ntc[0].name;
    } catch {
      return value;
    }
  }

  // Already a color name
  return colorValue;
};

export default function ProductScreen({ route, navigation }) {
  const { handle } = route.params;
  const { width } = useWindowDimensions();
  const { addToCart, cart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { drawerVisible, drawerCategory, openDrawer, closeDrawer } =
    useMegaMenu();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [adding, setAdding] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [manuDetailsExpanded, setManuDetailsExpanded] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [handle]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const data = await getProductByHandle(handle);
      setProduct(data);
      if (data?.variants?.length) {
        const defaults = {};
        data.variants[0].selectedOptions.forEach((opt) => {
          defaults[opt.name] = opt.value;
        });
        setSelectedOptions(defaults);
      }
      try {
        const others = await getProducts(10);
        setRelated(others.filter((p) => p.handle !== handle));
      } catch (e) {}
    } catch (e) {
      console.log("Product load error:", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
          <Header
            navigation={navigation}
            categories={NAV_CATEGORIES}
            storeName="OCTAVE METTLE"
            showDelivery={false}
            onCategoryPress={openDrawer}
            onPressSettings={() => navigation.navigate("Settings")}
          />
          <View style={styles.center}>
            <ActivityIndicator size="large" />
          </View>
        </SafeAreaView>
        <MegaMenuDrawer
          visible={drawerVisible}
          onClose={closeDrawer}
          navigation={navigation}
          initialCategory={drawerCategory}
        />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
          <View style={styles.center}>
            <Text>Product not found.</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const selectedVariant = product.variants.find((variant) =>
    variant.selectedOptions.every(
      (opt) => selectedOptions[opt.name] === opt.value,
    ),
  );
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      Alert.alert(
        "Select options",
        "Please select all options before adding to bag.",
      );
      return;
    }
    if (!selectedVariant.availableForSale) {
      Alert.alert("Out of stock", "This item is currently out of stock.");
      return;
    }
    setAdding(true);
    try {
      const updatedCart = await addToCart(selectedVariant.id, 1);
      // Show options: keep shopping or go to checkout
      Alert.alert("Added to bag ✓", `${product.title} added to your bag.`, [
        { text: "Continue Shopping", style: "cancel" },
        {
          text: "View Bag",
          onPress: () => navigation.getParent()?.navigate("CartTab"),
        },
        {
          text: "Checkout Now",
          onPress: async () => {
            const checkoutUrl = updatedCart?.checkoutUrl || cart?.checkoutUrl;
            if (checkoutUrl) {
              await WebBrowser.openBrowserAsync(checkoutUrl);
            } else {
              navigation.getParent()?.navigate("CartTab");
            }
          },
        },
      ]);
    } catch (e) {
      console.log("Add to cart error:", e);
      Alert.alert(
        "Error",
        "Could not add this item to your bag. Please try again.",
      );
    } finally {
      setAdding(false);
    }
  };

  const onImageScroll = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveImageIndex(index);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <Header
          navigation={navigation}
          categories={NAV_CATEGORIES}
          storeName="OCTAVE METTLE"
          showDelivery={false}
          onCategoryPress={openDrawer}
          onPressSettings={() => navigation.navigate("Settings")}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Image carousel */}
          <View>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onImageScroll}
            >
              {product.images.map((img, idx) => (
                <Image
                  key={idx}
                  source={{ uri: img.url }}
                  style={{ width, height: width * 1.1 }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
            {product.images.length > 1 && (
              <View style={styles.dotsRow}>
                {product.images.map((_, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.dot,
                      idx === activeImageIndex && styles.dotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>{product.title}</Text>

            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Ionicons
                  key={i}
                  name="star"
                  size={13}
                  color={colors.star}
                  style={{ marginRight: 2 }}
                />
              ))}
              <Text style={styles.ratingText}>4.6</Text>
            </View>

            {selectedVariant && (
              <Text style={styles.price}>
                ₹{parseFloat(selectedVariant.price.amount).toFixed(0)}
              </Text>
            )}

            {/* Option pickers */}
            {product.options.map((option) => {
              const isColorOption =
                option.name.toLowerCase() === "color" ||
                option.name.toLowerCase() === "colour";
              return (
                <View key={option.name} style={styles.optionGroup}>
                  <View style={styles.optionLabelRow}>
                    {isColorOption ? (
                      <Text style={styles.optionLabel}>
                        {option.name}:{" "}
                        <Text style={styles.selectedOptionValue}>
                          {getColorName(selectedOptions[option.name])}
                        </Text>
                      </Text>
                    ) : (
                      <Text style={styles.optionLabel}>{option.name}</Text>
                    )}
                    {option.name.toLowerCase() === "size" && (
                      <TouchableOpacity>
                        <Text style={styles.sizeGuideLink}>Size Guide</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.optionValues}>
                    {option.values.map((value) => {
                      const isSelected = selectedOptions[option.name] === value;
                      // Check if this variant is in stock
                      const variantForValue = product.variants.find((v) =>
                        v.selectedOptions.every((o) =>
                          o.name === option.name
                            ? o.value === value
                            : selectedOptions[o.name] === o.value,
                        ),
                      );
                      const inStock =
                        variantForValue?.availableForSale !== false;

                      if (isColorOption) {
                        const colorHex = getColorHex(value);
                        return (
                          <TouchableOpacity
                            key={value}
                            style={[
                              styles.colorOptionContainer,
                              isSelected && styles.colorOptionContainerSelected,
                              !inStock && styles.colorOptionOutOfStock,
                            ]}
                            onPress={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [option.name]: value,
                              }))
                            }
                          >
                            <View
                              style={[
                                styles.colorSquare,
                                { backgroundColor: colorHex },
                                isSelected && styles.colorSquareSelected,
                              ]}
                            />
                          </TouchableOpacity>
                        );
                      }

                      return (
                        <TouchableOpacity
                          key={value}
                          style={[
                            styles.optionPill,
                            isSelected && styles.optionPillSelected,
                            !inStock && styles.optionPillOutOfStock,
                          ]}
                          onPress={() =>
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [option.name]: value,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.optionPillText,
                              isSelected && styles.optionPillTextSelected,
                              !inStock && styles.optionPillTextMuted,
                            ]}
                          >
                            {value}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}

            {/* Add to bag + wishlist row */}
            <View style={styles.addRow}>
              <TouchableOpacity
                style={styles.wishlistButton}
                onPress={() => toggleWishlist(product)}
                hitSlop={8}
              >
                <Ionicons
                  name={wishlisted ? "heart" : "heart-outline"}
                  size={22}
                  color={wishlisted ? colors.danger : colors.text}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.addButton,
                  (!selectedVariant?.availableForSale || adding) &&
                    styles.addButtonDisabled,
                ]}
                disabled={!selectedVariant?.availableForSale || adding}
                onPress={handleAddToCart}
              >
                <Text style={styles.addButtonText}>
                  {adding
                    ? "Adding..."
                    : !selectedVariant?.availableForSale
                      ? "Out of Stock"
                      : "ADD TO BAG"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Buy Now button — goes straight to checkout */}
            {selectedVariant?.availableForSale && (
              <TouchableOpacity
                style={styles.buyNowButton}
                onPress={async () => {
                  setAdding(true);
                  try {
                    const updatedCart = await addToCart(selectedVariant.id, 1);
                    const checkoutUrl =
                      updatedCart?.checkoutUrl || cart?.checkoutUrl;
                    if (checkoutUrl) {
                      await WebBrowser.openBrowserAsync(checkoutUrl);
                    }
                  } catch (e) {
                    Alert.alert(
                      "Error",
                      "Could not proceed to checkout. Please try again.",
                    );
                  } finally {
                    setAdding(false);
                  }
                }}
              >
                <Text style={styles.buyNowButtonText}>BUY NOW</Text>
              </TouchableOpacity>
            )}

            {/* Description accordion */}
            <TouchableOpacity
              style={styles.accordionHeader}
              onPress={() => setDescExpanded((v) => !v)}
            >
              <Text style={styles.accordionTitle}>Description</Text>
              <Ionicons
                name={descExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.text}
              />
            </TouchableOpacity>
            {descExpanded && (
              <Text style={styles.description}>{product.description}</Text>
            )}

            {/* Manufacturer Details accordion */}
            <TouchableOpacity
              style={styles.accordionHeader}
              onPress={() => setManuDetailsExpanded((v) => !v)}
            >
              <Text style={styles.accordionTitle}>Manufacturer Details</Text>
              <Ionicons
                name={manuDetailsExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.text}
              />
            </TouchableOpacity>
            {manuDetailsExpanded && (
              <Text style={styles.description}>
                Octave Apparels (Head Office) G.T. Road West, Near Jalandhar
                Bypass, Ludhiana, Punjab 141008
              </Text>
            )}

            <View style={styles.sectionDivider} />
          </View>

          {/* You May Also Like */}
          {related.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={styles.relatedHeading}>You May Also Like</Text>
              <FlatList
                data={related.slice(0, 6)}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: spacing.md }}
                renderItem={({ item }) => (
                  <View style={{ width: 140, marginRight: spacing.md }}>
                    <ProductCard
                      product={item}
                      onPress={() =>
                        navigation.push("Product", { handle: item.handle })
                      }
                    />
                  </View>
                )}
              />
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Drawer outside SafeAreaView */}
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
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  dotsRow: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.25)",
    marginHorizontal: 3,
  },
  dotActive: { backgroundColor: colors.text, width: 6, height: 6 },
  content: { padding: spacing.md },
  title: { ...typography.h1, fontSize: 16, color: colors.text },
  starsRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  ratingText: { ...typography.tiny, color: colors.textMuted, marginLeft: 4 },
  price: { ...typography.h1, marginTop: spacing.sm, color: colors.text },
  optionGroup: { marginTop: spacing.lg },
  optionLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionLabel: { ...typography.h2, fontSize: 13 },
  selectedOptionValue: { fontWeight: "bold", color: colors.text },
  colorOptionContainer: {
    width: 38,
    height: 38,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  colorOptionContainerSelected: {
    borderColor: colors.black,
  },
  colorSquare: {
    width: 30,
    height: 30,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.1)",
  },
  colorSquareSelected: {
    width: 24,
    height: 24,
  },
  colorOptionOutOfStock: {
    opacity: 0.4,
  },
  sizeGuideLink: {
    ...typography.small,
    textDecorationLine: "underline",
    color: colors.textMuted,
  },
  optionValues: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.sm,
  },
  optionPill: {
    minWidth: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderDark,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  optionPillSelected: {
    borderColor: colors.black,
    backgroundColor: colors.black,
  },
  optionPillOutOfStock: { borderColor: "#ddd", backgroundColor: "#f5f5f5" },
  optionPillText: { fontSize: 13, color: colors.text },
  optionPillTextSelected: { color: colors.white },
  optionPillTextMuted: { color: "#bbb" },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  wishlistButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDark,
    justifyContent: "center",
    alignItems: "center",
  },
  addButton: {
    flex: 1,
    backgroundColor: colors.black,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
  },
  addButtonDisabled: { backgroundColor: "#999" },
  addButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  buyNowButton: {
    backgroundColor: colors.white,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: "center",
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.black,
  },
  buyNowButtonText: {
    color: colors.black,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.lg,
  },
  accordionTitle: { ...typography.h2, fontSize: 14 },
  description: {
    ...typography.body,
    lineHeight: 20,
    color: colors.textMuted,
    paddingBottom: spacing.md,
  },
  sectionDivider: {
    borderTopWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.md,
  },
  relatedSection: { marginTop: spacing.lg, paddingBottom: spacing.lg },
  relatedHeading: {
    ...typography.h2,
    fontSize: 14,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
});
