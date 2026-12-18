import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Body, Button, Card, ErrorText, Field, Heading, Line, Loading, Row, Screen, Tag } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { api, ApiError, money } from '@/lib/api';
import { appendFile, pickFiles } from '@/lib/files';
import { useSession } from '@/lib/session';

type Detail = {
  order: { id: string; number: number; title: string; status: string; statusLabel: string; currency: string; totalMinor: number; paidMinor: number; subtotalMinor: number; designFeeMinor: number; sampleFeeMinor: number; deliveryFeeMinor: number;
    role: 'buyer' | 'seller' | 'staff'; kind: 'print' | 'supply'; spec: { summary?: string[] }; delivery: string; deliveryAddress: string; deliveryOption: { area: string; method: string; feeMinor: number | null } | null; notes: string };
  buyer: { name: string }; seller: { name: string };
  due: { amountMinor: number; purpose: string };
  steps: string[];
  events: { type: string; note: string; by: string | null; at: string }[];
  files: { id: string; purpose: string; filename: string; mine: boolean }[];
  review: { rating: number; body: string } | null;
};

const STEP_LABEL: Record<string, { label: string; kind?: 'secondary' | 'danger'; confirm?: string }> = {
  start: { label: 'Start production' }, approve: { label: 'Approve for production' }, changes: { label: 'Ask for changes', kind: 'secondary' },
  ready: { label: 'Mark ready' }, dispatch: { label: 'Mark dispatched / collected' }, received: { label: 'I’ve received it' },
  cancelBuyer: { label: 'Cancel order', kind: 'danger', confirm: 'Cancel this order?' }, cancelSeller: { label: 'Cancel order', kind: 'danger', confirm: 'Cancel this order? Any amount paid must be refunded.' },
};

