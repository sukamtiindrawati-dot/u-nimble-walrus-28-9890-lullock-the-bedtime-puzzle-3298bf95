// Everything the player sees: a moonlit forest clearing drawn on one canvas.
// The palette is soft and low-contrast on purpose, and it darkens smoothly
// as fireflies come home, never in a jump.
import { CENTRE, DIM_END, DIM_START, RING_NAMES, RING_RADII, VIEW } from './config.js';
import { fireflyAngle, progressOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';

const TWO_PI = Math.PI * 2;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function dimOf(world) {
  return lerp(DIM_START, DIM_END, progressOf(world));
}

function drawSky(ctx, world, time) {
  const dim = dimOf(world);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, `rgb(${Math.round(lerp(38, 10, dim))}, ${Math.round(lerp(52, 18, dim))}, ${Math.round(lerp(84, 38, dim))})`);
  sky.addColorStop(1, `rgb(${Math.round(lerp(20, 6, dim))}, ${Math.round(lerp(30, 10, dim))}, ${Math.round(lerp(52, 22, dim))})`);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars, twinkling slowly, fading as the night deepens.
  for (const star of world.stars) {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.4 + star.phase));
    ctx.globalAlpha = (1 - dim * 0.7) * twinkle;
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TWO_PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A low, sleepy moon, high in the middle of the sky where it crowds no text.
  const moonGlow = ctx.createRadialGradient(640, 82, 8, 640, 82, 90);
  moonGlow.addColorStop(0, `rgba(240, 236, 200, ${0.85 - dim * 0.4})`);
  moonGlow.addColorStop(1, 'rgba(240, 236, 200, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(540, -18, 200, 200);
  ctx.fillStyle = `rgba(244, 240, 210, ${0.95 - dim * 0.35})`;
  ctx.beginPath();
  ctx.arc(640, 82, 34, 0, TWO_PI);
  ctx.fill();
}

function drawTrees(ctx, world) {
  const dim = dimOf(world);
  ctx.fillStyle = `rgba(12, 24, 18, ${0.9})`;
  // Far pines along the bottom, soft silhouettes.
  for (let i = 0; i < 14; i += 1) {
    const x = 30 + i * 92;
    const h = 120 + ((i * 37) % 70);
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height);
    ctx.lineTo(x + 34, VIEW.height - h);
    ctx.lineTo(x + 68, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  // The pond at the centre, catching the moon.
  const pond = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 4, CENTRE.x, CENTRE.y, 90);
  pond.addColorStop(0, `rgba(120, 150, 190, ${0.5 - dim * 0.25})`);
  pond.addColorStop(1, 'rgba(40, 60, 90, 0)');
  ctx.fillStyle = pond;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, 90, 0, TWO_PI);
  ctx.fill();
  ctx.fillStyle = `rgba(210, 225, 245, ${0.55 - dim * 0.25})`;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('the still pond', CENTRE.x, CENTRE.y + 4);
}

