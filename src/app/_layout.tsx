import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Brand } from '@/constants/brand';
import { usePushNotifications } from '@/lib/push';
import { SessionProvider, useSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

/** Who sees what: signed out → welcome, sign in, sign up; signed in with something pending → terms; otherwise the app. */
function RootNavigator() {
  const { ready, me } = useSession();
  useEffect(() => { if (ready) SplashScreen.hideAsync(); }, [ready]);
  usePushNotifications(!!me && !me.pending.terms);
  if (!ready) return null;
  const signedIn = !!me;
  const pending = !!me && (!!me.pending.terms || me.pending.passwordChange);
  return (
    <Stack screenOptions={{ headerTintColor: Brand.primary, headerTitleStyle: { color: Brand.ink }, contentStyle: { backgroundColor: Brand.background } }}>
      <Stack.Protected guard={signedIn && !pending}>
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={pending}>
        <Stack.Screen name="pending" options={{ title: 'One more step', headerBackVisible: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </SessionProvider>
  );
}
