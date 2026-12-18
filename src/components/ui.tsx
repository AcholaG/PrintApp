// Small set of Printopia UI pieces for the app (plain React Native, the website's colours).
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { Brand } from '@/constants/brand';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export const Icon = ({ name, size = 20, color = Brand.ink }: { name: IconName; size?: number; color?: string }) => <MaterialCommunityIcons name={name} size={size} color={color} />;

export function Screen({ children, refreshing, onRefresh, padded = true }: { children: ReactNode; refreshing?: boolean; onRefresh?: () => void; padded?: boolean }) {
  return (
    <ScrollView style={s.screen} contentContainerStyle={padded ? s.padded : undefined} keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={Brand.primary} /> : undefined}>
      {children}
    </ScrollView>
  );
}

export const Title = ({ children }: { children: ReactNode }) => <Text style={s.title}>{children}</Text>;
export const Heading = ({ children }: { children: ReactNode }) => <Text style={s.heading}>{children}</Text>;
export const Body = ({ children, muted, small }: { children: ReactNode; muted?: boolean; small?: boolean }) => <Text style={[s.body, muted && s.muted, small && s.small]}>{children}</Text>;

export const Card = ({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) =>
  onPress ? <Pressable onPress={onPress} style={({ pressed }) => [s.card, style, pressed && s.pressed]}>{children}</Pressable> : <View style={[s.card, style]}>{children}</View>;

export function Button({ title, onPress, kind = 'primary', busy, disabled, icon }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; busy?: boolean; disabled?: boolean; icon?: IconName }) {
  const color = kind === 'primary' ? '#fff' : kind === 'danger' ? Brand.danger : Brand.primary;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={busy || disabled}
      style={({ pressed }) => [s.button, kind === 'primary' ? s.buttonPrimary : s.buttonSecondary, kind === 'danger' && { borderColor: Brand.danger }, (busy || disabled) && s.disabled, pressed && s.pressed]}>
      {busy ? <ActivityIndicator color={color} /> : <>{icon ? <Icon name={icon} size={18} color={color} /> : null}<Text style={[s.buttonText, { color }]}>{title}</Text></>}
    </Pressable>
  );
}

export function Field({ label, error, hint, ...input }: { label: string; error?: string; hint?: string } & TextInputProps) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#98a3b3" {...input} style={[s.input, input.multiline && s.multiline, !!error && s.inputError]} accessibilityLabel={label} />
      {error ? <Text style={s.error}>{error}</Text> : hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export const ErrorText = ({ children }: { children?: ReactNode }) => (children ? <View style={s.errorBox}><Icon name="alert-circle-outline" size={18} color={Brand.danger} /><Text style={[s.body, { color: Brand.danger, flex: 1 }]}>{children}</Text></View> : null);
export const Loading = () => <View style={s.center}><ActivityIndicator color={Brand.primary} size="large" /></View>;
export const Empty = ({ icon = 'tray', children }: { icon?: IconName; children: ReactNode }) => <View style={s.empty}><Icon name={icon} size={36} color={Brand.muted} /><Text style={[s.body, s.muted, { textAlign: 'center' }]}>{children}</Text></View>;

export function Chip({ label, on, onPress, tone = Brand.primary }: { label: string; on?: boolean; onPress?: () => void; tone?: string }) {
  return <Pressable onPress={onPress} style={[s.chip, on && { backgroundColor: tone, borderColor: tone }]}><Text style={[s.chipText, on && { color: '#fff' }]}>{label}</Text></Pressable>;
}
export const Tag = ({ label, tone = Brand.primary, soft = Brand.soft }: { label: string; tone?: string; soft?: string }) => <View style={[s.tag, { backgroundColor: soft }]}><Text style={[s.tagText, { color: tone }]}>{label}</Text></View>;
export const Row = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.row, style]}>{children}</View>;
export const Line = ({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) => (
  <View style={s.line}><Text style={[s.body, s.muted, { flex: 1 }]}>{label}</Text><Text style={[s.body, strong && { fontWeight: '700' }]}>{value}</Text></View>
);

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.background },
  padded: { padding: 16, gap: 12, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', color: Brand.ink, letterSpacing: -0.5 },
  heading: { fontSize: 18, fontWeight: '700', color: Brand.ink },
  body: { fontSize: 15, lineHeight: 21, color: Brand.ink },
  muted: { color: Brand.muted },
  small: { fontSize: 13, lineHeight: 18 },
  card: { backgroundColor: Brand.surface, borderRadius: 14, borderWidth: 1, borderColor: Brand.line, padding: 14, gap: 6 },
  pressed: { opacity: 0.75 },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  buttonPrimary: { backgroundColor: Brand.primary },
  buttonSecondary: { backgroundColor: Brand.surface, borderWidth: 1.5, borderColor: Brand.primary },
  buttonText: { fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  field: { gap: 5 },
  label: { fontSize: 14, fontWeight: '700', color: Brand.ink },
  input: { minHeight: 48, borderWidth: 1, borderColor: Brand.line, borderRadius: 11, paddingHorizontal: 12, fontSize: 16, backgroundColor: Brand.surface, color: Brand.ink },
  multiline: { minHeight: 96, paddingTop: 12, textAlignVertical: 'top' },
  inputError: { borderColor: Brand.danger },
  error: { color: Brand.danger, fontSize: 13 },
  hint: { color: Brand.muted, fontSize: 13 },
  errorBox: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: '#fdecea', borderRadius: 10, padding: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  empty: { alignItems: 'center', gap: 8, padding: 28 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: Brand.line, backgroundColor: Brand.surface },
  chipText: { fontSize: 13, fontWeight: '600', color: Brand.ink },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tagText: { fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  line: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
});

/** A tab's screen: safe area at the top (tabs have no header) and a large title. */
export function TabScreen({ title, children, refreshing, onRefresh, right }: { title: string; children: ReactNode; refreshing?: boolean; onRefresh?: () => void; right?: ReactNode }) {
  return (
    <SafeAreaView edges={['top']} style={s.screen}>
      <Screen refreshing={refreshing} onRefresh={onRefresh}>
        <View style={[s.row, { justifyContent: 'space-between' }]}><Title>{title}</Title>{right}</View>
        {children}
      </Screen>
    </SafeAreaView>
  );
}
