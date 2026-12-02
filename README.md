[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kikuk00/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kikuk00/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Blender

Two words go in. One new word comes out. A small, complete, original word game that runs in desktop Chrome from its own files — no install, no network.

## The twist

Every round shows two words and a clue. Fuse them into one real word — the **blend**. A good blend steals the **start** of the first word and the **end** of the second: BREAKFAST + LUNCH = **BRUNCH**. Steal the seam, not the middle.

## How to play

- 10 rounds, 6 guesses per round, no timer.
- Type letters (or tap the on-screen keys) and press **ENTER** to blend. Your blend must be exactly as long as the hidden word.
- After each guess the tiles light up: **green** = right letter, right spot · **amber** = in the word, wrong spot · **grey** = not in it.
- The **Blend-o-meter** shows how much of each source word your guess borrowed.
- **HINT** reveals one letter (−15 pts). A wrong guess costs −10 pts. A solved round pays up to 100 pts.

Controls: type letters · **Enter** blend · **Backspace** delete · **H** hint · **N** next round · mouse works too — click the on-screen keys.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 — `game/index.html` and its ES modules, no library, no network request.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`. Screenshots in `screenshots/` are real renders of the game, staged with `?shot=start|play|end` (see `shots.json`).

## Files

- `game/index.html` — the page shell
- `game/src/words.js` — the ten blends and their clues
- `game/src/blend.js` — pure scoring: tile marks, Blend-o-meter, points
- `game/src/state.js` — the game state machine (title → play → end)
- `game/src/render.js` — paints state into the DOM
- `game/src/input.js` — keyboard and mouse input
- `game/src/shots.js` — staged screenshot scenes
- `game/src/main.js` — boot