function drawRing(ctx, world, ringIndex, time) {
  const ring = world.rings[ringIndex];
  const dim = dimOf(world);
  const selected = world.selectedRing === ringIndex;
  // The branch circle itself.
  ctx.strokeStyle = selected ? `rgba(190, 220, 180, ${0.95 - dim * 0.3})` : `rgba(120, 150, 115, ${0.75 - dim * 0.25})`;
  ctx.lineWidth = selected ? 7 : 5;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, ring.radius, 0, TWO_PI);
  ctx.stroke();
  // Leaves dotted along the branch.
  ctx.fillStyle = `rgba(90, 130, 95, ${0.8 - dim * 0.3})`;
  for (let i = 0; i < 16; i += 1) {
    const a = ring.angle + (i * TWO_PI) / 16;
    const lx = CENTRE.x + Math.cos(a) * ring.radius;
    const ly = CENTRE.y + Math.sin(a) * ring.radius;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 9, 4.5, a + 0.6, 0, TWO_PI);
    ctx.fill();
  }
  // The jars: little glass homes waiting at fixed angles.
  for (const firefly of ring.fireflies) {
    const jx = CENTRE.x + Math.cos(firefly.jarAngle) * ring.radius;
    const jy = CENTRE.y + Math.sin(firefly.jarAngle) * ring.radius;
    ctx.strokeStyle = `rgba(220, 230, 200, ${0.85 - dim * 0.2})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(jx - 13, jy - 15, 26, 30, 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(jx - 10, jy - 15);
    ctx.lineTo(jx + 10, jy - 15);
    ctx.stroke();
    if (firefly.settled) {
      const glow = ctx.createRadialGradient(jx, jy, 2, jx, jy, 26);
      glow.addColorStop(0, 'rgba(255, 230, 130, 0.95)');
      glow.addColorStop(1, 'rgba(255, 230, 130, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(jx, jy, 26, 0, TWO_PI);
      ctx.fill();
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.arc(jx, jy - 2, 6, 0, TWO_PI);
      ctx.fill();
    }
  }
  // The travelling fireflies, glowing softly as they ride the branch.
  for (const firefly of ring.fireflies) {
    if (firefly.settled) continue;
    const a = fireflyAngle(ring, firefly);
    const fx = CENTRE.x + Math.cos(a) * ring.radius;
    const fy = CENTRE.y + Math.sin(a) * ring.radius;
    const twinkle = 0.7 + 0.3 * Math.sin(time * 2 + firefly.twinkle);
    const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 22);
    glow.addColorStop(0, `rgba(255, 232, 140, ${0.9 * twinkle})`);
    glow.addColorStop(1, 'rgba(255, 232, 140, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fx, fy, 22, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(fx, fy, firefly.size, 0, TWO_PI);
    ctx.fill();
  }
}

function drawHud(ctx, world, soundOn) {
  const dim = dimOf(world);
  ctx.textAlign = 'left';
  ctx.fillStyle = `rgba(235, 238, 250, ${0.92 - dim * 0.2})`;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('Nightfall Puzzle', 28, 44);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = `rgba(210, 218, 240, ${0.8 - dim * 0.15})`;
  ctx.fillText('Turn a branch slowly — guide each firefly home to its jar.', 28, 70);
  ctx.fillText(`${RING_NAMES[world.selectedRing]} — drag it, or press ← →`, 28, 94);
  ctx.textAlign = 'right';
  ctx.fillStyle = `rgba(255, 232, 140, ${0.95 - dim * 0.2})`;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`${world.settledCount} of ${world.totalFireflies} fireflies home`, VIEW.width - 28, 44);
  ctx.fillStyle = `rgba(210, 218, 240, ${0.75 - dim * 0.15})`;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(soundOn ? 'crickets: on  (S to hush)' : 'crickets: hushed  (S to wake)', VIEW.width - 28, 70);
  ctx.fillText('no score · no timer · nothing to lose', VIEW.width - 28, 94);
  // A thin, calm progress line: the night deepening, drawn as a moonlit thread.
  const w = 320;
  const x0 = VIEW.width / 2 - w / 2;
  ctx.strokeStyle = 'rgba(220, 228, 250, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, VIEW.height - 28);
  ctx.lineTo(x0 + w, VIEW.height - 28);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 232, 140, 0.9)';
  ctx.beginPath();
  ctx.moveTo(x0, VIEW.height - 28);
  ctx.lineTo(x0 + w * progressOf(world), VIEW.height - 28);
  ctx.stroke();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(8, 14, 28, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2ead0';
  ctx.font = 'italic 54px Georgia, serif';
  ctx.fillText('Nightfall Puzzle', VIEW.width / 2, 250);
  ctx.fillStyle = 'rgba(225, 232, 250, 0.9)';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A slow puzzle for bedtime.', VIEW.width / 2, 296);
  ctx.fillText('Turn the branches. Guide the fireflies home.', VIEW.width / 2, 328);
  ctx.fillText('As each one settles, the forest dims and the crickets quiet.', VIEW.width / 2, 360);
  ctx.fillStyle = '#ffe98a';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Click anywhere, or press Enter, to begin the slow turn', VIEW.width / 2, 440);
  ctx.fillStyle = 'rgba(210, 218, 240, 0.75)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Mouse or ← → to turn · 1 2 3 to choose a branch · S to hush the crickets', VIEW.width / 2, 486);
}

function drawBreath(ctx, breathPhase, breathWord, breathCount, noteShown) {
  ctx.fillStyle = 'rgba(6, 10, 22, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  // The breathing circle: it grows as you breathe in, shrinks as you breathe out.
  const r = 46 + breathPhase * 72;
  const glow = ctx.createRadialGradient(VIEW.width / 2, 300, 10, VIEW.width / 2, 300, r + 40);
  glow.addColorStop(0, 'rgba(255, 232, 140, 0.5)');
  glow.addColorStop(1, 'rgba(255, 232, 140, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(VIEW.width / 2, 300, r + 40, 0, TWO_PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 232, 140, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(VIEW.width / 2, 300, r, 0, TWO_PI);
  ctx.stroke();
  ctx.fillStyle = '#f2ead0';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText(noteShown ? 'Good night.' : breathWord, VIEW.width / 2, 310);
  ctx.fillStyle = 'rgba(225, 232, 250, 0.85)';
  ctx.font = '19px Georgia, serif';
  if (noteShown) {
    ctx.fillText('Every firefly is home. The jars glow softly, the crickets have gone quiet.', VIEW.width / 2, 440);
    ctx.fillText('The forest is asleep now. Put this down, close your eyes, and sleep well.', VIEW.width / 2, 472);
    ctx.fillStyle = '#ffe98a';
    ctx.fillText('Press R to begin another slow night', VIEW.width / 2, 530);
  } else {
    ctx.fillText(`Slow breath ${breathCount + 1} of 2 — in through the nose, out through the mouth.`, VIEW.width / 2, 440);
    ctx.fillText('There is nowhere left to go tonight.', VIEW.width / 2, 472);
  }
}

/** Draw one frame of the session. */
export function render(ctx, world, screen, breath, soundOn) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, world, world.elapsed);
  drawTrees(ctx, world);
  for (let i = 0; i < world.rings.length; i += 1) drawRing(ctx, world, i, world.elapsed);
  if (screen === SCREEN_TITLE) {
    drawHud(ctx, world, soundOn);
    drawTitle(ctx, world);
    return;
  }
  drawHud(ctx, world, soundOn);
  if (screen === SCREEN_BREATH) {
    drawBreath(ctx, breath.phase, breath.word, breath.count, breath.noteShown);
  }
}
