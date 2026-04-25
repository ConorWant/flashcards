import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { IngestSource } from '../claude/generateCards';

const MAX_PDF_BYTES = 24 * 1024 * 1024; // 24 MB pre-encoding limit

export async function pickPdf(): Promise<IngestSource | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', '*/*'],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const { uri, name } = result.assets[0];

  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists && 'size' in info && info.size > MAX_PDF_BYTES) {
    throw new Error(`"${name}" is too large (max ~24 MB). Try splitting the PDF first.`);
  }

  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });

  return { kind: 'pdf', base64 };
}
