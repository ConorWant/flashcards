import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { PaperProvider } from 'react-native-paper';
import { migrateDatabase } from '../src/db/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="flashcards.db" onInit={migrateDatabase}>
      <PaperProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Flashcards', headerLargeTitle: true }} />
          <Stack.Screen name="deck/[id]" options={{ title: '' }} />
          <Stack.Screen name="study/[deckId]" options={{ title: 'Study', headerBackTitle: 'Back', presentation: 'modal' }} />
          <Stack.Screen name="generate/[deckId]" options={{ title: 'Add Notes', presentation: 'modal' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        </Stack>
      </PaperProvider>
    </SQLiteProvider>
  );
}
