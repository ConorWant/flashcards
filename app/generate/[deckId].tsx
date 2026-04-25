import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { IngestSource, generateCards } from '../../src/claude/generateCards';
import { FileTypeButton } from '../../src/components/FileTypeButton';
import { NewCard, insertCards } from '../../src/db/cards';
import { captureImage, pickImage } from '../../src/ingest/pickImage';
import { pickDocx } from '../../src/ingest/pickDocx';
import { pickPdf } from '../../src/ingest/pickPdf';
import { pickText } from '../../src/ingest/pickText';

type Step = 'input' | 'generating' | 'preview';

export default function GenerateScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const db = useSQLiteContext();

  const [step, setStep] = useState<Step>('input');
  const [pastedText, setPastedText] = useState('');
  const [generatedCards, setGeneratedCards] = useState<NewCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function runGeneration(source: IngestSource) {
    setError(null);
    setStep('generating');
    try {
      const cards = await generateCards(source);
      setGeneratedCards(cards);
      setStep('preview');
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong.');
      setStep('input');
    }
  }

  async function handlePaste() {
    if (!pastedText.trim()) {
      Alert.alert('Empty', 'Please type or paste your notes first.');
      return;
    }
    await runGeneration({ kind: 'text', content: pastedText });
  }

  async function handlePick(picker: () => Promise<IngestSource | null>) {
    try {
      const source = await picker();
      if (!source) return;
      await runGeneration(source);
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not load file.');
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await insertCards(db, Number(deckId), generatedCards);
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not save cards.');
    } finally {
      setSaving(false);
    }
  }

  function removeCard(index: number) {
    setGeneratedCards((prev) => prev.filter((_, i) => i !== index));
  }

  if (step === 'generating') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6200EE" />
        <Text style={styles.generatingText}>Generating flashcards…</Text>
        <Text style={styles.generatingSub}>This usually takes 10–30 seconds</Text>
      </View>
    );
  }

  if (step === 'preview') {
    return (
      <View style={styles.container}>
        <View style={styles.previewHeader}>
          <Text style={styles.previewTitle}>{generatedCards.length} cards generated</Text>
          <Text style={styles.previewSub}>Review and remove any you don't want, then save.</Text>
        </View>

        <FlatList
          data={generatedCards}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.previewList}
          renderItem={({ item, index }) => (
            <View style={styles.previewCard}>
              <View style={styles.previewCardContent}>
                <Text style={styles.previewType}>{item.type === 'fitb' ? 'Fill-in-blank' : 'Q&A'}</Text>
                <Text style={styles.previewFront}>{item.front}</Text>
                <Text style={styles.previewBack}>→ {item.back}</Text>
              </View>
              <TouchableOpacity onPress={() => removeCard(index)} style={styles.removeBtn}>
                <Ionicons name="close-circle" size={22} color="#ccc" />
              </TouchableOpacity>
            </View>
          )}
          ListFooterComponent={<View style={{ height: 100 }} />}
        />

        <View style={styles.previewFooter}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep('input')}>
            <Text style={styles.backBtnText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.saveBtn, (saving || generatedCards.length === 0) && styles.disabled]}
            onPress={handleSave}
            disabled={saving || generatedCards.length === 0}
          >
            {saving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.saveBtnText}>Save {generatedCards.length} Cards</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.inputContent}>
        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color="#EF5350" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Text style={styles.sectionLabel}>Paste notes directly</Text>
        <TextInput
          style={styles.textInput}
          value={pastedText}
          onChangeText={setPastedText}
          placeholder="Paste or type your revision notes here…"
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity style={styles.generateBtn} onPress={handlePaste}>
          <Ionicons name="sparkles" size={18} color="#fff" />
          <Text style={styles.generateBtnText}>Generate from Text</Text>
        </TouchableOpacity>

        <Text style={styles.sectionLabel}>Or pick a file</Text>
        <View style={styles.fileGrid}>
          <FileTypeButton icon="document-text-outline" label="Text file" onPress={() => handlePick(pickText)} />
          <FileTypeButton icon="document-outline" label="PDF" onPress={() => handlePick(pickPdf)} />
          <FileTypeButton icon="image-outline" label="Photo" onPress={() => handlePick(pickImage)} />
          <FileTypeButton icon="camera-outline" label="Camera" onPress={() => handlePick(captureImage)} />
          <FileTypeButton icon="document-attach-outline" label="Word doc" onPress={() => handlePick(pickDocx)} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  generatingText: { fontSize: 18, fontWeight: '600', color: '#1a1a1a', marginTop: 8 },
  generatingSub: { fontSize: 14, color: '#999' },
  inputContent: { padding: 16, gap: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#666', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 8 },
  textInput: { backgroundColor: '#fff', borderRadius: 12, padding: 14, minHeight: 140, fontSize: 15, borderWidth: 1, borderColor: '#e0e0e0' },
  generateBtn: { backgroundColor: '#6200EE', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  generateBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  fileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  errorBox: { backgroundColor: '#FFEBEE', borderRadius: 10, padding: 12, flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  errorText: { flex: 1, color: '#C62828', fontSize: 14, lineHeight: 20 },
  previewHeader: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  previewTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },
  previewSub: { fontSize: 13, color: '#888', marginTop: 4 },
  previewList: { padding: 12 },
  previewCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, marginBottom: 8, padding: 12, alignItems: 'flex-start' },
  previewCardContent: { flex: 1 },
  previewType: { fontSize: 10, textTransform: 'uppercase', color: '#aaa', letterSpacing: 0.5, marginBottom: 4 },
  previewFront: { fontSize: 14, fontWeight: '500', color: '#333' },
  previewBack: { fontSize: 13, color: '#6200EE', marginTop: 4 },
  removeBtn: { padding: 4 },
  previewFooter: { flexDirection: 'row', gap: 10, padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  backBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#e0e0e0', alignItems: 'center' },
  backBtnText: { color: '#666', fontWeight: '600' },
  saveBtn: { flex: 2, backgroundColor: '#6200EE', padding: 14, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  disabled: { opacity: 0.5 },
});
