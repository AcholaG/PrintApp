import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Body, Button, Chip, ErrorText, Field, Icon, Screen, type IconName } from '@/components/ui';
import { Brand, KindTone } from '@/constants/brand';
import { ApiError } from '@/lib/api';
import { serverUrl } from '@/lib/config';
import { useSession } from '@/lib/session';
import type { OrgKind } from '@/lib/types';

// Four distinct account types, each with its own icon and colour (as on the website).
const KINDS: { kind: OrgKind; icon: IconName }[] = [
  { kind: 'individual', icon: 'account-outline' },
  { kind: 'corporate', icon: 'office-building-outline' },
  { kind: 'printer', icon: 'printer-outline' },
  { kind: 'supplier', icon: 'package-variant-closed' },
];

export default function SignUp() {
  const { signUp, meta } = useSession();
  const [kind, setKind] = useState<OrgKind | null>(null);
  const [f, setF] = useState({ name: '', orgName: '', email: '', password: '', location: 'Nairobi, Kenya' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async () => {
    if (!kind) return;
    setBusy(true); setError(null); setFields({});
    try { await signUp({ kind, ...f, email: f.email.trim() }); }
    catch (e) { if (e instanceof ApiError) { setError(e.message); setFields(e.fields ?? {}); } else setError('Could not create the account.'); }
    finally { setBusy(false); }
  };
  const tone = kind ? KindTone[kind] : null;

  return (
    <Screen>
      <Text style={styles.legend}>Who is signing up?</Text>
      {KINDS.map(({ kind: k, icon }) => {
        const t = KindTone[k], on = kind === k;
        return (
          <Pressable key={k} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setKind(k)}
            style={[styles.type, on && { borderColor: t.tone, backgroundColor: t.soft + '66' }]}>
            <View style={[styles.typeIcon, { backgroundColor: t.soft }]}><Icon name={icon} size={26} color={t.tone} /></View>
            <View style={{ flex: 1, gap: 2 }}><Text style={styles.typeLabel}>{t.label}</Text><Body small muted>{t.text}</Body></View>
            {on ? <Icon name="check-circle" size={22} color={t.tone} /> : null}
          </Pressable>
        );
      })}
      {!kind || !tone ? <Body muted>Choose who is signing up to continue.</Body> : (
        <>
          <View style={[styles.as, { backgroundColor: tone.soft }]}><Text style={{ color: tone.tone, fontWeight: '700' }}>Signing up as {kind === 'individual' ? 'an individual' : `a ${tone.label.toLowerCase()}`}</Text></View>
          <ErrorText>{error}</ErrorText>
          {kind !== 'individual' ? <Field label={kind === 'corporate' ? 'Company or institution name' : 'Business name'} value={f.orgName} onChangeText={set('orgName')} error={fields.orgName} /> : null}
          <Field label={kind === 'individual' ? 'Your full name' : 'Your name'} value={f.name} onChangeText={set('name')} autoComplete="name" error={fields.name} />
          <Text style={styles.legend}>Location</Text>
          <View style={styles.chips}>{(meta?.regions ?? ['Nairobi, Kenya']).map((r) => <Chip key={r} label={r} on={f.location === r} onPress={() => setF({ ...f, location: r })} tone={tone.tone} />)}</View>
          <Field label={kind === 'individual' ? 'Email' : 'Work email'} value={f.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" autoComplete="email" error={fields.email} />
          <Field label="Password" value={f.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" hint="At least 10 characters." error={fields.password} />
          <View style={styles.agree}>
            <Switch value={agree} onValueChange={setAgree} trackColor={{ true: tone.tone }} accessibilityLabel="I agree to the Terms of use and have read the Privacy policy" />
            <Text style={{ flex: 1, color: Brand.ink }}>I agree to the <Text style={styles.link} onPress={() => WebBrowser.openBrowserAsync(serverUrl('/terms')!)}>Terms of use</Text> and have read the <Text style={styles.link} onPress={() => WebBrowser.openBrowserAsync(serverUrl('/privacy')!)}>Privacy policy</Text>.</Text>
          </View>
          <Button title="Create account" onPress={submit} busy={busy} disabled={!agree || !f.email || !f.password || !f.name} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  legend: { fontWeight: '700', color: Brand.ink, fontSize: 14 },
  type: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: Brand.line, backgroundColor: Brand.surface },
  typeIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  typeLabel: { fontSize: 16, fontWeight: '700', color: Brand.ink },
  as: { borderRadius: 10, padding: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  agree: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  link: { color: Brand.primary, textDecorationLine: 'underline' },
});
