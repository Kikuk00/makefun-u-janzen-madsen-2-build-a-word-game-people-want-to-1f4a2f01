// Keyboard and mouse input: physical keys plus clicks on the on-screen
// keyboard and the action buttons. It only reports actions; state.js decides
// what they do.
import { typeLetter, backspace, submitGuess, useHint, nextRound, startGame, SCREEN_TITLE, SCREEN_PLAY, SCREEN_END } from './state.js';

export function createInput(game, onChange) {
  function act(action) {
    if (game.screen === SCREEN_TITLE && action === 'confirm') {
      startGame(game);
    } else if (game.screen === SCREEN_END && action === 'confirm') {
      startGame(game);
    } else if (game.screen === SCREEN_PLAY) {
      if (action === 'confirm') {
        if (game.roundOver) nextRound(game);
        else submitGuess(game);
      } else if (action === 'hint') useHint(game);
      else if (action === 'next') nextRound(game);
      else if (action === 'backspace') backspace(game);
      else if (action.startsWith('letter:')) typeLetter(game, action.slice(7));
    }
    onChange();
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) act(`letter:${key.toUpperCase()}`);
    else if (key === 'Enter') act('confirm');
    else if (key === 'Backspace') { act('backspace'); event.preventDefault(); }
    else if (key === 'h' || key === 'H') act('hint');
    else if (key === 'n' || key === 'N') act('next');
  });

  document.getElementById('btn-start').addEventListener('click', () => act('confirm'));
  document.getElementById('btn-again').addEventListener('click', () => act('confirm'));
  document.getElementById('btn-hint').addEventListener('click', () => act('hint'));
  document.getElementById('btn-blend').addEventListener('click', () => act('confirm'));
  document.getElementById('btn-next').addEventListener('click', () => act('next'));
  document.getElementById('keyboard').addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.dataset.letter) act(`letter:${target.dataset.letter}`);
    else if (target.dataset.action === 'enter') act('confirm');
    else if (target.dataset.action === 'backspace') act('backspace');
  });

  return { act };
}
