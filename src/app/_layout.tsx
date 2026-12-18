import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "@/theme";

export default function RootLayout() {
  return <>
    <StatusBar style="dark" />
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.brandDark,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      tabBarIcon: () => null,
      tabBarLabelStyle: { fontSize: 13, fontWeight: "700" },
      tabBarLabelPosition: "beside-icon",
    }}>
      <Tabs.Screen name="index" options={{ title: "Discover" }} />
      <Tabs.Screen name="jobs" options={{ title: "Jobs" }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />
    </Tabs>
  </>;
}
