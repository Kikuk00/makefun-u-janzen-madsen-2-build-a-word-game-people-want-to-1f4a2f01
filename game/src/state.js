// The game state machine: title -> play (one round at a time) -> end.
// State is plain data; render.js paints it, input.js feeds it keys.
import { ROUNDS, MAX_GUESSES, HINT_COST, blendChecksOut } from './words.js';
import { scoreGuess, blendCoverage, nextHintPosition, roundPoints } from './blend.js';
import { MAX_GUESSES as MAX, ROUND_POINTS, WRONG_COST, MIN_ROUND_POINTS } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createGame() {
  return {
    screen: SCREEN_TITLE,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    guesses: [],          // { word, marks } per submitted guess, this round
    current: '',          // letters typed so far, this guess
    revealed: [],         // hint-revealed positions of the blend, this round
    hintsUsed: 0,
    roundOver: false,
    roundWon: false,
    message: '',
    messageKind: '',
    results: [],          // { round, won, points } per finished round
  };
}

export function currentRound(game) {
  return ROUNDS[game.roundIndex];
}

export function startGame(game) {
  game.screen = SCREEN_PLAY;
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.results = [];
  beginRound(game);
}

export function beginRound(game) {
  const round = currentRound(game);
  game.guesses = [];
  game.current = '';
  game.revealed = new Array(round.blend.length).fill(false);
  game.hintsUsed = 0;
  game.roundOver = false;
  game.roundWon = false;
  game.message = `Round ${game.roundIndex + 1}: blend it — ${round.blend.length} letters.`;
  game.messageKind = 'info';
}

/** Type one letter into the current guess. */
export function typeLetter(game, letter) {
  if (game.screen !== SCREEN_PLAY || game.roundOver) return;
  const round = currentRound(game);
  if (game.current.length >= round.blend.length) return;
  game.current += letter;
}

/** Delete the last typed letter. */
export function backspace(game) {
  if (game.screen !== SCREEN_PLAY || game.roundOver) return;
  if (game.current.length > 0) game.current = game.current.slice(0, -1);
}

/**
 * Reveal the next hidden letter of the blend, at the hint's price. The
 * letter shows in the hint strip under the board; the typed guess is
 * untouched, so hints never fight the keyboard.
 */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY || game.roundOver) return false;
  const round = currentRound(game);
  const pos = nextHintPosition(game.revealed);
  if (pos === -1) return false;
  game.revealed[pos] = true;
  game.hintsUsed += 1;
  game.message = `Hint: position ${pos + 1} is ${round.blend[pos]} (−${HINT_COST} pts).`;
  game.messageKind = 'info';
  return true;
}

/** Submit the current guess: score it, pay for a miss, end the round if won or spent. */
export function submitGuess(game) {
  if (game.screen !== SCREEN_PLAY || game.roundOver) return false;
  const round = currentRound(game);
  if (game.current.length !== round.blend.length) {
    game.message = `The blend is ${round.blend.length} letters — type ${round.blend.length - game.current.length} more.`;
    game.messageKind = 'info';
    return false;
  }
  const guess = game.current.toUpperCase();
  const marks = scoreGuess(guess, round.blend);
  game.guesses.push({ word: guess, marks });
  game.current = '';
  if (guess === round.blend) {
    const points = roundPoints(game.guesses.length - 1, game.hintsUsed);
    game.score += points;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solved += 1;
    game.roundOver = true;
    game.roundWon = true;
    game.results.push({ round, won: true, points });
    game.message = `Blended! ${round.blend} — +${points} pts.`;
    game.messageKind = 'win';
    return true;
  }
  game.streak = 0;
  const coverage = blendCoverage(guess, round);
  if (game.guesses.length >= MAX_GUESSES) {
    game.roundOver = true;
    game.roundWon = false;
    game.results.push({ round, won: false, points: 0 });
    game.message = `Out of guesses — the blend was ${round.blend}.`;
    game.messageKind = 'lose';
    return true;
  }
  game.message = `Not it — borrowed ${coverage.head}/${coverage.headOf} from ${round.a} and ${coverage.tail}/${coverage.tailOf} from ${round.b}. ${MAX_GUESSES - game.guesses.length} guesses left.`;
  game.messageKind = 'info';
  return true;
}

/** Move to the next round, or to the end screen after the last one. */
export function nextRound(game) {
  if (!game.roundOver) return;
  if (game.roundIndex + 1 >= ROUNDS.length) {
    game.screen = SCREEN_END;
    return;
  }
  game.roundIndex += 1;
  beginRound(game);
}

/** Sanity: every round's blend really is head-of-A plus tail-of-B. */
export function allRoundsCheckOut() {
  return ROUNDS.every(blendChecksOut);
}

export { MAX, ROUND_POINTS, WRONG_COST, MIN_ROUND_POINTS };
