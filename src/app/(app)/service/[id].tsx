import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { deliveryBody, DeliveryPicker, type DeliveryChoice, type DeliveryOption } from '@/components/delivery';
import { Body, Button, Card, Chip, ErrorText, Field, Heading, Line, Loading, Row, Screen } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { useApi } from '@/hooks/use-api';
import { api, ApiError, money } from '@/lib/api';
import { appendFile, pickFiles, type Picked } from '@/lib/files';

type Group = { id: string; label: string; role: string; options: { id: string; label: string }[] };
type Template = { id: string; name: string; kind: string; groups: Group[]; artwork?: 'none'; quantity: { min: number }; area?: { unit: string }; book?: { minPages: number; maxPages: number; pageStep: number }; requirements?: string };
type Pricing = { variants: Record<string, number>; addons: Record<string, number>; choices: Record<string, boolean>; pages: Record<string, { bw: number | null; colour: number | null }>; runs: { qty: number; prices: Record<string, number> }[]; minQty: number };
type Detail = { service: { id: string; title: string; description: string; currency: string; leadTimeDays: number; template: Template; pricing: Pricing; designFeeMinor: number | null; sampleFeeMinor: number | null; deliveryOptions: DeliveryOption[]; seller: { name: string; location: string; verified: boolean } } };
type Quote = { totalMinor: number; dueNowMinor: number; summary: string[]; lines: { label: string; pieces: number; totalMinor: number }[]; discountMinor: number; designFeeMinor: number; sampleFeeMinor: number; deliveryFeeMinor: number; deliveryAgreed: boolean };

/** Options a printer offers in a group (same rule as the server's pricing engine). */
function offered(t: Template, p: Pricing, g: Group) {
  if (g.role === 'variant') {
    const keys = [...Object.keys(p.variants), ...p.runs.flatMap((r) => Object.keys(r.prices))];
    return g.options.filter((o) => keys.some((k) => k.split('|').includes(`${g.id}=${o.id}`)));
  }
  if (g.role === 'choice') return g.options.filter((o) => p.choices[`${g.id}:${o.id}`]);
  if (g.role === 'page') return g.options.filter((o) => { const x = p.pages[`${g.id}:${o.id}`]; return x && (x.bw != null || x.colour != null); });
  return g.options.filter((o) => p.addons[`${g.id}:${o.id}`] != null);
}

export default function Service() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading } = useApi<Detail>(`/services/${id}`);
  if (!data) return loading ? <Loading /> : <Screen><ErrorText>{error}</ErrorText></Screen>;
  return <OrderBuilder s={data.service} />;
}

