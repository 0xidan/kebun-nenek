// KEBUN NENEK — every pixel of the garden, drawn with shapes only.
// The renderer reads the world and speaks through gfx.js; it keeps no
// state of its own, so a staged frame and a live frame are the same
// picture.

import {
  BED_H, BED_W, BEDS, COLORS, CROPS, CROP_KEYS, DAYS_PER_SEASON, FIELD, PEST_SECONDS, SEASONS,
} from './config.js';
import { stageOf } from './world.js';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${mix.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function render(world, g) {
  const s = world.state;
  const season = SEASONS[s.seasonIdx];
  const W = FIELD.width;
  const H = FIELD.height;

  // Sky and grass.
  g.rect(0, 0, W, H, { grad: season.sky, y0: 0, y1: 470 });
  g.rect(0, 118, W, 352, season.grass);
  g.rect(0, 118, W, 6, lerpColor(season.grass, '#000000', 0.12));
  // Sun (or rain clouds) and drifting weather.
  if (season.name === 'HUJAN') {
    for (const cx of [150, 470, 800]) {
      g.ellipse(cx, 84, 62, 17, '#7e97b3');
      g.ellipse(cx + 34, 76, 42, 15, '#8fa8c2');
    }
    for (let i = 0; i < 46; i += 1) {
      const x = (i * 67 + s.time * 130) % W;
      const y = 120 + ((i * 41 + s.time * 430) % 350);
      g.line(x, y, x - 4, y + 13, 2, '#7fb2dd', 0.55);
    }
  } else {
    g.circle(872, 88, 26, '#ffd94d');
    g.circle(872, 88, 34, '#ffd94d', 0.25);
    for (const cx of [180, 560]) {
      g.ellipse(cx, 86, 46, 12, '#ffffff', 0.8);
      g.ellipse(cx + 28, 80, 30, 10, '#ffffff', 0.8);
    }
  }
  if (season.name === 'GUGUR') {
    for (let i = 0; i < 12; i += 1) {
      const x = (i * 83 + s.time * 24) % W;
      const y = 120 + ((i * 53 + s.time * 36) % 330);
      g.ellipse(x, y, 6, 3, i % 2 ? '#d98e3b' : '#c46a2d', 0.85);
    }
  }

  drawFence(g, season);
  drawShed(g);
  drawStall(g, s);

  // Beds and their crops.
  s.beds.forEach((bed, i) => drawBed(g, s, bed, i));

  drawGardener(g, s);

  // Popups float above everything in the garden.
  for (const pop of s.popups) {
    g.text(pop.x, pop.y, pop.text, 15, 800, pop.color, 'center', Math.max(0, 1 - pop.t / 1.1));
  }

  drawCalendar(g, s, season);
  g.text(16, 456, 'Klik bedeng: tanam / siram / panen • klik hama untuk mengusir • 1–4 pilih benih', 12.5, 600, '#33512e');
  drawInventory(g, s);

  if (s.summary) drawSummary(g, s);
}

function drawFence(g, season) {
  g.rect(196, 108, 568, 5, '#8a6844');
  g.rect(196, 126, 568, 5, '#8a6844');
  for (let x = 208; x < 760; x += 46) g.rect(x, 100, 6, 40, '#97744c');
  // Bean vines climbing the fence.
  for (let x = 232; x < 750; x += 64) {
    g.circle(x, 112, 5, '#4e8f3f');
    g.circle(x + 9, 122, 4, '#5da34b');
    g.circle(x - 7, 124, 4, '#5da34b');
  }
  void season;
}

function drawShed(g) {
  g.roundRect(30, 168, 132, 150, 6, '#a9805a');
  g.poly([[22, 172], [96, 118], [170, 172]], '#7c4a2d');
  g.roundRect(74, 226, 46, 92, 4, '#6e452a');
  g.circle(112, 274, 3.5, COLORS.gold);
  g.roundRect(40, 138, 112, 24, 5, '#5d3a22');
  g.text(96, 150, 'GUDANG', 13, 800, COLORS.cream, 'center');
  // Hanging tools: a hoe and a spare can silhouette.
  g.line(48, 190, 48, 224, 4, '#5d3a22');
  g.line(40, 224, 56, 224, 5, '#3c3c3c');
  g.roundRect(132, 192, 18, 14, 3, '#2e8f86');
}

function drawStall(g, s) {
  g.roundRect(792, 196, 140, 118, 6, '#b08954');
  // Striped awning.
  for (let i = 0; i < 5; i += 1) {
    g.poly(
      [[788 + i * 30, 168], [818 + i * 30, 168], [812 + i * 30, 196], [794 + i * 30, 196]],
      i % 2 ? '#f3ead2' : '#d9534a',
    );
  }
  g.roundRect(806, 150, 112, 22, 5, '#5d3a22');
  g.text(862, 161, 'PASAR', 13, 800, COLORS.cream, 'center');
  // Crates of produce on the counter.
  const keys = CROP_KEYS.filter((k) => s.produce[k] > 0);
  keys.slice(0, 3).forEach((k, i) => {
    const x = 812 + i * 40;
    g.roundRect(x, 258, 34, 22, 3, '#8a6844');
    g.circle(x + 10, 254, 7, CROPS[k].fruit);
    g.circle(x + 23, 254, 7, CROPS[k].fruit);
  });
  if (keys.length === 0) g.text(862, 262, 'panen tampil di sini', 11, 600, '#5d4630', 'center');
  // The sell button.
  g.roundRect(796, 348, 132, 42, 9, COLORS.gold);
  g.roundRect(800, 352, 124, 34, 7, '#ffc94d');
  g.text(862, 369, 'JUAL PANEN', 15, 800, '#6b4a00', 'center');
}

function drawBed(g, s, bed, i) {
  const { x, y } = BEDS[i];
  const wet = lerpColor('#8a6540', '#503521', bed.moisture);
  g.roundRect(x - BED_W / 2, y - BED_H / 2, BED_W, BED_H, 12, '#5d4028');
  g.roundRect(x - BED_W / 2 + 5, y - BED_H / 2 + 5, BED_W - 10, BED_H - 10, 9, wet);
  // Soil rows.
  for (let r = -1; r <= 1; r += 1) {
    g.line(x - BED_W / 2 + 16, y + r * 24, x + BED_W / 2 - 16, y + r * 24, 3, lerpColor(wet, '#000000', 0.18), 0.7);
  }
  if (s.flashBed === i && s.flashT > 0) {
    g.roundRect(x - BED_W / 2, y - BED_H / 2, BED_W, BED_H, 12, COLORS.danger, 0.3 * (s.flashT / 0.5));
  }
  const stage = stageOf(bed);
  if (bed.crop !== null) drawCrop(g, bed, x, y, stage, s.time);
  if (bed.crop !== null && !bed.pest && stage >= 1 && stage <= 3) {
    // Growth you can watch: a slim bar along the bed's top edge fills
    // with the crop, so progress shows between growth stages too.
    g.roundRect(x - BED_W / 2 + 12, y - BED_H / 2 + 6, BED_W - 24, 5, 2.5, '#00000055');
    g.roundRect(x - BED_W / 2 + 12, y - BED_H / 2 + 6, (BED_W - 24) * bed.growth, 5, 2.5, COLORS.accent);
  }
  if (bed.crop !== null) {
    // Cream on dark soil stays readable at a glance; gold when this
    // crop loves the current season and grows half again as fast.
    const inSeason = CROPS[bed.crop].loves === SEASONS[s.seasonIdx].name;
    g.text(x, y + BED_H / 2 - 11, CROPS[bed.crop].name, 11.5, 700, inSeason ? COLORS.gold : '#f7e8c8', 'center', 0.95);
    if (stage === 4) {
      g.text(x, y - BED_H / 2 + 12, 'SIAP PANEN', 11, 800, '#8a6100', 'center');
    } else if (bed.moisture < 0.25) {
      // A thirsty crop asks for water.
      const bob = Math.sin(s.time * 5 + i) * 2;
      g.poly([[x + 56, y + 16 + bob], [x + 48, y + 30 + bob], [x + 64, y + 30 + bob]], COLORS.water);
      g.circle(x + 56, y + 33 + bob, 5, COLORS.water);
    }
  }
  if (bed.pest) drawPest(g, bed, x, y, s.time);
}

function drawCrop(g, bed, x, y, stage, time) {
  const crop = CROPS[bed.crop];
  const base = y + 16;
  if (stage === 1) {
    for (const dx of [-16, 0, 16]) g.ellipse(x + dx, base - 2, 4.5, 3, '#c9a86a');
    return;
  }
  if (stage === 2) {
    g.line(x, base, x, base - 14, 3, crop.plant);
    g.ellipse(x - 7, base - 15, 7, 3.5, crop.plant);
    g.ellipse(x + 7, base - 15, 7, 3.5, crop.plant);
    return;
  }
  const sway = Math.sin(time * 1.6 + x) * 1.5;
  g.line(x, base, x + sway, base - 30, 4, crop.plant);
  g.ellipse(x - 11, base - 18, 9, 4.5, crop.plant);
  g.ellipse(x + 11 + sway, base - 24, 9, 4.5, crop.plant);
  g.ellipse(x + sway, base - 33, 8, 4, crop.plant);
  if (stage === 3) {
    g.circle(x - 6 + sway, base - 26, 3.5, crop.fruit, 0.75);
    g.circle(x + 8 + sway, base - 19, 3, crop.fruit, 0.75);
    return;
  }
  // Ripe: a soft gold halo and the produce itself.
  g.circle(x + sway, base - 22, 27, COLORS.gold, 0.22 + 0.08 * Math.sin(time * 3));
  if (bed.crop === 'cabai') {
    for (const dx of [-13, 0, 13]) {
      g.ellipse(x + dx + sway, base - 16, 5, 11, crop.fruit);
      g.rect(x + dx + sway - 3, base - 29, 6, 4, crop.plant);
    }
  } else if (bed.crop === 'tomat') {
    for (const [dx, dy] of [[-13, -14], [2, -24], [13, -12]]) {
      g.circle(x + dx + sway, base + dy, 8.5, crop.fruit);
      g.circle(x + dx + sway - 2.5, base + dy - 2.5, 2.5, '#ffffff', 0.35);
    }
  } else if (bed.crop === 'wortel') {
    for (const dx of [-12, 0, 12]) {
      g.poly([[x + dx - 6, base + 2], [x + dx + 6, base + 2], [x + dx, base + 14]], crop.fruit);
      g.ellipse(x + dx, base - 8, 3.5, 8, crop.plant);
      g.ellipse(x + dx - 6, base - 5, 3, 6, crop.plant);
      g.ellipse(x + dx + 6, base - 5, 3, 6, crop.plant);
    }
  } else {
    // Kubis: one big layered head.
    g.circle(x + sway, base - 14, 17, crop.plant);
    g.circle(x + sway, base - 14, 12, crop.fruit);
    g.circle(x + sway, base - 14, 6.5, '#c8e6c9');
  }
}

function drawPest(g, bed, x, y, time) {
  if (bed.pest.kind === 'siput') {
    g.ellipse(x - 34, y - 26, 13, 7, '#9c8465');
    g.circle(x - 26, y - 33, 9, '#7c5a36');
    g.circle(x - 26, y - 33, 4.5, '#a97e4f');
    g.line(x - 44, y - 32, x - 48, y - 40, 2, '#9c8465');
    g.line(x - 40, y - 33, x - 41, y - 41, 2, '#9c8465');
  } else {
    for (let k = 0; k < 3; k += 1) g.circle(x - 40 + k * 9, y - 24 - (k === 1 ? 3 : 0), 5.5, '#8bc34a');
    g.circle(x - 44, y - 26, 1.6, '#2c2a26');
  }
  // The alarm badge the player must not ignore.
  const pulse = 1 + 0.12 * Math.sin(time * 6);
  g.circle(x + BED_W / 2 - 16, y - BED_H / 2 + 14, 11 * pulse, COLORS.danger);
  g.text(x + BED_W / 2 - 16, y - BED_H / 2 + 14, '!', 15, 800, '#ffffff', 'center');
  // Patience bar.
  const left = Math.max(0, bed.pest.t / PEST_SECONDS);
  g.roundRect(x - 26, y - BED_H / 2 + 6, 52, 6, 3, '#00000055');
  g.roundRect(x - 26, y - BED_H / 2 + 6, 52 * left, 6, 3, COLORS.danger);
}

function drawGardener(g, s) {
  const gr = s.gardener;
  const x = gr.x;
  const feet = gr.y;
  g.ellipse(x, feet + 4, 30, 7, '#000000', 0.18);
  // Dress (kebaya colours), head with a grey bun, and the can in hand.
  g.poly([[x - 17, feet], [x + 17, feet], [x + 8, feet - 44], [x - 8, feet - 44]], '#c2437e');
  g.poly([[x - 8, feet - 44], [x + 8, feet - 44], [x + 6, feet - 52], [x - 6, feet - 52]], '#a83268');
  g.circle(x, feet - 62, 11, '#f2c094');
  g.circle(x, feet - 71, 10, '#cfd4d8');
  g.circle(x + 9, feet - 76, 5, '#bfc5ca');
  g.circle(x - 3.5, feet - 61, 1.5, '#2c2a26');
  g.circle(x + 3.5, feet - 61, 1.5, '#2c2a26');
  g.ellipse(x, feet - 56, 3, 1.8, '#d1708f');
  // Arm to the can.
  const pouring = gr.action === 'water';
  const canX = x + 24;
  const canY = feet - 40 + (pouring ? 5 : 0);
  g.line(x + 6, feet - 44, canX - 6, canY + 2, 5, '#f2c094');
  drawCan(g, canX, canY, pouring);
  if (pouring && gr.bedIdx >= 0) {
    const bed = BEDS[gr.bedIdx];
    const sx = canX - 12;
    const sy = canY + 8;
    for (let k = 0; k < 5; k += 1) {
      const fall = (s.time * 190 + k * 23) % 30;
      g.circle(sx - 4 + (k % 3) * 5, sy + fall, 2.2, COLORS.water, 0.85);
    }
    void bed;
  }
}

function drawCan(g, x, y, pouring) {
  g.roundRect(x - 11, y - 8, 24, 18, 4, '#2e8f86');
  g.roundRect(x - 11, y - 8, 24, 6, 3, '#37a89d');
  // Spout (longer and lower when pouring) and the rose head.
  if (pouring) {
    g.poly([[x - 10, y + 2], [x - 22, y + 10], [x - 19, y + 14], [x - 8, y + 7]], '#2e8f86');
    g.circle(x - 20, y + 12, 4, '#256f68');
  } else {
    g.poly([[x - 10, y], [x - 19, y - 4], [x - 17, y + 1], [x - 9, y + 4]], '#2e8f86');
    g.circle(x - 18, y - 2, 3.5, '#256f68');
  }
  g.line(x + 13, y - 6, x + 18, y + 2, 3.5, '#256f68');
  g.line(x - 4, y - 13, x + 6, y - 13, 3.5, '#256f68');
  g.line(x - 4, y - 13, x - 4, y - 8, 3.5, '#256f68');
  g.line(x + 6, y - 13, x + 6, y - 8, 3.5, '#256f68');
}

function drawCalendar(g, s, season) {
  g.rect(0, 0, FIELD.width, 58, COLORS.panel);
  g.rect(0, 58, FIELD.width, 3, COLORS.panelDark);
  g.text(18, 30, `MUSIM ${season.name}`, 22, 800, COLORS.cream);
  g.text(252, 30, `Hari ${s.day}/${DAYS_PER_SEASON}`, 16, 700, COLORS.accent);
  // Day pips.
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    g.circle(352 + d * 16, 30, 5, d < s.day ? COLORS.accent : '#55704f');
  }
  // Season chips.
  SEASONS.forEach((sn, i) => {
    const x = 478 + i * 58;
    const active = i === s.seasonIdx;
    g.roundRect(x, 13, 56, 32, 8, active ? COLORS.accent : '#3c5c36');
    g.text(x + 28, 29, sn.name, 9.5, 800, active ? '#4a3200' : '#cfe3c8', 'center');
  });
  g.text(934, 22, `KOIN ${s.coins}`, 16, 800, COLORS.gold, 'right');
  g.text(934, 42, `Total panen: ${s.totalHarvest}`, 12, 600, '#cfe3c8', 'right');
}

