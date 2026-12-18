import { Stack } from 'expo-router';

import { Brand } from '@/constants/brand';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: Brand.primary, headerTitleStyle: { color: Brand.ink }, contentStyle: { backgroundColor: Brand.background } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
      <Stack.Screen name="sign-up" options={{ title: 'Create your account' }} />
      <Stack.Screen name="forgot" options={{ title: 'Reset password' }} />
    </Stack>
  );
}
