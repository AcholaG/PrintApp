import { View } from 'react-native';

import { money } from '@/lib/api';
import { Body, Chip, Field } from './ui';

export type DeliveryOption = { id: string; zone: string; method: string; area: string; feeMinor: number | null; terms: string };
export type DeliveryChoice = { value: string; address: string };
const ZONE: Record<string, string> = { within_town: 'Within town', outside_town: 'Outside town', specified_area: 'Specified area' };
const METHOD: Record<string, string> = { walking: 'On foot', motorbike: 'Motorbike', taxi: 'Taxi', pickup: 'Pickup', lorry: 'Lorry', courier: 'Courier', arranged: 'Arranged' };

/** Collect, or one of the seller's delivery options (flat fee or agreed per order). */
export function DeliveryPicker({ options, currency, choice, onChange }: { options: DeliveryOption[]; currency: string; choice: DeliveryChoice; onChange: (c: DeliveryChoice) => void }) {
  const fee = (o: DeliveryOption) => (o.feeMinor == null ? 'fee agreed' : o.feeMinor === 0 ? 'free' : money(currency, o.feeMinor));
  return (
    <View style={{ gap: 8 }}>
      <Body>Delivery</Body>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Chip label="I’ll collect" on={choice.value === 'collect'} onPress={() => onChange({ ...choice, value: 'collect' })} />
        {options.length ? options.map((o) => <Chip key={o.id} label={`${ZONE[o.zone] ?? o.zone} · ${METHOD[o.method] ?? o.method} · ${o.area} (${fee(o)})`} on={choice.value === `opt:${o.id}`} onPress={() => onChange({ ...choice, value: `opt:${o.id}` })} />)
          : <Chip label="Deliver (cost agreed with the seller)" on={choice.value === 'deliver'} onPress={() => onChange({ ...choice, value: 'deliver' })} />}
      </View>
      {choice.value !== 'collect' ? <Field label="Delivery address" value={choice.address} onChangeText={(address) => onChange({ ...choice, address })} multiline hint="Building, street, town, and a phone number for the rider." /> : null}
    </View>
  );
}

/** The API's delivery fields for an order. */
export const deliveryBody = (c: DeliveryChoice) => ({
  delivery: c.value === 'collect' ? 'collect' : 'deliver',
  deliveryOptionId: c.value.startsWith('opt:') ? c.value.slice(4) : undefined,
  address: c.value === 'collect' ? '' : c.address,
});
