import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Deck, getDecks } from '../db/decks';

export function useDecks() {
  const db = useSQLiteContext();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getDecks(db);
      setDecks(rows);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  return { decks, loading, refresh };
}
