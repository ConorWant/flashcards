import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useEffect } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { deleteCard } from '../../src/db/cards';
import { deleteDeck, renameDeck } from '../../src/db/decks';
import { useCards } from '../../src/hooks/useCards';

export default function DeckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const deckId = Number(id);
  const db = useSQLiteContext();
  const navigation = useNavigation();
  const { cards, cardCount, dueCount, loading, refresh } = useCards(deckId);

  const deckName = cards[0] ? undefined : undefined; // loaded separately below
  const [name, setName] = React.useState('Deck');

  useEffect(() => {
    db.getFirstAsync<{ name: string }>('SELECT name FROM decks WHERE id = ?;', [deckId]).then((d) => {
      if (d) {
        setName(d.name);
        navigation.setOptions({ title: d.name });
      }
    });
  }, [deckId]);

  function handleRename() {
    Alert.prompt('Rename Deck', 'New name:', async (newName) => {
      if (!newName?.trim()) return;
      await renameDeck(db, deckId, newName.trim());
      setName(newName.trim());
      navigation.setOptions({ title: newName.trim() });
    }, 'plain-text', name);
  }

  function handleDeleteDeck() {
    Alert.alert('Delete Deck', `Delete "${name}" and all its cards? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteDeck(db, deckId);
          router.back();
        },
      },
    ]);
  }

  function handleDeleteCard(cardId: number) {
    Alert.alert('Delete Card', 'Remove this card from the deck?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteCard(db, cardId);
          refresh();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      {/* Stats bar */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{cardCount}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, dueCount > 0 && styles.dueNum]}>{dueCount}</Text>
          <Text style={styles.statLabel}>Due</Text>
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.studyButton, cardCount === 0 && styles.disabled]}
          disabled={cardCount === 0}
          onPress={() => router.push({ pathname: '/study/[deckId]', params: { deckId } })}
        >
          <Ionicons name="play" size={18} color="#fff" />
          <Text style={styles.studyButtonText}>
            {dueCount > 0 ? `Study (${dueCount} due)` : 'Study All'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.addButton]}
          onPress={() => router.push({ pathname: '/generate/[deckId]', params: { deckId } })}
        >
          <Ionicons name="add-circle-outline" size={18} color="#6200EE" />
          <Text style={styles.addButtonText}>Add Notes</Text>
        </TouchableOpacity>
      </View>

      {/* Card list */}
      <FlatList
        data={cards}
        keyExtractor={(c) => String(c.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No cards yet. Tap "Add Notes" to generate some.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.cardItem}>
            <View style={styles.cardContent}>
              <Text style={styles.cardType}>{item.type === 'fitb' ? 'Fill-in-blank' : 'Q&A'}</Text>
              <Text style={styles.cardFront} numberOfLines={2}>{item.front}</Text>
              <Text style={styles.cardBack} numberOfLines={1}>→ {item.back}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDeleteCard(item.id)} style={styles.deleteCardBtn}>
              <Ionicons name="trash-outline" size={18} color="#ccc" />
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Deck management */}
      <View style={styles.mgmt}>
        <TouchableOpacity style={styles.mgmtBtn} onPress={handleRename}>
          <Ionicons name="pencil-outline" size={16} color="#6200EE" />
          <Text style={styles.mgmtBtnText}>Rename</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.mgmtBtn} onPress={handleDeleteDeck}>
          <Ionicons name="trash-outline" size={16} color="#EF5350" />
          <Text style={[styles.mgmtBtnText, { color: '#EF5350' }]}>Delete Deck</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  statsRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 20, gap: 32 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 28, fontWeight: '700', color: '#1a1a1a' },
  dueNum: { color: '#6200EE' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10, padding: 16 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 12 },
  studyButton: { backgroundColor: '#6200EE' },
  studyButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  addButton: { backgroundColor: '#F3E5FF', borderWidth: 1, borderColor: '#E1BEE7' },
  addButtonText: { color: '#6200EE', fontWeight: '600', fontSize: 15 },
  disabled: { opacity: 0.4 },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  empty: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#aaa', textAlign: 'center', fontSize: 14 },
  cardItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, marginBottom: 6, padding: 12 },
  cardContent: { flex: 1 },
  cardType: { fontSize: 10, textTransform: 'uppercase', color: '#aaa', letterSpacing: 0.5, marginBottom: 4 },
  cardFront: { fontSize: 14, fontWeight: '500', color: '#333' },
  cardBack: { fontSize: 13, color: '#888', marginTop: 2 },
  deleteCardBtn: { padding: 8 },
  mgmt: { flexDirection: 'row', justifyContent: 'center', gap: 24, padding: 16, borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: '#fff' },
  mgmtBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8 },
  mgmtBtnText: { fontSize: 14, color: '#6200EE', fontWeight: '500' },
});
