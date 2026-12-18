import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { deliveryBody, DeliveryPicker, type DeliveryChoice } from '@/components/delivery';
import { Body, Button, Card, Chip, Empty, ErrorText, Heading, Line, Loading, Row, Screen, Tag } from '@/components/ui';
import { useApi } from '@/hooks/use-api';
import { api, ApiError, money } from '@/lib/api';
import { appendFile, pickFiles } from '@/lib/files';

type Item = { item: { id: string; name: string; publisher: string; version: string; typeName: string; specLines: string[] }; files: { id: string; purpose: string; filename: string }[]; orders: { id: string; number: number; title: string; status: string; totalMinor: number; currency: string; seller: string }[] };
type Offer = { serviceId: string; currency: string; totalMinor: number | null; perCopyMinor: number | null; proofMinor: number | null; problem: string | null; leadTimeDays: number; printer: { name: string; location: string; verified: boolean } };
const QTY = [10, 25, 50, 100, 200, 500, 1000];

/** A Print on Demand item: spec, files, every printer's price, and ordering a proof copy or a run. */
export default function PodItem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [qty, setQty] = useState(100);
  const item = useApi<Item>(`/pod/${id}`);
  const prices = useApi<{ offers: Offer[]; readyToOrder: boolean }>(`/pod/${id}/prices?qty=${qty}`);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [ship, setShip] = useState<DeliveryChoice>({ value: 'collect', address: '' });
  if (!item.data) return item.loading ? <Loading /> : <Screen><ErrorText>{item.error}</ErrorText></Screen>;
  const d = item.data;
  const act = async (key: string, fn: () => Promise<void>) => {
    setBusy(key); setProblem(null);
    try { await fn(); } catch (e) { setProblem(e instanceof ApiError ? e.message : 'Try again.'); } finally { setBusy(null); }
  };
  const upload = (purpose: 'interior' | 'cover') => act(purpose, async () => {
    const [f] = await pickFiles(false);
    if (!f) return;
    const form = new FormData();
    form.append('purpose', purpose);
    appendFile(form, 'file', f);
    await api(`/pod/${id}/files`, { method: 'POST', form });
    await Promise.all([item.reload(), prices.reload()]);
  });
  const order = (o: Offer, proof: boolean) => act(`${o.serviceId}:${proof}`, async () => {
    const r = await api<{ id: string }>(`/pod/${id}/orders`, { method: 'POST', body: { serviceId: o.serviceId, proof, quantity: qty, ...deliveryBody(ship) } });
    router.push({ pathname: '/order/[id]', params: { id: r.id } });
  });
  const file = (p: string) => d.files.find((f) => f.purpose === p);
  return (
    <Screen refreshing={item.loading} onRefresh={() => { item.reload(); prices.reload(); }}>
      <Stack.Screen options={{ title: d.item.name }} />
      <Tag label={d.item.typeName} />
      <Heading>{d.item.name}</Heading>
      {d.item.publisher || d.item.version ? <Body muted>{[d.item.publisher && `Publisher: ${d.item.publisher}`, d.item.version].filter(Boolean).join(' · ')}</Body> : null}
      <Card>{d.item.specLines.map((l) => <Body key={l} small>{l}</Body>)}</Card>
      <Heading>Print files</Heading>
      {(['interior', 'cover'] as const).map((p) => (
        <Card key={p}>
          <Body>{p === 'interior' ? 'Interior (all inside pages)' : 'Cover'}</Body>
          <Body small muted>{file(p)?.filename ?? 'Not uploaded yet'}</Body>
          <Button title={file(p) ? 'Replace' : 'Upload'} kind="secondary" icon="upload" onPress={() => upload(p)} busy={busy === p} />
        </Card>
      ))}
      <ErrorText>{problem}</ErrorText>
      <Heading>Compare printers</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{QTY.map((n) => <Chip key={n} label={`${n} copies`} on={qty === n} onPress={() => setQty(n)} />)}</View>
      <DeliveryPicker options={[]} currency="KES" choice={ship} onChange={setShip} />
      {prices.loading && !prices.data ? <Loading /> : prices.data?.offers.length === 0 ? <Empty icon="printer-off">No printer offers this product with online prices yet.</Empty> : prices.data?.offers.map((o) => (
        <Card key={o.serviceId}>
          <Body>{o.printer.name}{o.printer.verified ? ' · Verified' : ''}</Body>
          <Body small muted>{o.printer.location} · about {o.leadTimeDays} working days</Body>
          {o.totalMinor != null ? <><Line label={`${qty} copies`} value={money(o.currency, o.totalMinor)} strong /><Line label="Per copy" value={money(o.currency, o.perCopyMinor)} /></> : <Body small muted>{o.problem}</Body>}
          {o.proofMinor != null ? <Line label="Proof copy" value={money(o.currency, o.proofMinor)} /> : null}
          {prices.data?.readyToOrder ? <Row>
            {o.proofMinor != null ? <View style={{ flex: 1 }}><Button title="Order proof" kind="secondary" onPress={() => order(o, true)} busy={busy === `${o.serviceId}:true`} /></View> : null}
            {o.totalMinor != null ? <View style={{ flex: 1 }}><Button title={`Order ${qty}`} onPress={() => order(o, false)} busy={busy === `${o.serviceId}:false`} /></View> : null}
          </Row> : null}
        </Card>
      ))}
      {prices.data && !prices.data.readyToOrder ? <Body small muted>Upload the interior file to order.</Body> : null}
      {d.orders.length ? <><Heading>Orders</Heading>{d.orders.map((o) => <Card key={o.id} onPress={() => router.push({ pathname: '/order/[id]', params: { id: o.id } })}><Body>#{o.number} {o.title}</Body><Body small muted>{o.seller} · {o.status.replace(/_/g, ' ')} · {money(o.currency, o.totalMinor)}</Body></Card>)}</> : null}
    </Screen>
  );
}
