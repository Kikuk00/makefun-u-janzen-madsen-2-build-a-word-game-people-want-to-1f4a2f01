// The ten blends. Each round fuses two words into one real word:
// `blend` keeps the first `aPart` letters of `a` and the last `bPart` letters
// of `b`. The clue is what the new word means — never the answer itself.
export const ROUNDS = [
  { a: 'BREAKFAST', b: 'LUNCH', blend: 'BRUNCH', aPart: 2, bPart: 4, clue: 'the meal between breakfast and lunch' },
  { a: 'SMOKE', b: 'FOG', blend: 'SMOG', aPart: 2, bPart: 2, clue: 'hazy city air you can taste' },
  { a: 'SPOON', b: 'FORK', blend: 'SPORK', aPart: 2, bPart: 3, clue: 'one utensil, two jobs' },
  { a: 'MOTOR', b: 'HOTEL', blend: 'MOTEL', aPart: 2, bPart: 3, clue: 'a roadside room for drivers' },
  { a: 'GIGANTIC', b: 'ENORMOUS', blend: 'GINORMOUS', aPart: 2, bPart: 7, clue: 'bigger than big' },
  { a: 'FRIEND', b: 'ENEMY', blend: 'FRENEMY', aPart: 2, bPart: 5, clue: 'a friend who is also a rival' },
  { a: 'STAY', b: 'VACATION', blend: 'STAYCATION', aPart: 4, bPart: 6, clue: 'a holiday spent at home' },
  { a: 'CAMERA', b: 'RECORDER', blend: 'CAMCORDER', aPart: 3, bPart: 6, clue: 'it films and records in one box' },
  { a: 'GUESS', b: 'ESTIMATE', blend: 'GUESSTIMATE', aPart: 5, bPart: 6, clue: 'a rough number, half guess' },
  { a: 'INFORMATION', b: 'COMMERCIAL', blend: 'INFOMERCIAL', aPart: 4, bPart: 7, clue: 'a long advert that teaches you something' },
];

/** Every round's blend is exactly its head from `a` plus its tail from `b`. */
export function blendChecksOut(round) {
  return round.blend === round.a.slice(0, round.aPart) + round.b.slice(round.b.length - round.bPart);
}

export const MAX_GUESSES = 6;
export const ROUND_POINTS = 100;
export const WRONG_COST = 10;
export const HINT_COST = 15;
export const MIN_ROUND_POINTS = 10;
export const BEST_KEY = 'word-blender.best';
