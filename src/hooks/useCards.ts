import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Card, getCardCount, getCardsByDeck, getDueCount } from '../db/cards';

export function useCards(deckId: number) {
  const db = useSQLiteContext();
  const [cards, setCards] = useState<Card[]>([]);
  const [cardCount, setCardCount] = useState(0);
  const [dueCount, setDueCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [rows, count, due] = await Promise.all([
        getCardsByDeck(db, deckId),
        getCardCount(db, deckId),
        getDueCount(db, deckId),
      ]);
      setCards(rows);
      setCardCount(count);
      setDueCount(due);
    } finally {
      setLoading(false);
    }
  }, [db, deckId]);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  return { cards, cardCount, dueCount, loading, refresh };
}
