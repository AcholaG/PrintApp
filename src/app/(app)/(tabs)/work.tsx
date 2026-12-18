import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Card, Chip, Empty, ErrorText, Loading, Row, Tag, TabScreen } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { money } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { Opportunity } from '@/lib/types';

type View_ = 'forMe' | 'open' | 'mine';

/** Print jobs, tenders, trade printing and supply requests: matched work for businesses, own requests for buyers. */
export default function Work() {
  const { me } = useSession();
  const bidder = !!me?.can.bidOn.length, poster = !!me?.can.post.length;
  const [view, setView] = useState<View_>(bidder ? 'forMe' : poster ? 'mine' : 'open');
  const path = view === 'forMe' ? '/opportunities?for=me' : view === 'mine' ? '/requests' : '/opportunities';
  const { data, error, loading, reload } = useApi<{ opportunities?: Opportunity[]; requests?: (Opportunity & { bids: number })[] }>(path);
  const list = data?.opportunities ?? data?.requests ?? [];
  return (
    <TabScreen title="Jobs & tenders" refreshing={loading && !!data} onRefresh={reload}>
      <View style={styles.chips}>
        {bidder ? <Chip label="For you" on={view === 'forMe'} onPress={() => setView('forMe')} /> : null}
        <Chip label="All open" on={view === 'open'} onPress={() => setView('open')} />
        {poster ? <Chip label="My requests" on={view === 'mine'} onPress={() => setView('mine')} /> : null}
      </View>
      <ErrorText>{error}</ErrorText>
      {!data && loading ? <Loading /> : list.length === 0 ? <Empty icon="briefcase-outline">{view === 'mine' ? 'You haven’t posted anything yet. Post print jobs and tenders on the website for now.' : 'Nothing open right now.'}</Empty> : list.map((o) => (
        <Card key={o.id} onPress={() => router.push({ pathname: '/opportunity/[id]', params: { id: o.id } })}>
          <Row><Tag label={o.kindLabel + (o.tenderAudience === 'supplier' ? ' · suppliers' : '')} />{o.invited ? <Tag label="Invited" tone={Brand.success} soft="#dcf5e8" /> : null}{o.visibility === 'invited' && !o.invited ? <Tag label="Invite-only" /> : null}</Row>
          <Text style={styles.name}>{o.title}</Text>
          <Body small muted>{[o.owner?.name, o.location, `Qty ${o.quantity}`].filter(Boolean).join(' · ')}</Body>
          <Body small muted>{o.budgetMinor ? `Budget ${money(o.currency, o.budgetMinor)} · ` : ''}Closes {o.closesOn}{'bids' in o ? ` · ${(o as { bids: number }).bids} bids` : ''}{view === 'mine' ? ` · ${o.status}` : ''}</Body>
        </Card>
      ))}
    </TabScreen>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', gap: 6 }, name: { fontSize: 16, fontWeight: '700', color: Brand.ink } });
