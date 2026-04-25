import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FlashCard } from '../../src/components/FlashCard';
import { RatingBar } from '../../src/components/RatingBar';
import { useStudyQueue } from '../../src/hooks/useStudyQueue';

export default function StudyScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const { currentCard, cardsSeen, totalCards, done, loading, rate } = useStudyQueue(Number(deckId));
  const [flipped, setFlipped] = useState(false);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6200EE" />
      </View>
    );
  }

  if (done) {
    const passed = cardsSeen;
    return (
      <View style={styles.centered}>
        <Text style={styles.doneEmoji}>🎉</Text>
        <Text style={styles.doneTitle}>Session Complete!</Text>
        <Text style={styles.doneSub}>{totalCards === 0 ? 'No cards due right now.' : `You reviewed ${totalCards} card${totalCards !== 1 ? 's' : ''}.`}</Text>
        <TouchableOpacity style={styles.doneButton} onPress={() => router.back()}>
          <Text style={styles.doneButtonText}>Back to Deck</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(cardsSeen / totalCards) * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>{cardsSeen} / {totalCards}</Text>

      {/* Card */}
      {currentCard && (
        <FlashCard card={currentCard} flipped={flipped} onFlip={() => setFlipped(true)} />
      )}

      {/* Rating — only visible after flip */}
      {flipped && (
        <RatingBar
          onRate={(rating) => {
            setFlipped(false);
            rate(rating);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  progressBar: { height: 4, backgroundColor: '#e0e0e0', marginHorizontal: 16, marginTop: 16, borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: '#6200EE', borderRadius: 2 },
  progressText: { textAlign: 'right', marginRight: 16, marginTop: 6, fontSize: 12, color: '#999' },
  doneEmoji: { fontSize: 56 },
  doneTitle: { fontSize: 24, fontWeight: '700', color: '#1a1a1a' },
  doneSub: { fontSize: 15, color: '#888', textAlign: 'center', paddingHorizontal: 32 },
  doneButton: { marginTop: 16, backgroundColor: '#6200EE', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  doneButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
