// Nightfall Puzzle: the numbers that set the pace of one slow session.
// Nothing here rushes: the rings turn gently, the light falls slowly,
// and the cricket chorus fades instead of stopping.
export const VIEW = { width: 1280, height: 720 };
export const CENTRE = { x: 640, y: 356 };
export const RING_RADII = [118, 186, 254];
export const RING_NAMES = ['inner branches', 'middle branches', 'outer branches'];
export const MAX_TURN_SPEED = 0.45; // radians per second: the gentlest turn the puzzle allows
export const TURN_EASE = 2.2; // how softly a ring settles toward where the player left it
export const SNAP_WINDOW = 0.09; // radians: how close a firefly must be to its jar to drift home
export const FIREFLIES_PER_RING = 3;
export const DIM_START = 0.10; // the night is already a little dark when the session opens
export const DIM_END = 0.72; // how dark the forest is when the last firefly is home
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.08; // the crickets never quite stop, they only grow far away
export const BREATH_IN_SECONDS = 4; // one slow breath in
export const BREATH_OUT_SECONDS = 6; // and a longer breath out
export const BREATHS_TO_CLOSE = 2; // breaths before the bedtime note appears
