import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Icon, Row, Tag, TabScreen, type IconName } from '@/components/ui';
import { Brand, KindTone } from '@/constants/brand';
import { IS_DEMO, SERVER, serverUrl } from '@/lib/config';
import { useSession } from '@/lib/session';

const ICON: Record<string, IconName> = { individual: 'account-outline', corporate: 'office-building-outline', printer: 'printer-outline', supplier: 'package-variant-closed' };

export default function Account() {
  const { me, signOut } = useSession();
  if (!me) return null;
  const tone = KindTone[me.org.kind];
  const web = (path: string) => () => WebBrowser.openBrowserAsync(serverUrl(path)!);
  return (
    <TabScreen title="Account">
      <Card>
        <Row>
          <View style={[styles.icon, { backgroundColor: tone.soft }]}><Icon name={ICON[me.org.kind]} size={26} color={tone.tone} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{me.org.name}</Text>
            <Body small muted>{me.user.name} · {me.user.email}</Body>
          </View>
        </Row>
        <Row><Tag label={me.org.kindLabel} tone={tone.tone} soft={tone.soft} />{me.org.verified ? <Tag label="Verified" tone={Brand.success} soft="#dcf5e8" /> : null}</Row>
        {!me.user.emailVerified ? <Body small muted>Confirm your email address (check your inbox) to post, bid and order.</Body> : null}
      </Card>
      <Button title="Messages" kind="secondary" icon="message-outline" onPress={() => router.push('/messages')} />
      <Button title="Open my workspace on the website" kind="secondary" icon="open-in-new" onPress={web('/workspace')} />
      {me.org.kind !== 'individual' ? <Button title="View my public profile" kind="secondary" icon="card-account-details-outline" onPress={web(`/companies/${me.org.slug}`)} /> : null}
      <Row style={{ gap: 16 }}>
        <Text style={styles.link} onPress={web('/terms')}>Terms of use</Text>
        <Text style={styles.link} onPress={web('/privacy')}>Privacy policy</Text>
      </Row>
      <Button title="Sign out" kind="danger" icon="logout" onPress={signOut} />
      <Body small muted>{IS_DEMO ? 'Demo server (fictional data): ' : 'Server: '}{SERVER.replace('https://', '')}</Body>
    </TabScreen>
  );
}
const styles = StyleSheet.create({
  icon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 18, fontWeight: '800', color: Brand.ink },
  link: { color: Brand.primary, textDecorationLine: 'underline' },
});
