export interface SM2Input {
  ease_factor: number;
  interval: number;
  repetitions: number;
}

export interface SM2Output {
  ease_factor: number;
  interval: number;
  repetitions: number;
  next_review: number;
}

export function applyRating(card: SM2Input, rating: number): SM2Output {
  let { ease_factor, interval, repetitions } = card;

  if (rating < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * ease_factor);
    }
    repetitions += 1;
  }

  ease_factor = Math.max(
    1.3,
    ease_factor + 0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02)
  );

  const next_review = Math.floor(Date.now() / 1000) + interval * 86400;

  return { ease_factor, interval, repetitions, next_review };
}