function OrderBuilder({ s }: { s: Detail['service'] }) {
  const t = s.template, p = s.pricing;
  const groups = t.groups.filter((g) => g.role !== 'sizes');
  const sizes = t.groups.find((g) => g.role === 'sizes');
  const [choices, setChoices] = useState<Record<string, string>>(() => Object.fromEntries(groups.map((g) => [g.id, offered(t, p, g)[0]?.id ?? ''])));
  const [qty, setQty] = useState(String(p.runs[0]?.qty ?? p.minQty ?? 1));
  const [split, setSplit] = useState<Record<string, string>>({});
  const [dims, setDims] = useState({ w: '', h: '', d: '' });
  const [pages, setPages] = useState(String(t.book?.minPages ?? ''));
  const [colour, setColour] = useState<'bw' | 'colour'>('bw');
  const [design, setDesign] = useState<'upload' | 'request'>(t.artwork === 'none' ? 'request' : 'upload');
  const [files, setFiles] = useState<Picked[]>([]);
  const [sample, setSample] = useState(false);
  const [ship, setShip] = useState<DeliveryChoice>({ value: 'collect', address: '' });
  const [notes, setNotes] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const n = (v: string) => Number(v.replace(/,/g, '')) || 0;
  const selection = useMemo(() => ({
    choices: Object.fromEntries(Object.entries(choices).filter(([, v]) => v)),
    quantity: sizes ? 0 : n(qty),
    ...(sizes ? { split: Object.fromEntries(Object.entries(split).map(([k, v]) => [k, n(v)]).filter(([, v]) => v)) } : {}),
    ...(t.kind === 'area' ? { dims: n(dims.w) && n(dims.h) ? { w: n(dims.w), h: n(dims.h) } : null } : {}),
    ...(t.kind === 'box' ? { dims: n(dims.w) && n(dims.h) && n(dims.d) ? { w: n(dims.w), h: n(dims.h), d: n(dims.d) } : null } : {}),
    ...(t.kind === 'book' ? { pages: n(pages), colour } : {}),
  }), [choices, qty, split, dims, pages, colour, sizes, t.kind]);
  const extras = { design: t.artwork === 'none' ? undefined : design, sample, deliveryOptionId: ship.value.startsWith('opt:') ? ship.value.slice(4) : undefined };

  // Ask the server for the price whenever the order changes (it is the only source of prices).
  useEffect(() => {
    const ctl = new AbortController();
    const timer = setTimeout(() => {
      api<Quote>(`/services/${s.id}/quote`, { method: 'POST', body: { selection, ...extras }, signal: ctl.signal })
        .then((q) => { setQuote(q); setProblem(null); })
        .catch((e) => { if (!ctl.signal.aborted) { setQuote(null); setProblem(e instanceof ApiError ? e.message : 'Check your choices.'); } });
    }, 350);
    return () => { clearTimeout(timer); ctl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.id, JSON.stringify(selection), design, sample, ship.value]);

  const place = async () => {
    setBusy(true); setProblem(null);
    try {
      const data = { serviceId: s.id, selection, design: t.artwork === 'none' ? 'request' : design, sample, notes, ...deliveryBody(ship) };
      let r: { id: string };
      if (design === 'upload' && files.length && t.artwork !== 'none') {
        const form = new FormData();
        form.append('data', JSON.stringify(data));
        files.slice(0, 5).forEach((f) => appendFile(form, 'designFiles', f));
        r = await api('/orders/service', { method: 'POST', form });
      } else r = await api('/orders/service', { method: 'POST', body: data });
      router.replace({ pathname: '/order/[id]', params: { id: r.id } });
    } catch (e) { setProblem(e instanceof ApiError ? e.message : 'Could not place the order.'); } finally { setBusy(false); }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: s.title }} />
      <Heading>{s.title}</Heading>
      <Body muted>{s.seller.name} · {s.seller.location}{s.seller.verified ? ' · Verified' : ''} · about {s.leadTimeDays} working days</Body>
      {s.description ? <Body>{s.description}</Body> : null}
      {groups.map((g) => {
        const opts = offered(t, p, g);
        if (!opts.length) return null;
        return (
          <View key={g.id} style={{ gap: 6 }}>
            <Body>{g.label}</Body>
            <View style={styles.chips}>{opts.map((o) => {
              const add = p.addons[`${g.id}:${o.id}`];
              return <Chip key={o.id} label={o.label + (g.role === 'addon' && add ? ` (+${money(s.currency, add)})` : '')} on={choices[g.id] === o.id} onPress={() => setChoices({ ...choices, [g.id]: o.id })} />;
            })}</View>
          </View>
        );
      })}
      {t.kind === 'area' ? <Row><View style={{ flex: 1 }}><Field label={`Width (${t.area?.unit})`} keyboardType="decimal-pad" value={dims.w} onChangeText={(w) => setDims({ ...dims, w })} /></View><View style={{ flex: 1 }}><Field label={`Height (${t.area?.unit})`} keyboardType="decimal-pad" value={dims.h} onChangeText={(h) => setDims({ ...dims, h })} /></View></Row> : null}
      {t.kind === 'box' ? <Row>{(['w', 'd', 'h'] as const).map((k) => <View key={k} style={{ flex: 1 }}><Field label={`${k === 'w' ? 'Length' : k === 'd' ? 'Width' : 'Height'} (cm)`} keyboardType="decimal-pad" value={dims[k]} onChangeText={(v) => setDims({ ...dims, [k]: v })} /></View>)}</Row> : null}
      {t.kind === 'book' ? <>
        <Field label="Number of pages" keyboardType="number-pad" value={pages} onChangeText={setPages} hint={`${t.book?.minPages}–${t.book?.maxPages}${(t.book?.pageStep ?? 1) > 1 ? `, in steps of ${t.book?.pageStep}` : ''}`} />
        <View style={styles.chips}><Chip label="Black & white" on={colour === 'bw'} onPress={() => setColour('bw')} /><Chip label="Colour" on={colour === 'colour'} onPress={() => setColour('colour')} /></View>
      </> : null}
      {sizes ? <View style={{ gap: 6 }}><Body>How many in each size?</Body>{offered(t, p, sizes).map((o) => <Field key={o.id} label={o.label} keyboardType="number-pad" value={split[o.id] ?? ''} onChangeText={(v) => setSplit({ ...split, [o.id]: v })} />)}</View>
        : p.runs.length ? <View style={{ gap: 6 }}><Body>Quantity</Body><View style={styles.chips}>{p.runs.map((r) => <Chip key={r.qty} label={r.qty.toLocaleString('en')} on={qty === String(r.qty)} onPress={() => setQty(String(r.qty))} />)}</View></View>
          : <Field label={t.kind === 'book' ? 'Number of copies' : 'Quantity'} keyboardType="number-pad" value={qty} onChangeText={setQty} />}
      {t.artwork !== 'none' ? <View style={{ gap: 6 }}>
        <Body>Design</Body>
        <View style={styles.chips}>
          <Chip label="I’ll upload my design" on={design === 'upload'} onPress={() => setDesign('upload')} />
          {s.designFeeMinor != null ? <Chip label={`Design it for me (+${money(s.currency, s.designFeeMinor)})`} on={design === 'request'} onPress={() => setDesign('request')} /> : null}
        </View>
        {design === 'upload' ? <>
          <Button title={files.length ? `${files.length} file${files.length > 1 ? 's' : ''} chosen: change` : 'Choose design files'} kind="secondary" icon="paperclip" onPress={async () => setFiles(await pickFiles(true))} />
          {files.map((f) => <Body key={f.uri} small muted>{f.name}</Body>)}
        </> : <Body small muted>The printer will send you a proof to approve before printing.</Body>}
      </View> : null}
      {s.sampleFeeMinor != null ? <Chip label={`Send me a sample first (${s.sampleFeeMinor ? `+${money(s.currency, s.sampleFeeMinor)}` : 'free'})`} on={sample} onPress={() => setSample(!sample)} /> : null}
      <DeliveryPicker options={s.deliveryOptions} currency={s.currency} choice={ship} onChange={setShip} />
      <Field label="Notes for the printer (optional)" value={notes} onChangeText={setNotes} multiline />
      <Card>
        {quote ? <>
          {quote.lines.map((l) => <Line key={l.label} label={l.label === 'Each' ? `${l.pieces.toLocaleString('en')} pieces` : l.label} value={money(s.currency, l.totalMinor)} />)}
          {quote.discountMinor ? <Line label="Quantity discount" value={`−${money(s.currency, quote.discountMinor)}`} /> : null}
          {quote.designFeeMinor ? <Line label="Design" value={money(s.currency, quote.designFeeMinor)} /> : null}
          {sample ? <Line label="Sample" value={quote.sampleFeeMinor ? money(s.currency, quote.sampleFeeMinor) : 'Free'} /> : null}
          {ship.value.startsWith('opt:') ? <Line label="Delivery" value={quote.deliveryAgreed ? 'Agreed with the printer' : quote.deliveryFeeMinor ? money(s.currency, quote.deliveryFeeMinor) : 'Free'} /> : null}
          <Line label="Total" value={money(s.currency, quote.totalMinor)} strong />
          <Body small muted>{quote.dueNowMinor < quote.totalMinor ? `Pay ${money(s.currency, quote.dueNowMinor)} deposit now, the balance before collection or dispatch.` : 'Paid in full when you order.'}</Body>
        </> : <Text style={{ color: Brand.muted }}>{problem ?? 'Working out the price…'}</Text>}
      </Card>
      {quote ? <ErrorText>{problem}</ErrorText> : null}
      <Button title="Place order" onPress={place} busy={busy} disabled={!quote || (design === 'upload' && t.artwork !== 'none' && !files.length)} />
      {t.requirements ? <Body small muted>Files: {t.requirements}</Body> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 } });