function drawInventory(g, s) {
  const y = 470;
  g.rect(0, y, FIELD.width, 70, COLORS.panel);
  g.rect(0, y, FIELD.width, 3, COLORS.panelDark);
  g.text(16, y + 16, 'BENIH', 12, 800, '#cfe3c8');
  CROP_KEYS.forEach((k, i) => {
    const x = 16 + i * 128;
    const py = y + 24;
    const selected = s.selectedSeed === k;
    if (selected) g.roundRect(x - 3, py - 3, 118, 42, 9, COLORS.gold);
    g.roundRect(x, py, 112, 36, 7, '#3c5c36');
    g.circle(x + 15, py + 18, 8, CROPS[k].fruit);
    g.text(x + 27, py + 13, CROPS[k].name, 12.5, 700, COLORS.cream);
    g.text(x + 27, py + 28, `×${s.seeds[k]}`, 12, 800, s.seeds[k] > 0 ? COLORS.accent : COLORS.danger);
    g.text(x + 86, py + 13, `${i + 1}`, 11, 800, '#9db894');
    // Buy button: + for the seed price.
    g.roundRect(x + 84, py + 20, 24, 14, 4, COLORS.gold);
    g.text(x + 96, py + 27, `+${CROPS[k].seedPrice}`, 10.5, 800, '#4a3200', 'center');
  });
  g.text(548, y + 16, 'PANEN', 12, 800, '#cfe3c8');
  CROP_KEYS.forEach((k, i) => {
    const x = 548 + i * 62;
    const py = y + 24;
    g.roundRect(x, py, 56, 36, 7, '#3c5c36');
    g.circle(x + 13, py + 18, 7, CROPS[k].fruit);
    g.text(x + 26, py + 19, `×${s.produce[k]}`, 13, 800, s.produce[k] > 0 ? COLORS.cream : '#8aa583');
  });
  g.text(934, y + 30, 'Jual panen di kios PASAR →', 12.5, 600, '#cfe3c8', 'right');
  g.text(934, y + 50, `Koin didapat total: ${s.totalEarned}`, 12, 600, '#9db894', 'right');
}

