import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { IngestSource } from '../claude/generateCards';

export async function pickText(): Promise<IngestSource | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['text/plain', 'text/markdown', '*/*'],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const uri = result.assets[0].uri;
  const content = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.UTF8 });

  return { kind: 'text', content };
}
