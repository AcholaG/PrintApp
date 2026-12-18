import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Chips } from "@/components/chips";
import { Screen } from "@/components/screen";
import { jobs } from "@/marketplace";
import { colors } from "@/theme";

const filters = [{ value: "print", label: "Print Jobs" }, { value: "corporate", label: "Corporate Jobs" }] as const;

export default function JobsScreen() {
  const [filter, setFilter] = useState<"print" | "corporate">("print");
  return <Screen>
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>Jobs</Text>
      <Text style={styles.muted}>Sample opportunities for the app preview.</Text>
    </View>
    <Chips options={filters} selected={filter} onChange={setFilter} />
    {jobs.filter(({ type }) => type === filter).map((job) => (
      <View key={job.id} style={styles.card}>
        <Text style={styles.place}>{job.location}</Text>
        <Text accessibilityRole="header" style={styles.jobTitle}>{job.title}</Text>
        <Text style={styles.muted}>{job.specification}</Text>
      </View>
    ))}
  </Screen>;
}

const styles = StyleSheet.create({
  heading: { gap: 4 },
  title: { color: colors.ink, fontSize: 32, fontWeight: "800", letterSpacing: -0.9 },
  card: { backgroundColor: colors.surface, padding: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 12, gap: 5 },
  place: { color: colors.brandDark, fontSize: 13, fontWeight: "700" },
  jobTitle: { color: colors.ink, fontSize: 18, fontWeight: "800" },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 21 },
});
