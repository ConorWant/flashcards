import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { IngestSource } from '../claude/generateCards';

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function pickDocx(): Promise<IngestSource | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      '*/*',
    ],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const uri = result.assets[0].uri;
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });

  try {
    const mammoth = require('mammoth');
    const arrayBuffer = base64ToArrayBuffer(base64);
    const { value: text } = await mammoth.extractRawText({ arrayBuffer });
    if (!text.trim()) throw new Error('Document appears to be empty or could not be read.');
    return { kind: 'text_extracted', content: text };
  } catch (err: any) {
    if (err.message?.includes('empty') || err.message?.includes('read')) throw err;
    // mammoth failed (likely a polyfill issue) — send raw to Claude as base64 text
    const rawText = atob(base64);
    return { kind: 'text', content: rawText };
  }
}
