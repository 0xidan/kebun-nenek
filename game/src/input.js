// Mouse and keyboard for the live game. A click means different things
// on different things — a bed (plant / water / harvest / shoo), the
// stall's JUAL PANEN button, a seed packet (pick it) or its + button
// (buy one) — and the world decides; this file only maps pixels and
// keys to the world's own actions.

import { BED_H, BED_W, BEDS, CROP_KEYS } from './config.js';

export function bedAt(x, y) {
  return BEDS.findIndex(
    (b) => Math.abs(x - b.x) <= BED_W / 2 && Math.abs(y - b.y) <= BED_H / 2,
  );
}

export function bindInput(canvas, world, scale) {
  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / scale;
    const y = (ev.clientY - rect.top) / scale;
    if (world.state.summary) {
      world.dismissSummary();
      return;
    }
    const bed = bedAt(x, y);
    if (bed >= 0) {
      world.clickBed(bed);
      return;
    }
    if (x >= 796 && x <= 928 && y >= 348 && y <= 390) {
      world.sellAll();
      return;
    }
    // Seed packets on the bottom bar: right strip buys, the rest picks.
    CROP_KEYS.forEach((k, i) => {
      const px = 16 + i * 128;
      const py = 494;
      if (x >= px && x <= px + 112 && y >= py && y <= py + 36) {
        if (x >= px + 84) world.buySeed(k);
        else world.selectSeed(k);
      }
    });
  });
  window.addEventListener('keydown', (ev) => {
    if (world.state.summary && (ev.key === 'Enter' || ev.key === ' ')) {
      world.dismissSummary();
      return;
    }
    const n = Number(ev.key);
    if (n >= 1 && n <= 4) world.selectSeed(CROP_KEYS[n - 1]);
    if (ev.key === 's' || ev.key === 'S') world.sellAll();
  });
}
