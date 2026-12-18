import { useState } from "react";
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Chips } from "@/components/chips";
import { Screen } from "@/components/screen";
import { roles } from "@/marketplace";
import { colors } from "@/theme";

export default function AccountScreen() {
  const [selected, setSelected] = useState<typeof roles[number]["value"]>("individual");
  const role = roles.find(({ value }) => value === selected) ?? roles[0];
  return <Screen>
    <Text accessibilityRole="header" style={styles.title}>Account preview</Text>
    <Text style={styles.body}>Choose an account type to preview its main destination. Use the website to sign in.</Text>
    <Chips options={roles} selected={selected} onChange={setSelected} />
    <View style={styles.card}>
      <Text style={styles.label}>{role.label}</Text>
      <Text accessibilityRole="header" style={styles.destination}>{role.destination}</Text>
      <Text style={styles.body}>{role.summary}</Text>
    </View>
    <Link href="https://printopia.g2achola.workers.dev/" style={styles.link}>Open Printopia website</Link>
  </Screen>;
}

const styles = StyleSheet.create({
  title: { color: colors.ink, fontSize: 32, fontWeight: "800", letterSpacing: -0.9 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  card: { gap: 6, backgroundColor: colors.sky, padding: 17, borderRadius: 13 },
  label: { color: colors.brandDark, fontSize: 13, fontWeight: "700" },
  destination: { color: colors.ink, fontSize: 24, fontWeight: "800" },
  link: { color: colors.brandDark, fontSize: 15, fontWeight: "700", minHeight: 44, paddingVertical: 10 },
});
