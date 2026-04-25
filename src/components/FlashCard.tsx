import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Card } from '../db/cards';

interface Props {
  card: Card;
  flipped: boolean;
  onFlip: () => void;
}

export function FlashCard({ card, flipped, onFlip }: Props) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withTiming(flipped ? 1 : 0, { duration: 300 });
  }, [flipped]);

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(rotation.value, [0, 0.5, 1], [0, 90, 90])}deg` }],
    opacity: interpolate(rotation.value, [0, 0.49, 0.5, 1], [1, 1, 0, 0]),
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(rotation.value, [0, 0.5, 1], [270, 270, 360])}deg` }],
    opacity: interpolate(rotation.value, [0, 0.49, 0.5, 1], [0, 0, 1, 1]),
  }));

  const frontText = card.type === 'fitb'
    ? card.front.replace('___', '______')
    : card.front;

  return (
    <TouchableOpacity onPress={onFlip} activeOpacity={0.9} style={styles.container}>
      <View style={styles.cardWrapper}>
        <Animated.View style={[styles.card, styles.front, frontStyle]}>
          <Text style={styles.typeLabel}>{card.type === 'fitb' ? 'Fill in the blank' : 'Question'}</Text>
          <Text style={styles.frontText}>{frontText}</Text>
          <Text style={styles.tapHint}>Tap to reveal answer</Text>
        </Animated.View>
        <Animated.View style={[styles.card, styles.back, backStyle]}>
          <Text style={styles.typeLabel}>Answer</Text>
          <Text style={styles.backText}>{card.back}</Text>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  cardWrapper: { width: '100%', aspectRatio: 1.6 },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 16,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  front: { backgroundColor: '#fff' },
  back: { backgroundColor: '#E8F5E9' },
  typeLabel: { fontSize: 12, color: '#999', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  frontText: { fontSize: 20, fontWeight: '600', color: '#1a1a1a', textAlign: 'center', lineHeight: 28 },
  backText: { fontSize: 22, fontWeight: '700', color: '#2E7D32', textAlign: 'center', lineHeight: 30 },
  tapHint: { position: 'absolute', bottom: 16, fontSize: 12, color: '#bbb' },
});
