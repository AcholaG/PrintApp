import { Link } from 'expo-router';
import { useState } from 'react';

import { Body, Button, ErrorText, Field, Screen } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function SignIn() {
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setBusy(true); setError(null);
    try { await signIn(email.trim(), password); } catch (e) { setError(e instanceof ApiError ? e.message : 'Could not sign in.'); } finally { setBusy(false); }
  };
  return (
    <Screen>
      <ErrorText>{error}</ErrorText>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" onSubmitEditing={submit} />
      <Button title="Sign in" onPress={submit} busy={busy} disabled={!email || !password} />
      <Link href="/forgot"><Body muted>Forgot your password?</Body></Link>
    </Screen>
  );
}
