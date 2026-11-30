// Mouse and keyboard: drag a branch to turn it, arrow keys to nudge it,
// number keys to choose a branch. Dragging only ever sets a target angle;
// the ring itself always turns at the puzzle's gentle pace.
import { CENTRE, RING_RADII } from './config.js';
import { turnRing } from './world.js';

function ringAtPoint(x, y) {
  const dx = x - CENTRE.x;
  const dy = y - CENTRE.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  let best = 0;
  let bestGap = Infinity;
  for (let i = 0; i < RING_RADII.length; i += 1) {
    const gap = Math.abs(dist - RING_RADII[i]);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  }
  return bestGap < 46 ? best : -1;
}

function angleAtPoint(x, y) {
  return Math.atan2(y - CENTRE.y, x - CENTRE.x);
}

export function attachInput(canvas, world, hooks) {
  let dragRing = -1;
  let lastAngle = 0;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    hooks.onGesture();
    const p = toCanvas(event);
    const ring = ringAtPoint(p.x, p.y);
    if (ring === -1) {
      hooks.onCanvasTap();
      return;
    }
    dragRing = ring;
    world.selectedRing = ring;
    lastAngle = angleAtPoint(p.x, p.y);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragRing === -1) return;
    const p = toCanvas(event);
    const angle = angleAtPoint(p.x, p.y);
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // A drag is a wish, not a spin: each move only nudges the target a little.
    turnRing(world, dragRing, Math.max(-0.12, Math.min(0.12, delta)));
    lastAngle = angle;
  });

  const endDrag = () => {
    dragRing = -1;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    hooks.onGesture();
    if (event.key === 'ArrowLeft') {
      turnRing(world, world.selectedRing, -0.14);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      turnRing(world, world.selectedRing, 0.14);
      event.preventDefault();
    } else if (event.key === '1' || event.key === '2' || event.key === '3') {
      world.selectedRing = Number(event.key) - 1;
    } else {
      hooks.onKey(event.key);
    }
  });
}
