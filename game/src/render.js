// Paints the game state into the DOM. One function per screen, plus the
// shared board, meter and keyboard — no game rules live here.
import { ROUNDS, MAX_GUESSES, BEST_KEY } from './words.js';
import { blendCoverage } from './blend.js';
import { currentRound, SCREEN_TITLE, SCREEN_PLAY, SCREEN_END } from './state.js';

const $ = (id) => document.getElementById(id);

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function createRenderer() {
  buildKeyboard();
  return { draw };
}

function buildKeyboard() {
  const kb = $('keyboard');
  kb.innerHTML = '';
  for (const row of KEY_ROWS) {
    const div = document.createElement('div');
    div.className = 'kb-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.className = 'key';
      key.textContent = letter;
      key.dataset.letter = letter;
      key.setAttribute('aria-label', `letter ${letter}`);
      div.appendChild(key);
    }
    kb.appendChild(div);
  }
  const bottom = document.createElement('div');
  bottom.className = 'kb-row';
  for (const [label, action] of [['ENTER', 'enter'], ['⌫', 'backspace']]) {
    const key = document.createElement('button');
    key.className = 'key wide';
    key.textContent = label;
    key.dataset.action = action;
    bottom.appendChild(key);
  }
  kb.appendChild(bottom);
}

function draw(game) {
  $('screen-title').hidden = game.screen !== SCREEN_TITLE;
  $('screen-play').hidden = game.screen !== SCREEN_PLAY;
  $('screen-end').hidden = game.screen !== SCREEN_END;
  $('hud-round').textContent = `${Math.min(game.roundIndex + 1, ROUNDS.length)} / ${ROUNDS.length}`;
  $('hud-score').textContent = String(game.score);
  $('hud-streak').textContent = String(game.streak);
  if (game.screen === SCREEN_PLAY) drawPlay(game);
  if (game.screen === SCREEN_END) drawEnd(game);
}

function drawPlay(game) {
  const round = currentRound(game);
  $('word-a').textContent = round.a;
  $('word-b').textContent = round.b;
  $('clue-text').textContent = round.clue;
  $('meter-a-name').textContent = round.a;
  $('meter-b-name').textContent = round.b;
  const last = game.guesses[game.guesses.length - 1];
  const coverage = last ? blendCoverage(last.word, round) : { head: 0, headOf: round.aPart, tail: 0, tailOf: round.bPart };
  $('meter-a-fill').style.width = `${(100 * coverage.head) / coverage.headOf}%`;
  $('meter-b-fill').style.width = `${(100 * coverage.tail) / coverage.tailOf}%`;
  $('meter-a-val').textContent = `${coverage.head} / ${coverage.headOf}`;
  $('meter-b-val').textContent = `${coverage.tail} / ${coverage.tailOf}`;
  drawBoard(game, round);
  $('hint-line').textContent = game.revealed.some(Boolean)
    ? `HINT  ${round.blend.split('').map((ch, i) => (game.revealed[i] ? ch : '_')).join(' ')}`
    : '';
  const message = $('message');
  message.textContent = game.message;
  message.className = game.messageKind;
  $('btn-hint').disabled = game.roundOver || game.revealed.every(Boolean);
  $('btn-blend').disabled = game.roundOver;
  $('btn-next').hidden = !game.roundOver;
  paintKeyboard(game);
}

function drawBoard(game, round) {
  const board = $('board');
  board.innerHTML = '';
  for (const guess of game.guesses) {
    board.appendChild(guessRow(guess.word, guess.marks, false));
  }
  if (!game.roundOver) {
    const row = guessRow(game.current.padEnd(round.blend.length, ' '), null, true);
    board.appendChild(row);
  }
  for (let i = game.guesses.length + (game.roundOver ? 0 : 1); i < MAX_GUESSES; i += 1) {
    board.appendChild(guessRow(' '.repeat(round.blend.length), null, false));
  }
}

function guessRow(word, marks, active) {
  const row = document.createElement('div');
  row.className = 'guess-row';
  for (let i = 0; i < word.length; i += 1) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    const ch = word[i];
    if (ch !== ' ') {
      tile.textContent = ch;
      tile.classList.add('filled');
    }
    if (marks) tile.classList.add(marks[i]);
    if (active && ch !== ' ') tile.classList.add('hint');
    row.appendChild(tile);
  }
  return row;
}

/** Colour each on-screen key by the best mark its letter earned so far. */
function paintKeyboard(game) {
  const best = {};
  for (const guess of game.guesses) {
    for (let i = 0; i < guess.word.length; i += 1) {
      const letter = guess.word[i];
      const mark = guess.marks[i];
      if (best[letter] !== 'good') best[letter] = mark === 'good' ? 'good' : best[letter] === 'near' ? 'near' : mark;
    }
  }
  for (const key of document.querySelectorAll('.key[data-letter]')) {
    key.classList.remove('good', 'near', 'miss');
    const mark = best[key.dataset.letter];
    if (mark) key.classList.add(mark);
  }
}

function drawEnd(game) {
  const solved = game.solved;
  const total = ROUNDS.length;
  $('end-verdict').textContent = solved === total
    ? 'A perfect pantry — every word fused!'
    : solved >= 7
      ? `You fused ${solved} of ${total} words. The blender salutes you.`
      : `You fused ${solved} of ${total} words. Warm up the blender and go again.`;
  $('end-score').textContent = String(game.score);
  const best = readBest();
  if (game.score > best) saveBest(game.score);
  $('end-best').textContent = String(Math.max(best, game.score));
  const accuracy = game.results.filter((r) => r.won).length;
  const points = game.results.reduce((sum, r) => sum + r.points, 0);
  $('end-stats').innerHTML = '';
  for (const [value, label] of [
    [`${accuracy}/${total}`, 'BLENDS SOLVED'],
    [String(game.bestStreak), 'BEST STREAK'],
    [String(points), 'TOTAL POINTS'],
  ]) {
    const div = document.createElement('div');
    div.className = 'stat';
    const b = document.createElement('b');
    b.textContent = value;
    const span = document.createElement('span');
    span.textContent = label;
    div.append(b, span);
    $('end-stats').appendChild(div);
  }
  $('end-blends').innerHTML = '';
  for (const result of game.results) {
    const div = document.createElement('div');
    div.className = 'end-blend';
    const left = document.createElement('span');
    left.textContent = `${result.round.a} + ${result.round.b} = ${result.round.blend}`;
    const right = document.createElement('span');
    right.className = result.won ? 'ok' : 'no';
    right.textContent = result.won ? `+${result.points} pts` : 'missed';
    div.append(left, right);
    $('end-blends').appendChild(div);
  }
}

export function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}
