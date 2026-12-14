# Puncak Sembilan Angin — ASCII Roguelike

[![make.fun](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ahmadcrypto/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890-entry/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ahmadcrypto/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890-entry/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

An original desktop-browser ASCII roguelike. One adventurer `@` crosses a seeded
mountain pass of **nine connected regions** (Pos 1–9), one keyboard turn at a time.
Each seed sets exactly one quest — recover the Relic, break the Curse, or drive out
the Beast at Pos 9 — with a true clue always shown in the side panel next to the
seed, region, gear, HP and bekal (food).

## How to play

- **WASD / arrow keys** — move one turn; bump a creature to start an encounter.
- Every ordinary encounter is a tactical choice: **[1] Fight** (fast, HP at stake),
  **[2] Bribe with 1 bekal** (safe, food is limited), **[3] Climb past** (free,
  30% chance to fall). Outcomes differ and are logged.
- **Gear opens the way**: Tali Panjat (Pos 2) crosses the chasm, Kapak Es (Pos 4)
  climbs the ice wall, Lentera Minyak (Pos 6) lights the dark cave, Sesaji Bunga
  (Pos 7) moves the guardian spirit. Without the gear, the pass blocks you.
- Finish the quest at Pos 9, then **walk back west**: the pass has changed behind
  you — landslides close old paths, fog rolls in, new creatures descend.
- Death ends the run; the end screen reports the outcome, quest, regions reached
  and turns. Title screen: **Enter** starts, **N** rolls a new seed (`?seed=` works too).

ASCII art: original, drawn in code. No external assets, no network requests.

## Run locally

Serve the folder and open `game/index.html`, or hand the entry in with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/config.js` — region names, quests, gear, creatures
- `game/src/seed.js` — deterministic seeded RNG
- `game/src/world.js` — nine-region generation, quest, clue, changed return pass
- `game/src/gear.js` — gear gates and their block/pass messages
- `game/src/combat.js` — encounter choices (fight / bribe / climb)
- `game/src/render.js` — ASCII map, side panel, log, overlays
- `game/src/input.js` — keyboard turns
- `game/src/main.js` — state, movement, travel, quest, death, victory
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
  via the vendored, unchanged `vendor/makefun-game.ts`
