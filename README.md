[![made for make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Play on make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/badge/play)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Entry on make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/badge/entry)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/badge/bounty)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Lantern of the Deepwood

A complete roguelike deckbuilder in the browser: carry the last light through
the night forest and face **The Gloamheart**.

- **Deckbuilding** — draw/discard/exhaust piles, 5-card hands, 3 Energy a turn,
  draft a card after every victory, burn starters at campfires, buy at the
  Owl Merchant.
- **Readable fights** — every enemy telegraphs its intent (attack, block, buff,
  debuff) before it acts. Burn, Vulnerable, Weak, Strength, Regen and Thorns
  combine into plans; 10 relics bend the rules (extra Energy, extra draw,
  Burn synergy, wider drafts…).
- **A branching run** — 8 rows of combat / elite / campfire / shop / mystery
  rooms, every road ending at the boss. Runs differ by seed, draft and road.
- **Feel** — fanned hand with hover lift, flying cards, damage numbers, screen
  shake, intent lunges, procedural night-forest art with fireflies and mist,
  WebAudio synth effects and an ambient pad. No assets, no network: pure
  static files under `game/`, keyboard (1–9, E, Esc) and mouse.

## Play

```sh
node serve.ts        # http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## Layout

- `game/index.html` — stage, layout and card/screen styling
- `game/src/data-cards.js` — card and relic definitions (effect ops)
- `game/src/data-enemies.js` — enemies, intent patterns, encounters
- `game/src/state.js` — run state and the branching map generator
- `game/src/combat.js` — pure turn engine emitting animation events
- `game/src/art.js` — original procedural SVG icons, cards, hero, enemies
- `game/src/background.js` — painted canvas forest backdrop
- `game/src/audio.js` — WebAudio synth effects and pad
- `game/src/main.js` — screens, combat UI, rooms, input, screenshot staging
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via the vendored make.fun library

MIT licensed. All names, art, sounds and text are original.
