import Anthropic from '@anthropic-ai/sdk';
import * as SecureStore from 'expo-secure-store';

export const API_KEY_STORAGE_KEY = 'anthropic_api_key';

export async function getApiKey(): Promise<string | null> {
  return SecureStore.getItemAsync(API_KEY_STORAGE_KEY);
}

export async function saveApiKey(key: string): Promise<void> {
  await SecureStore.setItemAsync(API_KEY_STORAGE_KEY, key);
}

export async function deleteApiKey(): Promise<void> {
  await SecureStore.deleteItemAsync(API_KEY_STORAGE_KEY);
}

export async function createClient(): Promise<Anthropic> {
  const apiKey = await getApiKey();
  if (!apiKey) {
    throw new Error('No API key set. Please add your Anthropic API key in Settings.');
  }
  return new Anthropic({ apiKey });
}