function drawSummary(g, s) {
  const sum = s.summary;
  g.rect(0, 0, FIELD.width, FIELD.height, '#14250f', 0.62);
  g.roundRect(268, 118, 424, 300, 14, '#fdf6dd');
  g.roundRect(268, 118, 424, 54, 14, COLORS.panel);
  g.rect(268, 158, 424, 14, COLORS.panel);
  g.text(480, 146, `AKHIR MUSIM ${sum.season}`, 22, 800, COLORS.cream, 'center');
  g.text(480, 204, `Panen musim ini: ${sum.harvest} tanaman`, 17, 700, COLORS.ink, 'center');
  g.text(480, 236, `Koin dari pasar: +${sum.earned}`, 17, 700, COLORS.ink, 'center');
  g.text(480, 268, `Total panen selama ini: ${sum.totalHarvest}`, 15, 600, COLORS.dim, 'center');
  g.text(480, 292, `Koin sekarang: ${sum.coins}`, 15, 600, COLORS.dim, 'center');
  const next = SEASONS[(SEASONS.findIndex((sn) => sn.name === sum.season) + 1) % SEASONS.length];
  const gift = CROP_KEYS.find((k) => CROPS[k].loves === next.name);
  g.text(480, 326, `Musim berikutnya: ${next.name}`, 14, 700, '#2e4a2a', 'center');
  g.text(480, 348, `Nenek memberi +2 benih ${CROPS[gift].name}`, 14, 700, '#2e4a2a', 'center');
  g.roundRect(368, 368, 224, 32, 9, COLORS.gold);
  g.text(480, 384, 'Klik / Enter untuk lanjut', 14, 800, '#4a3200', 'center');
}
