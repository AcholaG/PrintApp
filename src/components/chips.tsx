import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme";

export function Chips<T extends string>({ options, selected, onChange }: {
  options: readonly { value: T; label: string }[];
  selected: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.group}>
      {options.map(({ value, label }) => (
        <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: value === selected }}
          style={[styles.chip, value === selected && styles.selected]} onPress={() => onChange(value)}>
          <Text style={[styles.text, value === selected && styles.selectedText]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 44, justifyContent: "center", paddingHorizontal: 13, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  selected: { backgroundColor: colors.brandDark, borderColor: colors.brandDark },
  text: { color: colors.ink, fontSize: 14, fontWeight: "600" },
  selectedText: { color: colors.surface },
});
