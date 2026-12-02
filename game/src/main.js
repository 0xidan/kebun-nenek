// The browser loop for KEBUN NENEK: fixed-step simulation, canvas
// render, and a little WebAudio (a pop for a harvest, a splash for
// watering) that starts on the first click, as browser rules require.
// ?shot=<scene> stages a scene with the gardener policy — the same
// scenes the submitted screenshots come from.

import { FIELD, STEP } from './config.js';
import { CanvasG } from './gfx.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { policy, stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const scale = Math.min(1, window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
canvas.width = FIELD.width;
canvas.height = FIELD.height;
canvas.style.width = `${FIELD.width * scale}px`;
canvas.style.height = `${FIELD.height * scale}px`;
const g = new CanvasG(canvas.getContext('2d'));

const world = new World(Date.now() % 100000);
bindInput(canvas, world, scale);

// Tiny synth: three sounds, told apart by pitch and shape.
let audio = null;
function beep(freq, dur, type = 'sine', gain = 0.05) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + dur);
}
window.addEventListener('pointerdown', () => {
  if (!audio) audio = new AudioContext();
}, { once: true });

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(world, shot);
  render(world, g);
} else {
  let last = performance.now();
  let acc = 0;
  let policyAt = 0;
  const autopilot = params.has('auto');
  function frame(now) {
    acc += Math.min(100, now - last);
    last = now;
    const prevHarvest = world.state.totalHarvest;
    const prevCoins = world.state.coins;
    while (acc >= STEP * 1000) {
      world.step(STEP);
      acc -= STEP * 1000;
    }
    if (autopilot && now >= policyAt) {
      policy(world);
      policyAt = now + 250;
    }
    if (world.state.totalHarvest > prevHarvest) beep(880, 0.12, 'triangle', 0.06);
    if (world.state.coins > prevCoins) beep(1320, 0.1, 'sine', 0.05);
    render(world, g);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
