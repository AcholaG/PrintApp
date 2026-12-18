import { StyleSheet, View } from 'react-native';

import { Brand } from '@/constants/brand';

/** The Printopia mark (same as the website): a "P" whose bowl holds an ink dot. Drawn with Views, no SVG library. */
export function LogoMark({ size = 56 }: { size?: number }) {
  const u = size / 32;
  return (
    <View style={{ width: size, height: size, borderRadius: 8 * u, backgroundColor: Brand.primary }} accessibilityLabel="Printopia">
      <View style={{ position: 'absolute', left: 9.2 * u, top: 6.3 * u, width: 4.2 * u, height: 18.7 * u, borderRadius: 2.1 * u, backgroundColor: '#fff' }} />
      <View style={[styles.ring, { left: (17.6 - 7.4) * u, top: (13.6 - 7.4) * u, width: 14.8 * u, height: 14.8 * u, borderRadius: 7.4 * u, borderWidth: 4.2 * u }]} />
      <View style={{ position: 'absolute', left: (17.6 - 1.5) * u, top: (13.6 - 1.5) * u, width: 3 * u, height: 3 * u, borderRadius: 1.5 * u, backgroundColor: Brand.dot }} />
    </View>
  );
}
const styles = StyleSheet.create({ ring: { position: 'absolute', borderColor: '#fff' } });
