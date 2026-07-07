import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Image, StyleSheet,
  Animated, Dimensions, TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NAV_CATEGORIES } from '../navCategories';
import { colors, spacing, typography } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = SCREEN_WIDTH * 0.88;

export default function MegaMenuDrawer({ visible, onClose, navigation, initialCategory }) {
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const [activeCategory, setActiveCategory] = useState(initialCategory || NAV_CATEGORIES[0]);
  const [expandedGroup, setExpandedGroup] = useState(null);

  // Open to the tapped category
  useEffect(() => {
    if (visible && initialCategory) {
      setActiveCategory(initialCategory);
      setExpandedGroup(null);
    }
  }, [visible, initialCategory]);

  // Slide in/out
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : -DRAWER_WIDTH,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const goToCollection = (handle, title) => {
    onClose();
    setTimeout(() => {
      navigation.navigate('Collection', { handle, title });
    }, 180); // slight delay so drawer closes smoothly first
  };

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Dim backdrop */}
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View
          style={[
            styles.overlay,
            {
              opacity: slideAnim.interpolate({
                inputRange: [-DRAWER_WIDTH, 0],
                outputRange: [0, 0.5],
              }),
            },
          ]}
        />
      </TouchableWithoutFeedback>

      {/* Drawer */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}>

        {/* Header */}
        <View style={styles.drawerHeader}>
          <Text style={styles.drawerLogo}>OCTAVE METTLE</Text>
          <TouchableOpacity onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Top category tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabStrip}
          contentContainerStyle={styles.tabContent}
        >
          {NAV_CATEGORIES.map((cat) => {
            const isActive = cat.handle === activeCategory.handle;
            return (
              <TouchableOpacity
                key={cat.handle}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => { setActiveCategory(cat); setExpandedGroup(null); }}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {cat.title.toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Body */}
        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

          {/* "New In" direct link at top */}
          <TouchableOpacity
            style={styles.newInRow}
            onPress={() => goToCollection(activeCategory.handle, `New In ${activeCategory.title}`)}
          >
            <Text style={styles.newInText}>New In</Text>
          </TouchableOpacity>

          {/* Accordion groups */}
          {activeCategory.subCategories.map((group) => {
            const isOpen = expandedGroup === group.title;
            return (
              <View key={group.title}>
                {/* Group header row */}
                <TouchableOpacity
                  style={styles.groupHeader}
                  onPress={() => setExpandedGroup(isOpen ? null : group.title)}
                >
                  <Text style={styles.groupTitle}>{group.title}</Text>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>

                {/* Expanded items */}
                {isOpen && group.items.map((item) => (
                  <TouchableOpacity
                    key={item.handle + item.title}
                    style={styles.itemRow}
                    onPress={() => goToCollection(item.handle, item.title)}
                  >
                    <Text style={styles.itemText}>{item.title}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            );
          })}

          {/* View All link */}
          <TouchableOpacity
            style={styles.viewAllRow}
            onPress={() => goToCollection(activeCategory.handle, activeCategory.title)}
          >
            <Text style={styles.viewAllText}>View All {activeCategory.title}</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.text} />
          </TouchableOpacity>

          {/* Thumbnail image row — uses real CDN images from your site */}
          {activeCategory.thumbnails?.length > 0 && (
            <View style={styles.thumbSection}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {activeCategory.thumbnails.map((thumb) => (
                  <TouchableOpacity
                    key={thumb.handle + thumb.title}
                    style={styles.thumbCard}
                    onPress={() => goToCollection(thumb.handle, thumb.title)}
                  >
                    <Image
                      source={{ uri: thumb.image }}
                      style={styles.thumbImage}
                      resizeMode="cover"
                    />
                    <Text style={styles.thumbTitle} numberOfLines={2}>{thumb.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  drawer: {
    position: 'absolute',
    top: 0, left: 0, bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: colors.white,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 3, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 52,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  drawerLogo: { ...typography.logo },
  tabStrip: { borderBottomWidth: 1, borderColor: colors.border, flexGrow: 0 },
  tabContent: { paddingHorizontal: spacing.xs },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.black },
  tabText: { ...typography.navLink, color: colors.textMuted, fontSize: 11 },
  tabTextActive: { color: colors.black, fontWeight: '700' },
  body: { flex: 1 },
  newInRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  newInText: { ...typography.body, fontWeight: '600', color: colors.text },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  groupTitle: { ...typography.body, fontWeight: '500', color: colors.text },
  itemRow: {
    paddingHorizontal: spacing.lg + spacing.md,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundMuted,
  },
  itemText: { ...typography.small, color: colors.text },
  viewAllRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  viewAllText: { ...typography.body, fontWeight: '600' },
  thumbSection: { paddingVertical: spacing.md, paddingLeft: spacing.md },
  thumbCard: { width: 110, marginRight: spacing.md },
  thumbImage: {
    width: 110, height: 110,
    borderRadius: 4,
    backgroundColor: colors.backgroundMuted,
  },
  thumbTitle: {
    ...typography.tiny,
    marginTop: 6,
    color: colors.text,
    lineHeight: 14,
    fontWeight: '500',
  },
});