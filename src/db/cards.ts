import { SQLiteDatabase } from 'expo-sqlite';

export interface Card {
  id: number;
  deck_id: number;
  type: 'qa' | 'fitb';
  front: string;
  back: string;
  ease_factor: number;
  interval: number;
  repetitions: number;
  next_review: number;
  created_at: number;
}

export interface NewCard {
  type: 'qa' | 'fitb';
  front: string;
  back: string;
}

export async function getCardsByDeck(db: SQLiteDatabase, deckId: number): Promise<Card[]> {
  return db.getAllAsync<Card>('SELECT * FROM cards WHERE deck_id = ? ORDER BY created_at ASC;', [deckId]);
}

export async function getDueCards(db: SQLiteDatabase, deckId: number): Promise<Card[]> {
  const now = Math.floor(Date.now() / 1000);
  return db.getAllAsync<Card>(
    'SELECT * FROM cards WHERE deck_id = ? AND next_review <= ? ORDER BY next_review ASC;',
    [deckId, now]
  );
}

export async function getCardCount(db: SQLiteDatabase, deckId: number): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM cards WHERE deck_id = ?;',
    [deckId]
  );
  return result?.count ?? 0;
}

export async function getDueCount(db: SQLiteDatabase, deckId: number): Promise<number> {
  const now = Math.floor(Date.now() / 1000);
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM cards WHERE deck_id = ? AND next_review <= ?;',
    [deckId, now]
  );
  return result?.count ?? 0;
}

export async function insertCards(db: SQLiteDatabase, deckId: number, cards: NewCard[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const card of cards) {
      await db.runAsync(
        'INSERT INTO cards (deck_id, type, front, back) VALUES (?, ?, ?, ?);',
        [deckId, card.type, card.front, card.back]
      );
    }
  });
}

export async function updateCardSM2(
  db: SQLiteDatabase,
  cardId: number,
  easeFactor: number,
  interval: number,
  repetitions: number,
  nextReview: number
): Promise<void> {
  await db.runAsync(
    'UPDATE cards SET ease_factor = ?, interval = ?, repetitions = ?, next_review = ? WHERE id = ?;',
    [easeFactor, interval, repetitions, nextReview, cardId]
  );
}

export async function deleteCard(db: SQLiteDatabase, cardId: number): Promise<void> {
  await db.runAsync('DELETE FROM cards WHERE id = ?;', [cardId]);
}
