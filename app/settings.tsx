import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_KEY_STORAGE_KEY } from '../src/claude/client';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(API_KEY_STORAGE_KEY).then((key) => {
      if (key) setApiKey(key);
    });
  }, []);

  async function handleSave() {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter your Anthropic API key.');
      return;
    }
    await SecureStore.setItemAsync(API_KEY_STORAGE_KEY, trimmed);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      router.back();
    }, 800);
  }

  async function handleDelete() {
    Alert.alert('Remove API Key', 'Are you sure you want to remove your API key?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await SecureStore.deleteItemAsync(API_KEY_STORAGE_KEY);
          setApiKey('');
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Anthropic API Key</Text>
        <Text style={styles.description}>
          Your API key is stored securely on this device and never sent anywhere except directly to Anthropic.
          Get your key at{' '}
          <Text style={styles.link}>console.anthropic.com</Text>
        </Text>

        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="sk-ant-..."
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity style={[styles.saveButton, saved && styles.savedButton]} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{saved ? 'Saved!' : 'Save API Key'}</Text>
        </TouchableOpacity>

        {apiKey.length > 0 && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>Remove Key</Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  content: { padding: 24, gap: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#1a1a1a' },
  description: { fontSize: 14, color: '#666', lineHeight: 20 },
  link: { color: '#6200EE' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontFamily: 'monospace',
  },
  saveButton: {
    backgroundColor: '#6200EE',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  savedButton: { backgroundColor: '#43A047' },
  saveButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  deleteButton: { alignItems: 'center', padding: 12 },
  deleteButtonText: { color: '#EF5350', fontSize: 14 },
});
