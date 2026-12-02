// The screenshot scenes behind ?shot=start|play|end (with &seed=N, ignored:
// the rounds run in a fixed order, so every seed gives the same frame).
// Each scene plays the real rules forward with the real state machine, so the
// frame is what a short game really looks like.
import { createGame, startGame, typeLetter, submitGuess, nextRound, useHint, currentRound } from './state.js';
import { ROUNDS } from './words.js';

/** Type a whole word and submit it. */
function playWord(game, word) {
  for (const letter of word) typeLetter(game, letter);
  submitGuess(game);
}

/** Stage the named scene on a fresh game and return the game to paint. */
export function stageShot(name) {
  const game = createGame();
  if (name !== 'play' && name !== 'end') return game; // title screen, untouched

  startGame(game);
  if (name === 'play') {
    // Round 1, BRUNCH: one near-miss with green and grey tiles, then the
    // blend itself — feedback, a full Blend-o-meter and +100 on the board.
    playWord(game, 'BRANCH');
    useHint(game);
    playWord(game, 'BRUNCH');
    return game;
  }

  // End: solve the first nine blends first try, then spend all six guesses
  // on the last one — 9 of 10 solved, 900 points, end screen with the list.
  for (let r = 0; r < ROUNDS.length; r += 1) {
    const round = currentRound(game);
    if (r < ROUNDS.length - 1) {
      playWord(game, round.blend);
    } else {
      for (let i = 0; i < 6; i += 1) playWord(game, 'GUESSABOUTS');
    }
    nextRound(game);
  }
  return game;
}
