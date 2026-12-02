// Stage the four screenshot scenes with the game's own code and save
// the renderer's drawing calls as JSON for the rasteriser:
//   node shots.mjs
// Output: out-shots/<name>.json — render_shots.py turns them into the
// JPEGs under screenshots/.

import { mkdirSync, writeFileSync } from 'node:fs';
import { FIELD } from './game/src/config.js';
import { Recorder } from './game/src/gfx.js';
import { render } from './game/src/render.js';
import { stageShot } from './game/src/shots.js';
import { stageOf, World } from './game/src/world.js';

const SCENES = [
  ['tanam', '1-tanam.jpg'],
  ['panen', '2-panen.jpg'],
  ['hama', '3-hama.jpg'],
  ['ringkasan', '4-ringkasan.jpg'],
];

mkdirSync(new URL('./out-shots/', import.meta.url), { recursive: true });

for (const [name, file] of SCENES) {
  const world = new World(1);
  const ok = stageShot(world, name);
  const rec = new Recorder();
  render(world, rec);
  const s = world.state;
  const summary = {
    season: s.seasonIdx,
    day: s.day,
    coins: s.coins,
    stages: s.beds.map((b) => stageOf(b)),
    pests: s.beds.filter((b) => b.pest).length,
    harvest: s.totalHarvest,
    action: s.gardener.action,
    summary: Boolean(s.summary),
  };
  writeFileSync(
    new URL(`./out-shots/${file}.json`, import.meta.url),
    JSON.stringify({ width: FIELD.width, height: FIELD.height, commands: rec.commands }),
  );
  console.log(name, ok ? 'staged' : 'NOT STAGED (state shown)', JSON.stringify(summary));
}
