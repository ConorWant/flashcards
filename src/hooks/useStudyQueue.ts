import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Card, getDueCards, updateCardSM2 } from '../db/cards';
import { endSession, startSession } from '../db/sessions';
import { applyRating } from '../sm2/algorithm';

export function useStudyQueue(deckId: number) {
  const db = useSQLiteContext();
  const [queue, setQueue] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [cardsSeen, setCardsSeen] = useState(0);
  const [cardsPassed, setCardsPassed] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const cards = await getDueCards(db, deckId);
      const id = await startSession(db, deckId);
      if (mounted) {
        setQueue(cards);
        setSessionId(id);
        setLoading(false);
        if (cards.length === 0) setDone(true);
      }
    })();
    return () => { mounted = false; };
  }, [db, deckId]);

  const rate = useCallback(
    async (rating: number) => {
      const card = queue[currentIndex];
      if (!card) return;

      const update = applyRating(card, rating);
      await updateCardSM2(db, card.id, update.ease_factor, update.interval, update.repetitions, update.next_review);

      const seen = cardsSeen + 1;
      const passed = rating >= 3 ? cardsPassed + 1 : cardsPassed;
      setCardsSeen(seen);
      setCardsPassed(passed);

      const nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        if (sessionId) await endSession(db, sessionId, seen, passed);
        setDone(true);
      } else {
        setCurrentIndex(nextIndex);
      }
    },
    [queue, currentIndex, cardsSeen, cardsPassed, sessionId, db]
  );

  const currentCard = queue[currentIndex] ?? null;

  return { currentCard, cardsSeen, cardsPassed, totalCards: queue.length, done, loading, rate };
}
