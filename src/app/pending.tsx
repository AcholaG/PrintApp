import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';

import { Body, Button, ErrorText, Heading, Screen } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { serverUrl } from '@/lib/config';
import { useSession } from '@/lib/session';

/** Signed in, but the account must accept the current terms (or set a new password on the website) first. */
export default function Pending() {
  const { me, acceptTerms, signOut } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (me?.pending.passwordChange) {
    return (
      <Screen>
        <Heading>Choose a new password</Heading>
        <Body>Your account was created with a temporary password. Set a new one on the website, then sign in here again.</Body>
        <Button title="Open the website" onPress={() => WebBrowser.openBrowserAsync(serverUrl('/set-password')!)} />
        <Button title="Sign out" kind="secondary" onPress={signOut} />
      </Screen>
    );
  }
  const accept = async () => {
    setBusy(true); setError(null);
    try { await acceptTerms(); } catch (e) { setError(e instanceof ApiError ? e.message : 'Try again.'); } finally { setBusy(false); }
  };
  return (
    <Screen>
      <Heading>Updated terms</Heading>
      <Body>Please read and accept the current Terms of use and Privacy policy to continue.</Body>
      <Button title="Read the Terms of use" kind="secondary" icon="file-document-outline" onPress={() => WebBrowser.openBrowserAsync(serverUrl('/terms')!)} />
      <Button title="Read the Privacy policy" kind="secondary" icon="shield-account-outline" onPress={() => WebBrowser.openBrowserAsync(serverUrl('/privacy')!)} />
      <ErrorText>{error}</ErrorText>
      <Button title="I agree, continue" onPress={accept} busy={busy} />
      <Button title="Sign out" kind="danger" onPress={signOut} />
    </Screen>
  );
}
