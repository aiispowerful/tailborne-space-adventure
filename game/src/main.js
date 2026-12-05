// Boot, fixed-timestep loop, ?seed=N and ?shot=orbit|scan|land|home staging.

import { STEP } from './config.js';
import { createInput } from './input.js';
import { createGame, drawGame, stepGame } from './game.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

export function boot() {
  return createGame(seed);
}

export function runShot(name) {
  const game = boot();
  stageShot(name, game);
  let painted = 0;
  function paint() {
    drawGame(ctx, game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

export function runLoop() {
  const game = boot();
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();

  status.textContent = 'TAILBORNE ready. Press Space or click to launch.';

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepGame(game, STEP, input);
      accumulator -= STEP;
    }
    drawGame(ctx, game);
  }

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runLoop();
