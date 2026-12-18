import { Stack } from 'expo-router';

import { Brand } from '@/constants/brand';

/** Signed-in area: the tabs, and detail screens pushed on top of them. */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: Brand.primary, headerTitleStyle: { color: Brand.ink }, contentStyle: { backgroundColor: Brand.background }, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="service/[id]" options={{ title: 'Service' }} />
      <Stack.Screen name="opportunity/[id]" options={{ title: 'Details' }} />
      <Stack.Screen name="order/[id]" options={{ title: 'Order' }} />
      <Stack.Screen name="pod/[id]" options={{ title: 'Print on Demand' }} />
      <Stack.Screen name="messages" options={{ title: 'Messages' }} />
    </Stack>
  );
}
