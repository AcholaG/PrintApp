import type { ReactNode } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/theme";

export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.brand}>
            <Image source={require("../../assets/mark.png")} style={styles.mark} accessible={false} />
            <Text style={styles.wordmark}>Printopia</Text>
          </View>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  content: { width: "100%", maxWidth: 760, alignSelf: "center", gap: 18 },
  brand: { alignItems: "center", flexDirection: "row", gap: 9, paddingVertical: 9 },
  mark: { width: 34, height: 34 },
  wordmark: { color: colors.ink, fontSize: 24, fontWeight: "800", letterSpacing: -0.8 },
});
