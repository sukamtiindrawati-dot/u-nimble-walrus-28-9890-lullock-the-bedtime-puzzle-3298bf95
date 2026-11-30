// The sound of the forest: a soft cricket chorus and a low night drone,
// both synthesised live with WebAudio, so the game ships no sound files
// and needs no network. The chorus only ever gets quieter as the forest dims.
import { VOLUME_END, VOLUME_START } from './config.js';

let audio = null;
let master = null;
let cricketGain = null;
let droneGain = null;
let enabled = true;
let started = false;

function chirpVoice(context, destination, baseHz) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = 'sine';
  osc.frequency.value = baseHz;
  gain.gain.value = 0;
  osc.connect(gain);
  gain.connect(destination);
  osc.start();
  return { osc, gain };
}

/** Start the chorus. Browsers only allow sound after a gesture, so this is called from the first click or key. */
export function startCrickets() {
  if (started) {
    if (audio && audio.state === 'suspended') audio.resume();
    return;
  }
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    audio = context;
    master = context.createGain();
    master.gain.value = enabled ? 1 : 0;
    master.connect(context.destination);
    cricketGain = context.createGain();
    cricketGain.gain.value = VOLUME_START;
    cricketGain.connect(master);
    droneGain = context.createGain();
    droneGain.gain.value = 0.05;
    droneGain.connect(master);
    // Three crickets at different pitches, each chirping in slow pulses.
    const voices = [chirpVoice(context, cricketGain, 4200), chirpVoice(context, cricketGain, 4800), chirpVoice(context, cricketGain, 3600)];
    voices.forEach((voice, i) => {
      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = 0.9 + i * 0.35;
      lfoGain.gain.value = 0.05;
      lfo.connect(lfoGain);
      lfoGain.connect(voice.gain.gain);
      lfo.start();
      voice.gain.gain.value = 0.045;
    });
    // A low, slow drone underneath, like wind in far trees.
    const drone = context.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 82;
    drone.connect(droneGain);
    drone.start();
    started = true;
  } catch {
    started = false;
  }
}

/** Let the chorus fade with the light: quieter with every firefly that comes home. */
export function setQuiet(progress) {
  if (!cricketGain || !audio) return;
  const target = VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
  cricketGain.gain.setTargetAtTime(target, audio.currentTime, 1.2);
  if (droneGain) droneGain.gain.setTargetAtTime(0.05 * (1 - progress * 0.6), audio.currentTime, 1.2);
}

export function toggleSound() {
  enabled = !enabled;
  if (master && audio) master.gain.setTargetAtTime(enabled ? 1 : 0, audio.currentTime, 0.2);
  return enabled;
}

export function soundOn() {
  return enabled;
}
