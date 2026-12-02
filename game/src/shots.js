// Screenshot staging: a gardener policy plays the game properly —
// shoo pests, harvest what's ripe, plant what's empty, water what's
// dry, sell when the crates fill — and each scene is captured at the
// moment it shows what the bounty asks to see. Fixed seeds, so the
// frames are the same on every run.

import { CROPS, CROP_KEYS, STEP } from './config.js';
import { stageOf } from './world.js';

export const SHOT_SEEDS = { tanam: 3, panen: 5, hama: 7, ringkasan: 9 };

/** One gardener decision. With shooLate the gardener finishes watering
 * before dealing with a pest — the moment the hama scene needs. */
export function policy(world, { shooLate = false } = {}) {
  const s = world.state;
  if (s.summary) return;
  const pestIdx = s.beds.findIndex((b) => b.pest && (!shooLate || b.pest.t < 4));
  if (pestIdx >= 0) {
    world.clickBed(pestIdx);
    return;
  }
  const ripeIdx = s.beds.findIndex((b) => b.crop !== null && b.growth >= 1);
  if (ripeIdx >= 0) {
    world.clickBed(ripeIdx);
    return;
  }
  const emptyIdx = s.beds.findIndex((b) => b.crop === null);
  if (emptyIdx >= 0) {
    const byBed = CROP_KEYS[emptyIdx % CROP_KEYS.length];
    const pick = s.seeds[byBed] > 0 ? byBed : CROP_KEYS.find((k) => s.seeds[k] > 0);
    if (pick) {
      world.selectSeed(pick);
      world.clickBed(emptyIdx);
      return;
    }
  }
  let driest = -1;
  let min = 0.85;
  s.beds.forEach((b, i) => {
    if (b.crop !== null && b.growth < 1 && b.moisture < min) {
      min = b.moisture;
      driest = i;
    }
  });
  if (driest >= 0) {
    world.clickBed(driest);
    return;
  }
  const produce = CROP_KEYS.reduce((a, k) => a + s.produce[k], 0);
  if (produce >= 3) world.sellAll();
  void CROPS;
}

function stagesOf(s) {
  return s.beds.map((b) => stageOf(b));
}

const CONDITIONS = {
  tanam: (s) => {
    const stages = stagesOf(s);
    return (
      s.seasonIdx === 0 &&
      stages.filter((st) => st > 0).length >= 4 &&
      stages.includes(2) &&
      stages.includes(3) &&
      s.gardener.action === 'water'
    );
  },
  panen: (s) => {
    const stages = stagesOf(s);
    return (
      s.seasonIdx === 1 &&
      stages.includes(4) &&
      s.totalHarvest >= 1 &&
      stages.some((st) => st === 2 || st === 3)
    );
  },
  hama: (s) => {
    const pestBed = s.beds.find((b) => b.pest);
    return (
      pestBed !== undefined &&
      pestBed.pest.t > 2 &&
      pestBed.pest.t < 7.5 &&
      s.gardener.action === 'water' &&
      stagesOf(s).some((st) => st >= 3)
    );
  },
};

/** Run the world until the named scene's moment arrives. */
export function stageShot(world, name) {
  world.reset(SHOT_SEEDS[name] ?? 1);
  let actAt = 0;
  let summaryAge = 0;
  const maxFrames = 60 * 300;
  for (let f = 0; f < maxFrames; f += 1) {
    world.step(STEP);
    const s = world.state;
    if (s.summary) {
      if (name === 'ringkasan') return true;
      summaryAge += STEP;
      if (summaryAge > 3) {
        world.dismissSummary();
        summaryAge = 0;
      }
      continue;
    }
    summaryAge = 0;
    if (CONDITIONS[name] && CONDITIONS[name](s)) return true;
    if (f >= actAt) {
      policy(world, { shooLate: name === 'hama' });
      actAt = f + 15;
    }
  }
  return false;
}
