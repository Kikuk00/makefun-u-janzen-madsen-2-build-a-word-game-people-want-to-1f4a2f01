// Boot: ?shot=start|play|end stages one scene, paints it and sets
// window.__shotReady for a screenshot; otherwise the game runs live, and
// every action repaints the screen.
// (No random numbers anywhere: the rounds run in a fixed order, so a game
// is the same every time it is played.)
import { createGame, allRoundsCheckOut } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

if (!allRoundsCheckOut()) throw new Error('Word Blender: a round blend is not head-of-A plus tail-of-B');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const renderer = createRenderer();

if (shot) {
  const game = stageShot(shot);
  renderer.draw(game);
  requestAnimationFrame(() => {
    renderer.draw(game);
    window.__shotReady = true;
  });
} else {
  const game = createGame();
  renderer.draw(game);
  const status = document.getElementById('status');
  status.textContent = 'Word Blender. Press Space or click Start Blending.';
  createInput(game, () => renderer.draw(game));
}
