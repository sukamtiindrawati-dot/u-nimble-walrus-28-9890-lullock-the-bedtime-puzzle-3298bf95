# Nightfall Puzzle

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sukamtiindrawati-dot/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/sukamtiindrawati-dot/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A slow bedtime puzzle for the [Lullock](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) bounty: one session, one rotating forest of fireflies, and a quiet ending.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome. No install, no network — everything (code, art, and the cricket chorus, synthesised live with WebAudio) is in this repository.

```sh
node serve.ts --port 8080   # then open http://localhost:8080
```

## How to play

A night forest clearing holds three rings of branches around a still pond. Each ring carries three fireflies, and glass jars wait on the ring for them.

- **Drag a branch** (or press `←` / `→`) to turn it — slowly. The ring always eases toward where you leave it; it can never spin fast.
- **Press `1`, `2`, `3`** to choose the inner, middle, or outer branches.
- When a ring has been turned so its fireflies meet their jars, they drift home and settle, glowing softly inside the glass.
- With every firefly that comes home, the forest grows a little darker and the cricket chorus a little quieter. There is no score, no timer, no fail state, and nothing to lose.
- When all nine fireflies are home, the session closes on a short breathing cue — breathe in for four seconds, out for six, twice — and a bedtime note: the forest is asleep now. Good night.
- **Press `S`** to hush or wake the crickets. **Press `R`** after the bedtime note to begin another slow night.

## Files

- `game/index.html` — the page; `game/src/main.js` boots the session.
- `game/src/world.js` — the puzzle: rings, fireflies, jars, and the gentle turn.
- `game/src/render.js` — the moonlit forest, drawn on one canvas.
- `game/src/sound.js` — the cricket chorus and night drone, synthesised with WebAudio.
- `game/src/breath.js` — the closing breathing cue.
- `game/src/input.js` — mouse drag and keyboard.
- `game/src/shots.js` — the screenshot scenes (`?shot=start|mid|end`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` and writes `dossier.json`.

## License

MIT — see [LICENSE](LICENSE).
