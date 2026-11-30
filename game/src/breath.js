// The closing of the session: two slow breaths, in for four seconds and
// out for six, then a short bedtime note. Nothing here can be hurried.
import { BREATHS_TO_CLOSE, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

export function createBreath() {
  return { time: 0, phase: 0, word: 'Breathe in…', count: 0, noteShown: false, done: false };
}

/** Advance the breathing cue; returns true on the breath where the note appears. */
export function stepBreath(breath, dt) {
  if (breath.noteShown) return false;
  breath.time += dt;
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const inCycle = breath.time % cycle;
  if (inCycle < BREATH_IN_SECONDS) {
    breath.phase = inCycle / BREATH_IN_SECONDS;
    breath.word = 'Breathe in…';
  } else {
    breath.phase = 1 - (inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
    breath.word = 'Breathe out…';
  }
  const finishedBreaths = Math.floor(breath.time / cycle);
  if (finishedBreaths > breath.count) {
    breath.count = finishedBreaths;
    if (breath.count >= BREATHS_TO_CLOSE) {
      breath.noteShown = true;
      breath.done = true;
      return true;
    }
  }
  return false;
}
