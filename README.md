# KEBUN NENEK — Grandma's Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/0xidan/kebun-nenek/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/0xidan/kebun-nenek/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cosy gardening game: help Nenek (grandma) run her six-bed garden
through the four seasons. Plant chillies, tomatoes, carrots and
cabbages, keep them watered — the watering can never leaves her hand —
shoo the snails and caterpillars before they eat a growth stage, then
sell the harvest at the little PASAR stall and buy more seed. Original
idea, art, names and code: everything is drawn with shapes, no image
assets, and the game plays offline from static files.

## How to play

One click does what the bed needs:

- **Empty bed** — plant the selected seed
- **Growing bed** — water it (dry soil grows nothing; a blue drop marks
  a thirsty crop)
- **Ripe bed** (glowing, "SIAP PANEN") — harvest it
- **Pest on a bed** (red "!") — shoo it before its patience bar runs
  out, or it eats one growth stage

Keys **1–4** (or a click on a packet) pick the seed; the **+** button
on a packet buys one more seed. **JUAL PANEN** at the stall sells the
whole harvest. Each crop passes four stages — seed, sprout, growing,
ripe — and a slim gold bar along the bed's top edge fills as it grows,
so progress shows between stages too. Each crop loves one season and
grows half again as fast in it — its name on the bed turns gold that
season: cabai in SEMI, tomat in KEMARAU, wortel in GUGUR, kubis in
HUJAN (when the rain waters everything for free). A season is 7 days, shown on the
calendar strip across the top, and ends with a summary card — and a
gift of seeds for the season coming next.

The screenshots show the four things the bounty asks for: beds with
crops at several stages of growth, the watering can in Nenek's hand,
the seed and harvest inventory along the bottom, and the season
calendar across the top — plus a snail mid-attack and a season-end
summary.

## Run it

Play: `node serve.ts`, then open http://localhost:8080 — or just open
`game/index.html` in desktop Chrome. Hand in: `node main.ts` copies
`game/` + `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## How the screenshots were made

The renderer draws only through a small graphics interface
(`game/src/gfx.js`) with two backends: a canvas adapter for the
browser and a Recorder that collects the same drawing calls as data.
`shots.mjs` stages each scene by letting a gardener policy actually
play the game (plant, water, shoo, harvest, sell — `game/src/shots.js`,
fixed seeds, the same frames every run) and records the calls;
`render_shots.py` rasterises them into `screenshots/`. Same scene,
same shapes, same words — only the rasteriser differs.
