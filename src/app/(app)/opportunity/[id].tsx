import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Body, Button, Card, ErrorText, Field, Heading, Line, Loading, Row, Screen, Tag } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { api, ApiError, money } from '@/lib/api';
import type { Opportunity } from '@/lib/types';

type Bid = { id: string; amountMinor: number; regularAmountMinor: number | null; currency: string; leadTimeDays: number; details: string; status: string; bidder?: { name: string } };
type Detail = { opportunity: Opportunity; open: boolean; viewer: { owner: boolean; canBid: boolean; promotionAllowed: boolean }; ownBid: Bid | null; bids: Bid[]; awardedBidId: string | null };

const cents = (v: string) => { const t = v.replace(/,/g, '').trim(); return /^\d+(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : null; };

/** A print job, tender, trade printing or supply request: bid on it, or (owner) compare bids and award. */
export default function OpportunityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading, reload } = useApi<Detail>(`/opportunities/${id}`);
  const [amount, setAmount] = useState(''), [promo, setPromo] = useState(''), [days, setDays] = useState(''), [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  if (!data) return loading ? <Loading /> : <Screen><ErrorText>{error}</ErrorText></Screen>;
  const o = data.opportunity;
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setProblem(null); setFields({});
    try { await fn(); await reload(); } catch (e) { if (e instanceof ApiError) { setProblem(e.message); setFields(e.fields ?? {}); } else setProblem('Try again.'); } finally { setBusy(false); }
  };
  const sendBid = () => run(() => {
    const a = cents(amount), pr = promo ? cents(promo) : null;
    if (!a) throw new ApiError(422, 'invalid', 'Enter your price.', { amount: 'Enter a price, e.g. 25000' });
    return api(`/opportunities/${o.id}/bid`, { method: 'POST', body: { amountMinor: a, promotionalAmountMinor: pr, leadTimeDays: Number(days) || 0, details } });
  });
  const award = (b: Bid) => Alert.alert(`Award to ${b.bidder?.name}?`, 'Every bidder is told the outcome (never anyone’s price).', [
    { text: 'Cancel', style: 'cancel' }, { text: 'Award', onPress: () => run(() => api(`/opportunities/${o.id}/award`, { method: 'POST', body: { bidId: b.id } })) },
  ]);
  const price = (b: Bid) => b.regularAmountMinor ? `${money(b.currency, b.amountMinor)} (promo; standard ${money(b.currency, b.regularAmountMinor)})` : money(b.currency, b.amountMinor);
  return (
    <Screen refreshing={loading} onRefresh={reload}>
      <Stack.Screen options={{ title: o.kindLabel }} />
      <Row><Tag label={o.kindLabel + (o.tenderAudience === 'supplier' ? ' · suppliers' : '')} />{o.visibility === 'invited' ? <Tag label="Invite-only" /> : null}{!data.open ? <Tag label={o.status} tone={Brand.muted} soft="#eef1f5" /> : null}</Row>
      <Heading>{o.title}</Heading>
      <Body muted>{o.owner?.name} · {o.location}</Body>
      <Card>
        <Line label="Quantity" value={o.quantity} />
        {o.budgetMinor ? <Line label="Budget" value={money(o.currency, o.budgetMinor)} /> : null}
        <Line label="Closes" value={o.closesOn} />
      </Card>
      <Body>{o.specifications}</Body>
      <ErrorText>{problem}</ErrorText>
      {data.viewer.owner ? <>
        <Heading>Bids ({data.bids.length})</Heading>
        {data.bids.length === 0 ? <Body muted>No bids yet. You’ll be notified when one arrives.</Body> : data.bids.map((b) => (
          <Card key={b.id}>
            <Row style={{ justifyContent: 'space-between' }}><Body>{b.bidder?.name}</Body>{b.status !== 'submitted' ? <Tag label={b.status.replace('_', ' ')} /> : null}</Row>
            <Line label="Price" value={price(b)} strong />
            <Line label="Lead time" value={`${b.leadTimeDays} days`} />
            <Body small muted>{b.details}</Body>
            {data.open || o.status === 'closed' ? (b.status === 'submitted' && !data.awardedBidId ? <Button title="Award" onPress={() => award(b)} busy={busy} /> : null) : null}
          </Card>
        ))}
        {o.status === 'awarded' ? <Button title="Mark the work as delivered" kind="secondary" onPress={() => run(() => api(`/opportunities/${o.id}/complete`, { method: 'POST' }))} busy={busy} /> : null}
      </> : null}
      {data.ownBid ? <Card><Heading>Your bid</Heading><Line label="Price" value={price(data.ownBid)} strong /><Line label="Lead time" value={`${data.ownBid.leadTimeDays} days`} /><Line label="Status" value={data.ownBid.status.replace('_', ' ')} /></Card> : null}
      {data.viewer.canBid ? <>
        <Heading>{data.ownBid ? 'Update your bid' : 'Send your bid'}</Heading>
        <Body small muted>Only {o.owner?.name} sees your price.</Body>
        <Field label={`Total price (${o.currency})`} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} error={fields.amount} />
        {data.viewer.promotionAllowed ? <Field label="Promotional price (optional)" keyboardType="decimal-pad" value={promo} onChangeText={setPromo} hint="Lower than your standard price; the buyer sees both." error={fields.promotionalAmount} /> : null}
        <Field label="Lead time (days)" keyboardType="number-pad" value={days} onChangeText={setDays} error={fields.leadTimeDays} />
        <Field label="Specifications and terms" value={details} onChangeText={setDetails} multiline error={fields.details} />
        <Button title={data.ownBid ? 'Update bid' : 'Send bid'} onPress={sendBid} busy={busy} />
      </> : null}
    </Screen>
  );
}
