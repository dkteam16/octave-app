import React from "react";
import {
  TouchableOpacity,
  Image,
  Text,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

// Full-width banner used on the Home screen to showcase one collection.
// Matches the look of large image + title overlay at the bottom-left.
export default function CollectionBanner({ collection, onPress }) {
  const { width } = useWindowDimensions();
  // 4:5 portrait-ish ratio, similar to the screenshot's banners
  const height = width * 1.1;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={{ width }}>
      <Image
        source={{ uri: collection.image?.url }}
        style={[styles.image, { width, height }]}
        resizeMode="cover"
      />
      <Text style={styles.title}>{collection.title.toUpperCase()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: "#eee",
  },
  title: {
    position: "absolute",
    left: 16,
    bottom: 16,
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 1,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
