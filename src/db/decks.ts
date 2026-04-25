import { SQLiteDatabase } from 'expo-sqlite';

export interface Deck {
  id: number;
  name: string;
  created_at: number;
}

export async function getDecks(db: SQLiteDatabase): Promise<Deck[]> {
  return db.getAllAsync<Deck>('SELECT * FROM decks ORDER BY created_at DESC;');
}

export async function getDeck(db: SQLiteDatabase, id: number): Promise<Deck | null> {
  return db.getFirstAsync<Deck>('SELECT * FROM decks WHERE id = ?;', [id]);
}

export async function createDeck(db: SQLiteDatabase, name: string): Promise<number> {
  const result = await db.runAsync('INSERT INTO decks (name) VALUES (?);', [name]);
  return result.lastInsertRowId;
}

export async function renameDeck(db: SQLiteDatabase, id: number, name: string): Promise<void> {
  await db.runAsync('UPDATE decks SET name = ? WHERE id = ?;', [name, id]);
}

export async function deleteDeck(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM decks WHERE id = ?;', [id]);
}
