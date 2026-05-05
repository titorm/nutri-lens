import { NUTRI_LENS_VERSION } from '@nutri-lens/shared';
import { Text, View } from 'react-native';

export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0a0a0a' }}>
      <Text style={{ color: '#ffffff', fontSize: 24, fontWeight: 'bold' }}>nutri-lens</Text>
      <Text style={{ color: '#666666', fontSize: 12, marginTop: 8 }}>v{NUTRI_LENS_VERSION}</Text>
    </View>
  );
}
