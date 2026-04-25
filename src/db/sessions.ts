import { SQLiteDatabase } from 'expo-sqlite';

export interface StudySession {
  id: number;
  deck_id: number;
  started_at: number;
  ended_at: number | null;
  cards_seen: number;
  cards_passed: number;
}

export async function startSession(db: SQLiteDatabase, deckId: number): Promise<number> {
  const result = await db.runAsync('INSERT INTO study_sessions (deck_id) VALUES (?);', [deckId]);
  return result.lastInsertRowId;
}

export async function endSession(
  db: SQLiteDatabase,
  sessionId: number,
  cardsSeen: number,
  cardsPassed: number
): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  await db.runAsync(
    'UPDATE study_sessions SET ended_at = ?, cards_seen = ?, cards_passed = ? WHERE id = ?;',
    [now, cardsSeen, cardsPassed, sessionId]
  );
}
