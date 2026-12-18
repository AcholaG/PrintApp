import { useState } from 'react';

import { Body, Button, ErrorText, Field, Screen } from '@/components/ui';
import { api, ApiError } from '@/lib/api';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setBusy(true); setError(null);
    try { await api('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } }); setSent(true); }
    catch (e) { setError(e instanceof ApiError ? e.message : 'Try again.'); } finally { setBusy(false); }
  };
  if (sent) return <Screen><Body>If {email} has an account, we’ve emailed a link to reset the password. It works for one hour and opens in your browser.</Body></Screen>;
  return (
    <Screen>
      <Body muted>Enter the email you signed up with and we’ll send you a link.</Body>
      <ErrorText>{error}</ErrorText>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Button title="Send reset link" onPress={submit} busy={busy} disabled={!email} />
    </Screen>
  );
}
