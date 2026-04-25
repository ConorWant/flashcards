import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DeckListItem } from '../src/components/DeckListItem';
import { getCardCount, getDueCount } from '../src/db/cards';
import { createDeck } from '../src/db/decks';
import { useDecks } from '../src/hooks/useDecks';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const { decks, loading, refresh } = useDecks();
  const [deckMeta, setDeckMeta] = useState<Record<number, { count: number; due: number }>>({});

  // Load card counts whenever decks change
  React.useEffect(() => {
    if (decks.length === 0) return;
    Promise.all(
      decks.map(async (deck) => {
        const [count, due] = await Promise.all([
          getCardCount(db, deck.id),
          getDueCount(db, deck.id),
        ]);
        return { id: deck.id, count, due };
      })
    ).then((results) => {
      const meta: Record<number, { count: number; due: number }> = {};
      for (const r of results) meta[r.id] = { count: r.count, due: r.due };
      setDeckMeta(meta);
    });
  }, [decks, db]);

  function handleNewDeck() {
    Alert.prompt(
      'New Deck',
      'Enter a name for your new deck:',
      async (name) => {
        if (!name?.trim()) return;
        await createDeck(db, name.trim());
        refresh();
      },
      'plain-text'
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={decks}
        keyExtractor={(d) => String(d.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="layers-outline" size={64} color="#ddd" />
              <Text style={styles.emptyTitle}>No decks yet</Text>
              <Text style={styles.emptySub}>Tap + to create your first deck</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <DeckListItem
            deck={item}
            cardCount={deckMeta[item.id]?.count}
            dueCount={deckMeta[item.id]?.due}
          />
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={handleNewDeck}>
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.settingsButton}
        onPress={() => router.push('/settings')}
      >
        <Ionicons name="settings-outline" size={22} color="#666" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  list: { paddingTop: 12, paddingBottom: 100 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#999' },
  emptySub: { fontSize: 14, color: '#bbb' },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6200EE',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6200EE',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  settingsButton: {
    position: 'absolute',
    top: 16,
    right: 20,
    padding: 8,
  },
});
