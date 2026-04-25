import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Deck } from '../db/decks';

interface Props {
  deck: Deck;
  cardCount?: number;
  dueCount?: number;
}

export function DeckListItem({ deck, cardCount = 0, dueCount = 0 }: Props) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => router.push({ pathname: '/deck/[id]', params: { id: deck.id } })}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="layers-outline" size={24} color="#6200EE" />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{deck.name}</Text>
        <Text style={styles.meta}>{cardCount} cards{dueCount > 0 ? ` · ${dueCount} due` : ''}</Text>
      </View>
      {dueCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{dueCount}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={18} color="#ccc" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F3E5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#1a1a1a' },
  meta: { fontSize: 13, color: '#999', marginTop: 2 },
  badge: {
    backgroundColor: '#6200EE',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 8,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
