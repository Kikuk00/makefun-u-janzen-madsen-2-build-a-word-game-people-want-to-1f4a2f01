// Pure wordplay logic: no DOM here, so it can be tested on its own.
// A guess is scored against the hidden blend the way Wordle scores a word:
// green (good) for the right letter in the right spot, amber (near) for a
// letter in the blend in the wrong spot, grey (miss) otherwise. Duplicates
// are counted once each, left to right, greens first.
export const MARK_GOOD = 'good';
export const MARK_NEAR = 'near';
export const MARK_MISS = 'miss';

/** Score one guess against the target blend: one mark per letter. */
export function scoreGuess(guess, target) {
  const marks = new Array(target.length).fill(MARK_MISS);
  const remaining = {};
  for (let i = 0; i < target.length; i += 1) {
    if (guess[i] === target[i]) marks[i] = MARK_GOOD;
    else remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
  }
  for (let i = 0; i < target.length; i += 1) {
    if (marks[i] === MARK_GOOD) continue;
    if ((remaining[guess[i]] ?? 0) > 0) {
      marks[i] = MARK_NEAR;
      remaining[guess[i]] -= 1;
    }
  }
  return marks;
}

/**
 * The Blend-o-meter: how much of each source word a guess borrowed.
 * `head` counts the guess's matching prefix against the blend's head (the
 * part stolen from word A); `tail` counts the matching suffix against the
 * blend's tail (the part stolen from word B).
 */
export function blendCoverage(guess, round) {
  const { blend, aPart, bPart } = round;
  let head = 0;
  while (head < aPart && head < guess.length && guess[head] === blend[head]) head += 1;
  let tail = 0;
  while (tail < bPart && tail < guess.length && guess[guess.length - 1 - tail] === blend[blend.length - 1 - tail]) tail += 1;
  return { head, headOf: aPart, tail, tailOf: bPart };
}

/** Points for a solved round: 100, minus 10 per wrong guess, minus 15 per hint. */
export function roundPoints(wrongGuesses, hintsUsed) {
  return Math.max(10, 100 - 10 * wrongGuesses - 15 * hintsUsed);
}

/** The next unrevealed position of the blend, or -1 when all are revealed. */
export function nextHintPosition(revealed) {
  return revealed.indexOf(false);
}
