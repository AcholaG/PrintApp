// Push notifications: register this phone with Printopia after sign-in, and open the right screen when a
// notification is tapped. Needs an EAS project id (app.json → extra.eas.projectId, set by `eas init`) and a
// development or store build: remote push doesn't work in Expo Go on Android.
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { api } from './api';
import { setPushUnregister } from './session';

if (Platform.OS !== 'web') Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

/** The website path a notification is about → the app screen for it. */
export function screenFor(path: string | undefined): Href | null {
  if (!path) return null;
  let m;
  if ((m = /^\/workspace\/orders\/([0-9a-f-]{36})/.exec(path))) return { pathname: '/order/[id]', params: { id: m[1] } };
  if ((m = /^\/(?:opportunities|workspace\/requests)\/([0-9a-f-]{36})/.exec(path))) return { pathname: '/opportunity/[id]', params: { id: m[1] } };
  if ((m = /^\/workspace\/print-on-demand\/([0-9a-f-]{36})/.exec(path))) return { pathname: '/pod/[id]', params: { id: m[1] } };
  if (path.startsWith('/workspace/orders')) return '/orders';
  if (path.startsWith('/messages')) return '/messages';
  if (path.startsWith('/jobs') || path.startsWith('/tenders') || path.startsWith('/workspace/quotes')) return '/work';
  return null;
}

let registered: string | null = null;

async function register() {
  if (Platform.OS === 'web' || !Device.isDevice) return;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return; // Not linked to an EAS project yet: no push.
  if (Platform.OS === 'android') {
    // AndroidImportance is re-exported with `export *`, which the import lint rule can't follow (tsc checks it).
    // eslint-disable-next-line import/namespace
    await Notifications.setNotificationChannelAsync('default', { name: 'Printopia', importance: Notifications.AndroidImportance.HIGH });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await api('/devices', { method: 'POST', body: { token, platform: Platform.OS === 'ios' ? 'ios' : 'android' } });
  registered = token;
}

setPushUnregister(async () => {
  if (!registered) return;
  const token = registered;
  registered = null;
  await api('/devices', { method: 'DELETE', body: { token } });
});

/** While signed in: register for push, and follow taps on notifications (including the one that opened the app). */
export function usePushNotifications(signedIn: boolean) {
  useEffect(() => {
    if (!signedIn || Platform.OS === 'web') return; // No push in browsers.
    register().catch(() => {});
    const open = (r: Notifications.NotificationResponse | null) => {
      const to = screenFor(r?.notification.request.content.data?.path as string | undefined);
      if (to) router.push(to);
    };
    open(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener((r) => { open(r); Notifications.clearLastNotificationResponse(); });
    return () => sub.remove();
  }, [signedIn]);
}
