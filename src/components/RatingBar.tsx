import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
  onRate: (rating: number) => void;
}

const RATINGS = [
  { value: 0, label: 'Blank', color: '#EF5350' },
  { value: 1, label: 'Wrong', color: '#FF7043' },
  { value: 2, label: 'Hard', color: '#FFA726' },
  { value: 3, label: 'OK', color: '#FFCA28' },
  { value: 4, label: 'Good', color: '#66BB6A' },
  { value: 5, label: 'Easy', color: '#26A69A' },
];

export function RatingBar({ onRate }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>How well did you know it?</Text>
      <View style={styles.row}>
        {RATINGS.map(({ value, label, color }) => (
          <TouchableOpacity
            key={value}
            style={[styles.button, { backgroundColor: color }]}
            onPress={() => onRate(value)}
          >
            <Text style={styles.buttonLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  label: { textAlign: 'center', fontSize: 13, color: '#666', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 6 },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonLabel: { fontSize: 11, fontWeight: '600', color: '#fff' },
});
