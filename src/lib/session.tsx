// Sign-in state for the whole app. The token lives in the phone's secure storage (Keychain / Keystore).
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { api, ApiError, setToken, setUnauthorizedHandler } from './api';
import type { Me, Meta } from './types';

const KEY = 'printopia.token';
const store = {
  get: () => (Platform.OS === 'web' ? Promise.resolve(globalThis.localStorage?.getItem(KEY) ?? null) : SecureStore.getItemAsync(KEY)),
  set: (v: string) => (Platform.OS === 'web' ? Promise.resolve(globalThis.localStorage?.setItem(KEY, v)) : SecureStore.setItemAsync(KEY, v)),
  clear: () => (Platform.OS === 'web' ? Promise.resolve(globalThis.localStorage?.removeItem(KEY)) : SecureStore.deleteItemAsync(KEY)),
};

export type SignUpInput = { kind: string; name: string; orgName: string; location: string; email: string; password: string };

type SessionValue = {
  ready: boolean;
  me: Me | null;
  meta: Meta | null;
  signIn(email: string, password: string): Promise<void>;
  signUp(input: SignUpInput): Promise<void>;
  signOut(): Promise<void>;
  refresh(): Promise<void>;
  acceptTerms(): Promise<void>;
};

const Ctx = createContext<SessionValue | null>(null);
const device = () => `${Platform.OS === 'ios' ? 'iPhone' : Platform.OS === 'android' ? 'Android' : 'Web'} app`;

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);

  const forget = useCallback(async () => { setToken(null); setMe(null); await store.clear(); }, []);

  const refresh = useCallback(async () => {
    try { setMe(await api<Me>('/me')); } catch (e) { if (e instanceof ApiError && e.status === 401) await forget(); else throw e; }
  }, [forget]);

  useEffect(() => {
    setUnauthorizedHandler(() => { void forget(); });
    (async () => {
      api<Meta>('/meta').then(setMeta).catch(() => {});
      const saved = await store.get().catch(() => null);
      if (saved) { setToken(saved); await refresh().catch(() => {}); }
      setReady(true);
    })();
    return () => setUnauthorizedHandler(null);
  }, [forget, refresh]);

  const begin = useCallback(async (token: string) => { setToken(token); await store.set(token); await refresh(); }, [refresh]);

  const value = useMemo<SessionValue>(() => ({
    ready, me, meta, refresh,
    async signIn(email, password) {
      const r = await api<{ token: string }>('/auth/sign-in', { method: 'POST', body: { email, password, device: device() } });
      await begin(r.token);
    },
    async signUp(input) {
      const terms = meta?.termsVersion ?? (await api<Meta>('/meta')).termsVersion;
      const r = await api<{ token: string }>('/auth/sign-up', { method: 'POST', body: { ...input, acceptTerms: terms, device: device() } });
      await begin(r.token);
    },
    async signOut() {
      await unregisterPush().catch(() => {});
      await api('/auth/sign-out', { method: 'POST' }).catch(() => {});
      await forget();
    },
    async acceptTerms() {
      if (!me?.pending.terms) return;
      await api('/me/accept-terms', { method: 'POST', body: { version: me.pending.terms.version } });
      await refresh();
    },
  }), [ready, me, meta, refresh, begin, forget]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be inside SessionProvider');
  return v;
}

// Set by lib/push.ts so signing out stops notifications on this phone first.
let unregisterPush: () => Promise<void> = async () => {};
export const setPushUnregister = (fn: () => Promise<void>) => { unregisterPush = fn; };
