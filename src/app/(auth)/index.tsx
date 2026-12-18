import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoMark } from '@/components/logo';
import { Body, Button } from '@/components/ui';
import { Brand } from '@/constants/brand';
import { IS_DEMO } from '@/lib/config';

/** First screen when signed out. */
export default function Welcome() {
  return (
    <SafeAreaView style={styles.wrap}>
      <View style={styles.top}>
        <LogoMark size={72} />
        <Text style={styles.brand}>Printopia</Text>
        <Text style={styles.tagline}>The business of print, connected.</Text>
        <Body muted>Find printers and suppliers, order printing at clear prices, post print jobs and tenders, and track every order, across Kenya and East Africa.</Body>
      </View>
      <View style={styles.actions}>
        <Button title="Create a free account" onPress={() => router.push('/sign-up')} />
        <Button title="Sign in" kind="secondary" onPress={() => router.push('/sign-in')} />
        {IS_DEMO ? <Body small muted>Demo server: profiles, prices and opportunities are fictional.</Body> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 24, justifyContent: 'space-between', backgroundColor: Brand.background },
  top: { gap: 12, marginTop: 40 },
  brand: { fontSize: 36, fontWeight: '800', color: Brand.ink, letterSpacing: -1 },
  tagline: { fontSize: 20, fontWeight: '700', color: Brand.primaryDark },
  actions: { gap: 12 },
});
