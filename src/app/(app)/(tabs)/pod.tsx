import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Body, Card, Empty, ErrorText, Loading, Row, Tag, TabScreen } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import type { PodItem } from '@/lib/types';

/** Print on Demand: books, booklets, magazines, catalogues and brochures set up once and reprinted. */
export default function Pod() {
  const { data, error, loading, reload } = useApi<{ items: PodItem[]; types: { id: string; name: string }[] }>('/pod');
  return (
    <TabScreen title="Print on Demand" refreshing={loading && !!data} onRefresh={reload}>
      <Body muted>Set up a book, booklet, magazine, catalogue or brochure once, compare printers’ prices, order a proof copy, then print what you need.</Body>
      <ErrorText>{error}</ErrorText>
      {!data && loading ? <Loading /> : data?.items.length === 0 ? <Empty icon="book-open-page-variant-outline">No items yet. Set one up on the website for now; ordering and reprints work here.</Empty> : data?.items.map((i) => (
        <Card key={i.id} onPress={() => router.push({ pathname: '/pod/[id]', params: { id: i.id } })}>
          <Tag label={i.typeName} />
          <Text style={styles.name}>{i.name}</Text>
          <Body small muted>{[i.publisher, i.version].filter(Boolean).join(' · ') || ' '}</Body>
          <Row><Body small muted>{i.files.includes('interior') ? 'Interior ready' : 'No interior file yet'}{i.files.includes('cover') ? ' · Cover ready' : ''}</Body></Row>
        </Card>
      ))}
    </TabScreen>
  );
}
const styles = StyleSheet.create({ name: { fontSize: 16, fontWeight: '700', color: Brand.ink } });
