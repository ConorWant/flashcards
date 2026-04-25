import { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_CARDS, CREATE_CARDS_INDEX, CREATE_DECKS, CREATE_SESSIONS } from './schema';

const MIGRATIONS: ((db: SQLiteDatabase) => Promise<void>)[] = [
  async (db) => {
    await db.execAsync('PRAGMA journal_mode=WAL;');
    await db.execAsync(CREATE_DECKS);
    await db.execAsync(CREATE_CARDS);
    await db.execAsync(CREATE_CARDS_INDEX);
    await db.execAsync(CREATE_SESSIONS);
  },
];

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  const currentVersion = result?.user_version ?? 0;

  for (let i = currentVersion; i < MIGRATIONS.length; i++) {
    await MIGRATIONS[i](db);
    await db.execAsync(`PRAGMA user_version = ${i + 1};`);
  }
}
