// The screenshot scenes behind ?shot=start|mid|end. Each one is a real state
// of the same puzzle, reached by the same rules: the title at dusk, the
// forest half-dimmed with five fireflies home, and the closing breathing cue
// with every firefly home and the night at its darkest.
import { createBreath } from './breath.js';
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { settleFireflies } from './world.js';

/** Set `world` to the named scene and return the screen and breath state to draw. */
export function stageShot(name, world) {
  if (name === 'mid') {
    settleFireflies(world, 5);
    return { screen: SCREEN_PLAY, breath: createBreath() };
  }
  if (name === 'end') {
    settleFireflies(world, 9);
    const breath = createBreath();
    breath.noteShown = true;
    breath.done = true;
    breath.count = 2;
    breath.phase = 0.55;
    breath.word = 'Good night.';
    return { screen: SCREEN_BREATH, breath };
  }
  return { screen: SCREEN_TITLE, breath: createBreath() };
}
