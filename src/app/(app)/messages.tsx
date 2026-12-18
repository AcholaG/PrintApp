import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Body, Button, Card, Chip, Empty, ErrorText, Field, Loading, Screen } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { api, ApiError } from '@/lib/api';

type Msg = { id: string; body: string; createdAt: string; mine: boolean; from: { id: string; name: string }; to: { id: string; name: string } };

/** Messages between organizations, grouped by the other side. */
export default function Messages() {
  const { data, error, loading, reload } = useApi<{ messages: Msg[] }>('/messages');
  const [withId, setWithId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const threads = useMemo(() => {
    const m = new Map<string, { id: string; name: string; last: Msg }>();
    for (const x of data?.messages ?? []) { const other = x.mine ? x.to : x.from; if (!m.has(other.id)) m.set(other.id, { ...other, last: x }); }
    return [...m.values()];
  }, [data]);
  if (!data) return loading ? <Loading /> : <Screen><ErrorText>{error}</ErrorText></Screen>;
  const current = threads.find((t) => t.id === withId);
  const send = async () => {
    if (!withId) return;
    setBusy(true); setProblem(null);
    try { await api('/messages', { method: 'POST', body: { to: withId, body: text } }); setText(''); await reload(); }
    catch (e) { setProblem(e instanceof ApiError ? e.message : 'Try again.'); } finally { setBusy(false); }
  };
  return (
    <Screen refreshing={loading} onRefresh={reload}>
      {threads.length === 0 ? <Empty icon="message-outline">No messages yet. Message a business from its profile on the website.</Empty> : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{threads.map((t) => <Chip key={t.id} label={t.name} on={withId === t.id} onPress={() => setWithId(t.id)} />)}</View>
      )}
      {current ? <>
        {[...data.messages].filter((x) => (x.mine ? x.to.id : x.from.id) === current.id).reverse().map((x) => (
          <Card key={x.id} style={{ alignSelf: x.mine ? 'flex-end' : 'flex-start', maxWidth: '85%', backgroundColor: x.mine ? Brand.soft : Brand.surface }}>
            <Body>{x.body}</Body>
            <Body small muted>{new Date(x.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Body>
          </Card>
        ))}
        <ErrorText>{problem}</ErrorText>
        <Field label={`Message ${current.name}`} value={text} onChangeText={setText} multiline />
        <Button title="Send" onPress={send} busy={busy} disabled={!text.trim()} />
      </> : threads.length ? <Body muted>Choose a conversation.</Body> : null}
    </Screen>
  );
}