export default function Order() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meta } = useSession();
  const { data, error, loading, reload } = useApi<Detail>(`/orders/${id}`);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [rating, setRating] = useState(0);
  if (!data) return loading ? <Loading /> : <Screen><ErrorText>{error}</ErrorText></Screen>;
  const o = data.order, cur = o.currency;
  const act = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key); setProblem(null);
    try { await fn(); setNote(''); await reload(); } catch (e) { setProblem(e instanceof ApiError ? e.message : 'Try again.'); } finally { setBusy(null); }
  };
  const step = (name: string) => {
    const run = () => act(name, () => api(`/orders/${o.id}/steps`, { method: 'POST', body: { step: name, note } }));
    const c = STEP_LABEL[name]?.confirm;
    if (c) Alert.alert(c, undefined, [{ text: 'No', style: 'cancel' }, { text: 'Yes', style: 'destructive', onPress: run }]); else run();
  };
  const pay = () => act('pay', async () => {
    const r = await api<{ url: string }>(`/orders/${o.id}/pay`, { method: 'POST' });
    await WebBrowser.openBrowserAsync(r.url);
  });
  const sendFiles = () => act('files', async () => {
    const picked = await pickFiles(true);
    if (!picked.length) return;
    const form = new FormData();
    picked.slice(0, 5).forEach((f) => appendFile(form, 'files', f));
    form.append('note', note);
    await api(`/orders/${o.id}/files`, { method: 'POST', form });
  });
  const buyer = o.role === 'buyer', seller = o.role === 'seller';
  return (
    <Screen refreshing={loading} onRefresh={reload}>
      <Stack.Screen options={{ title: `Order #${o.number}` }} />
      <Row style={{ justifyContent: 'space-between' }}><Tag label={o.statusLabel} /><Body small muted>{buyer ? `From ${data.seller.name}` : `For ${data.buyer.name}`}</Body></Row>
      <Heading>{o.title}</Heading>
      {(o.spec.summary ?? []).map((l) => <Body key={l} small muted>{l}</Body>)}
      <Card>
        <Line label="Items" value={money(cur, o.subtotalMinor)} />
        {o.designFeeMinor ? <Line label="Design" value={money(cur, o.designFeeMinor)} /> : null}
        {o.sampleFeeMinor ? <Line label="Sample" value={money(cur, o.sampleFeeMinor)} /> : null}
        {o.deliveryFeeMinor ? <Line label="Delivery" value={money(cur, o.deliveryFeeMinor)} /> : null}
        <Line label="Total" value={money(cur, o.totalMinor)} strong />
        <Line label="Paid" value={money(cur, o.paidMinor)} />
        {data.due.amountMinor ? <Line label={data.due.purpose === 'deposit' ? 'Deposit due' : 'Due'} value={money(cur, data.due.amountMinor)} strong /> : null}
      </Card>
      <Body small muted>{o.delivery === 'deliver' ? `Delivery${o.deliveryOption ? ` (${o.deliveryOption.area})` : ''} to ${o.deliveryAddress}` : 'Collection from the seller'}</Body>
      <ErrorText>{problem}</ErrorText>
      {buyer && data.due.amountMinor && o.status !== 'cancelled' ? (meta?.onlinePayments
        ? <Button title={`Pay ${money(cur, data.due.amountMinor)}`} icon="credit-card-outline" onPress={pay} busy={busy === 'pay'} />
        : <Body small muted>Online payment isn’t switched on yet: pay the seller directly; they record it here.</Body>) : null}
      {seller && data.due.amountMinor && !meta?.onlinePayments && o.status !== 'cancelled' ? <Button title={`Record ${money(cur, data.due.amountMinor)} received`} icon="cash-check" onPress={() => act('rec', () => api(`/orders/${o.id}/record-payment`, { method: 'POST' }))} busy={busy === 'rec'} /> : null}
      {data.steps.length || (seller && o.kind === 'print' && o.status === 'in_progress') ? <Field label="Note (optional; needed when asking for changes)" value={note} onChangeText={setNote} multiline /> : null}
      {seller && o.kind === 'print' && o.status === 'in_progress' ? <Button title="Send a proof for approval" kind="secondary" icon="file-upload-outline" onPress={sendFiles} busy={busy === 'files'} /> : null}
      {data.steps.map((name) => <Button key={name} title={STEP_LABEL[name]?.label ?? name} kind={STEP_LABEL[name]?.kind ?? 'primary'} onPress={() => step(name)} busy={busy === name} />)}
      {buyer && o.status === 'completed' && !data.review ? <Card>
        <Body>Rate {data.seller.name}</Body>
        <Row>{[1, 2, 3, 4, 5].map((n) => <View key={n} style={{ flex: 1 }}><Button title={`${n}★`} kind={n <= rating ? 'primary' : 'secondary'} onPress={() => setRating(n)} /></View>)}</Row>
        <Button title="Send rating" disabled={!rating} busy={busy === 'rate'} onPress={() => act('rate', () => api(`/orders/${o.id}/review`, { method: 'POST', body: { rating, body: note } }))} />
      </Card> : null}
      {data.review ? <Body small muted>Rated {data.review.rating}/5{data.review.body ? `: ${data.review.body}` : ''}</Body> : null}
      {data.files.length ? <View style={{ gap: 4 }}><Heading>Files</Heading>{data.files.map((f) => <Body key={f.id} small>{f.purpose === 'proof' ? 'Proof' : 'Design'} · {f.filename}</Body>)}{buyer ? <Button title="Add a design file" kind="secondary" icon="paperclip" onPress={sendFiles} busy={busy === 'files'} /> : null}</View> : null}
      <Heading>Timeline</Heading>
      {data.events.map((e, i) => <Card key={i}><Body small muted>{new Date(e.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{e.by ? ` · ${e.by}` : ''}</Body><Body>{e.type.replace(/_/g, ' ')}</Body>{e.note ? <Body small muted>{e.note}</Body> : null}</Card>)}
      <Body small muted>Status updates also come as notifications.</Body>
      <View style={{ height: 1, backgroundColor: Brand.line }} />
    </Screen>
  );
}
