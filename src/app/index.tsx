import { useState } from "react";
import { Image, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "@/components/screen";
import { categories } from "@/marketplace";
import { colors } from "@/theme";

export default function DiscoverScreen() {
  const [query, setQuery] = useState("");
  const matching = categories.filter(({ label }) => label.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.region}>KENYA AND EAST AFRICA</Text>
        <Text accessibilityRole="header" style={styles.title}>What are you printing?</Text>
        <Text style={styles.intro}>Find the right printing service for packaging, books, signage and more.</Text>
        <TextInput accessibilityLabel="Search printing categories" placeholder="Try books or packaging" placeholderTextColor={colors.muted}
          value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" style={styles.search} />
      </View>
      <Text accessibilityRole="header" style={styles.heading}>Printing categories</Text>
      {matching.length ? <View style={styles.grid}>
        {matching.map((item) => (
          <View key={item.id} style={styles.card}>
            <Image source={item.image} style={styles.image} accessible={false} />
            <Text style={styles.cardLabel}>{item.label}</Text>
          </View>
        ))}
      </View> : <Text style={styles.intro}>No categories matched your search.</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.sky, borderRadius: 18, padding: 18, gap: 10 },
  region: { color: colors.brandDark, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  title: { color: colors.ink, fontSize: 34, lineHeight: 39, fontWeight: "800", letterSpacing: -1.1 },
  intro: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  search: { minHeight: 47, marginTop: 5, borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface, paddingHorizontal: 13, color: colors.ink, fontSize: 16 },
  heading: { color: colors.ink, fontSize: 21, fontWeight: "800" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: { flexBasis: "47%", flexGrow: 1, maxWidth: "49%", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, overflow: "hidden" },
  image: { width: "100%", aspectRatio: 1.7 },
  cardLabel: { color: colors.ink, fontSize: 15, fontWeight: "700", padding: 10 },
});
