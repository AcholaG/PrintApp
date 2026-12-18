// Picking files to upload (artwork, proofs, print files) and adding them to a multipart form.
import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';

export type Picked = DocumentPicker.DocumentPickerAsset;

export async function pickFiles(multiple = true): Promise<Picked[]> {
  const r = await DocumentPicker.getDocumentAsync({ multiple, copyToCacheDirectory: true, type: ['application/pdf', 'image/*', 'application/zip', 'application/postscript', 'application/octet-stream', '*/*'] });
  return r.canceled ? [] : r.assets;
}

/** React Native sends { uri, name, type } as a file part; on web the picker gives a real File. */
export function appendFile(form: FormData, field: string, f: Picked) {
  if (Platform.OS === 'web' && f.file) form.append(field, f.file);
  else form.append(field, { uri: f.uri, name: f.name, type: f.mimeType ?? 'application/octet-stream' } as unknown as Blob);
}
