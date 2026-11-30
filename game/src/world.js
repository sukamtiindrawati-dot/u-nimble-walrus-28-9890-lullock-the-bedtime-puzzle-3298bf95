// The puzzle itself: three rings of branches turning slowly around a pond,
// each carrying fireflies that belong in the glass jars waiting on the ring.
// A firefly is home when its ring has been turned until it meets its jar.
// There is no score, no timer and no fail state: settling is the whole game.
import { CENTRE, FIREFLIES_PER_RING, MAX_TURN_SPEED, RING_RADII, SNAP_WINDOW, TURN_EASE } from './config.js';
import { mulberry32 } from './random.js';

const TWO_PI = Math.PI * 2;

function wrapAngle(angle) {
  let a = angle % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a < -Math.PI) a += TWO_PI;
  return a;
}

/** One firefly: its angle on its ring, and the fixed angle of the jar it belongs to. */
function makeFirefly(rng, ringIndex, slot, ringOffset) {
  // Jars wait at spread-out angles; every firefly on one ring starts the same
  // turn away from its jar, so one slow turn of the ring brings all three home together.
  const jarAngle = -Math.PI / 2 + slot * (TWO_PI / FIREFLIES_PER_RING) + ringIndex * 0.7;
  return {
    angle: wrapAngle(jarAngle + ringOffset),
    jarAngle: wrapAngle(jarAngle),
    settled: false,
    settleEase: 0,
    twinkle: rng() * TWO_PI,
    size: 5 + rng() * 2.5,
  };
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const rings = RING_RADII.map((radius, ringIndex) => {
    // How far this ring must be turned to bring its fireflies home: a different
    // slow turn for each ring, so the player finds each one in turn.
    const ringOffset = (0.9 + rng() * 1.2) * (ringIndex % 2 === 0 ? 1 : -1);
    return {
      radius,
      angle: rng() * TWO_PI, // where the ring sits now
      targetAngle: 0, // where the player is turning it toward
      fireflies: Array.from({ length: FIREFLIES_PER_RING }, (_, slot) => makeFirefly(rng, ringIndex, slot, ringOffset)),
    };
  });
  for (const ring of rings) ring.targetAngle = ring.angle;
  // Star positions for the sky, fixed by the seed.
  const stars = Array.from({ length: 90 }, () => ({
    x: rng() * 1280,
    y: rng() * 330,
    r: 0.6 + rng() * 1.4,
    phase: rng() * TWO_PI,
  }));
  return {
    seed,
    rings,
    stars,
    settledCount: 0,
    totalFireflies: RING_RADII.length * FIREFLIES_PER_RING,
    selectedRing: 1,
    elapsed: 0,
    finished: false,
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
}

/** How far through the wind-down the session is: 0 at the first turn, 1 when every firefly is home. */
export function progressOf(world) {
  return world.totalFireflies === 0 ? 0 : world.settledCount / world.totalFireflies;
}

/** The absolute angle of a firefly on the canvas, given its ring's turn. */
export function fireflyAngle(ring, firefly) {
  return wrapAngle(ring.angle + firefly.angle);
}

/** Turn a ring toward its target at the puzzle's gentle pace, and settle any firefly that meets its jar. */
export function stepWorld(world, dt) {
  world.elapsed += dt;
  for (const ring of world.rings) {
    const diff = wrapAngle(ring.targetAngle - ring.angle);
    const step = Math.max(-MAX_TURN_SPEED * dt, Math.min(MAX_TURN_SPEED * dt, diff * TURN_EASE * dt));
    ring.angle = wrapAngle(ring.angle + step);
    for (const firefly of ring.fireflies) {
      if (firefly.settled) {
        firefly.settleEase = Math.min(1, firefly.settleEase + dt * 0.8);
        continue;
      }
      const gap = Math.abs(wrapAngle(fireflyAngle(ring, firefly) - firefly.jarAngle));
      const nearlyStill = Math.abs(diff) < 0.02;
      if (gap < SNAP_WINDOW && nearlyStill) {
        firefly.settled = true;
        world.settledCount += 1;
      }
    }
  }
  if (world.settledCount >= world.totalFireflies) world.finished = true;
}

/** Nudge a ring's target by a small turn; the ring itself follows slowly. */
export function turnRing(world, ringIndex, delta) {
  const ring = world.rings[ringIndex];
  if (!ring) return;
  ring.targetAngle = wrapAngle(ring.targetAngle + delta);
  world.selectedRing = ringIndex;
}

/** For screenshots: quietly settle `count` fireflies into their jars, as if the player had turned the rings. */
export function settleFireflies(world, count) {
  let left = count;
  for (const ring of world.rings) {
    for (const firefly of ring.fireflies) {
      if (left <= 0) return;
      if (!firefly.settled) {
        firefly.settled = true;
        firefly.settleEase = 1;
        ring.angle = wrapAngle(firefly.jarAngle - firefly.angle);
        ring.targetAngle = ring.angle;
        world.settledCount += 1;
        left -= 1;
      }
    }
  }
  if (world.settledCount >= world.totalFireflies) world.finished = true;
}

export { CENTRE };
