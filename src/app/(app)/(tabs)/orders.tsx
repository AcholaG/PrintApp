import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Card, Chip, Empty, ErrorText, Loading, Row, Tag, TabScreen } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { money } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { OrderSummary } from '@/lib/types';

const TONE: Record<string, [string, string]> = {
  awaiting_payment: ['#b45309', '#fdebd3'], awaiting_approval: ['#7c3aed', '#ede4ff'], completed: ['#0f7b4a', '#dcf5e8'], cancelled: ['#627287', '#eef1f5'],
};

export default function Orders() {
  const { me } = useSession();
  const [as, setAs] = useState<'buyer' | 'seller'>(me?.can.sell ? 'seller' : 'buyer');
  const { data, error, loading, reload } = useApi<{ orders: OrderSummary[] }>(`/orders?as=${as}`);
  return (
    <TabScreen title="Orders" refreshing={loading && !!data} onRefresh={reload}>
      {me?.can.sell ? <View style={styles.chips}><Chip label="Received" on={as === 'seller'} onPress={() => setAs('seller')} /><Chip label="Placed" on={as === 'buyer'} onPress={() => setAs('buyer')} /></View> : null}
      <ErrorText>{error}</ErrorText>
      {!data && loading ? <Loading /> : data?.orders.length === 0 ? <Empty icon="package-variant">{as === 'seller' ? 'No orders received yet.' : 'No orders yet. Find a service on Discover.'}</Empty> : data?.orders.map((o) => {
        const [tone, soft] = TONE[o.status] ?? [Brand.primary, Brand.soft];
        return (
          <Card key={o.id} onPress={() => router.push({ pathname: '/order/[id]', params: { id: o.id } })}>
            <Row style={{ justifyContent: 'space-between' }}><Body small muted>#{o.number}{o.other ? ` · ${o.other.name}` : ''}</Body><Tag label={o.statusLabel} tone={tone} soft={soft} /></Row>
            <Text style={styles.name}>{o.title}</Text>
            <Body small muted>{money(o.currency, o.totalMinor)}{o.paidMinor ? ` · paid ${money(o.currency, o.paidMinor)}` : ''} · {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Body>
          </Card>
        );
      })}
    </TabScreen>
  );
}
const styles = StyleSheet.create({ chips: { flexDirection: 'row', gap: 6 }, name: { fontSize: 16, fontWeight: '700', color: Brand.ink } });
