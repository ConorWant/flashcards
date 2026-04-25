import * as ImagePicker from 'expo-image-picker';
import { IngestSource } from '../claude/generateCards';

export async function pickImage(): Promise<IngestSource | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Photo library permission is required to pick an image.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    base64: true,
    quality: 0.7,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  if (!asset.base64) throw new Error('Could not read image data.');

  const mimeType = asset.mimeType ?? 'image/jpeg';

  return { kind: 'image', base64: asset.base64, mimeType };
}

export async function captureImage(): Promise<IngestSource | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission is required to take a photo.');
  }

  const result = await ImagePicker.launchCameraAsync({
    base64: true,
    quality: 0.7,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  if (!asset.base64) throw new Error('Could not read image data.');

  const mimeType = asset.mimeType ?? 'image/jpeg';

  return { kind: 'image', base64: asset.base64, mimeType };
}
