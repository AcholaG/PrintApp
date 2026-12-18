import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { Body, Card, Chip, Empty, ErrorText, Field, Loading, Row, Tag, TabScreen } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { money } from '@/lib/api';
import { serverUrl } from '@/lib/config';
import { useSession } from '@/lib/session';
import type { ServiceCard } from '@/lib/types';

/** Discover: printing services with prices, by category or search. */
export default function Discover() {
  const { meta, me } = useSession();
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const params = new URLSearchParams();
  if (search) params.set('q', search);
  if (category) params.set('category', category);
  const { data, error, loading, reload } = useApi<{ services: ServiceCard[] }>(`/services?${params}`);
  return (
    <TabScreen title="Discover" refreshing={loading && !!data} onRefresh={reload}>
      <Body muted>Hello {me?.user.name.split(' ')[0]}. Order printing at clear prices from printers near you.</Body>
      <Field label="Search" placeholder="Flyers, banners, books, T-shirts…" value={q} onChangeText={setQ} returnKeyType="search" onSubmitEditing={() => setSearch(q.trim())} />
      <View style={styles.chips}>
        <Chip label="All" on={!category} onPress={() => setCategory(null)} />
        {(meta?.printCategories ?? []).map((c) => <Chip key={c.slug} label={c.label} on={category === c.slug} onPress={() => setCategory(c.slug)} />)}
      </View>
      <ErrorText>{error}</ErrorText>
      {!data && loading ? <Loading /> : data?.services.length === 0 ? <Empty icon="printer-search">No priced services match yet.</Empty> : data?.services.map((svc) => (
        <Card key={svc.id} onPress={() => router.push({ pathname: '/service/[id]', params: { id: svc.id } })}>
          <Row style={{ alignItems: 'flex-start' }}>
            {svc.photo ? <Image source={serverUrl(svc.photo)} style={styles.photo} contentFit="cover" /> : null}
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name}>{svc.title}</Text>
              <Body small muted>{svc.seller.name} · {svc.seller.location.split(',')[0]}{svc.seller.verified ? ' · Verified' : ''}</Body>
              <Row><Text style={styles.price}>{svc.fromMinor != null ? `From ${money(svc.currency, svc.fromMinor)}` : 'Ask for a price'}</Text><Body small muted>{svc.fromLabel}</Body></Row>
              <Tag label={svc.templateName} />
            </View>
          </Row>
        </Card>
      ))}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  name: { fontSize: 16, fontWeight: '700', color: Brand.ink },
  price: { fontSize: 15, fontWeight: '800', color: Brand.primaryDark },
  photo: { width: 72, height: 72, borderRadius: 10, backgroundColor: Brand.soft },
});
