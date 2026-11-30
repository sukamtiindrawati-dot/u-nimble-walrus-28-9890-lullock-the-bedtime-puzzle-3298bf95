// Nightfall Puzzle: one slow rotating puzzle that dims you to sleep.
// Boot the canvas, run the gentle loop, and let the forest dim and quiet
// as fireflies come home, until the breathing cue closes the night.
import { VIEW } from './config.js';
import { createBreath, stepBreath } from './breath.js';
import { attachInput } from './input.js';
import { render, SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { setQuiet, soundOn, startCrickets, toggleSound } from './sound.js';
import { createWorld, progressOf, resetWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 7);

const world = createWorld(seed);
let screen = SCREEN_TITLE;
let breath = createBreath();
let announced = '';

function resize() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW.width * scale;
  canvas.height = VIEW.height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function announce(text) {
  if (text === announced) return;
  announced = text;
  status.textContent = text;
}

function beginSession() {
  if (screen !== SCREEN_TITLE) return;
  screen = SCREEN_PLAY;
  startCrickets();
  announce('The slow turn has begun. Drag a branch, or use the arrow keys.');
}

function closeSession() {
  screen = SCREEN_BREATH;
  breath = createBreath();
  announce('Every firefly is home. Breathe in slowly, and breathe out slowly.');
}

function restartNight() {
  resetWorld(world);
  screen = SCREEN_TITLE;
  breath = createBreath();
  announced = '';
  announce('A new slow night. Click anywhere to begin.');
}

attachInput(canvas, world, {
  onGesture() {
    startCrickets();
  },
  onCanvasTap() {
    beginSession();
  },
  onKey(key) {
    if (key === 'Enter' && screen === SCREEN_TITLE) beginSession();
    else if ((key === 's' || key === 'S') && screen !== SCREEN_TITLE) {
      const on = toggleSound();
      announce(on ? 'The crickets are singing again.' : 'The crickets are hushed.');
    } else if ((key === 'r' || key === 'R') && screen === SCREEN_BREATH && breath.noteShown) {
      restartNight();
    }
  },
});

window.addEventListener('resize', resize);
resize();

// A screenshot preset (?shot=start|mid|end) stages a real session state at once.
if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  breath = staged.breath;
  render(ctx, world, screen, breath, soundOn());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotName) {
    if (screen === SCREEN_PLAY) {
      stepWorld(world, dt);
      setQuiet(progressOf(world));
      if (world.finished) closeSession();
      if (world.settledCount > 0) {
        announce(`${world.settledCount} of ${world.totalFireflies} fireflies home. The forest grows a little darker, a little quieter.`);
      }
    } else if (screen === SCREEN_BREATH) {
      stepBreath(breath, dt);
    }
  }
  render(ctx, world, screen, breath, soundOn());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
