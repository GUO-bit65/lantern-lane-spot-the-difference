// Tiny synthesized sound kit — no audio files, everything is oscillators.
// A warm pentatonic chime climbs with each find, so a streak literally
// sounds like it is going somewhere.

let context = null;
let enabled = true;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, duration, type = "sine", volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx || !enabled) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

export function playFind(streak) {
  const note = SCALE[Math.min(streak, SCALE.length - 1)];
  tone(note, 0, 0.5, "sine", 0.2);
  tone(note * 2, 0.02, 0.35, "triangle", 0.07);
  tone(note * 1.5, 0.09, 0.4, "sine", 0.1);
}

export function playMiss() {
  tone(196, 0, 0.22, "triangle", 0.14);
  tone(164.81, 0.08, 0.3, "triangle", 0.12);
}

export function playHint() {
  tone(1318.51, 0, 0.3, "sine", 0.1);
  tone(1760, 0.12, 0.4, "sine", 0.1);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
    tone(freq, i * 0.13, 0.7, "triangle", 0.16);
    tone(freq * 2, i * 0.13, 0.4, "sine", 0.05);
  });
}

export function playLose() {
  [392, 329.63, 261.63].forEach((freq, i) => tone(freq, i * 0.2, 0.55, "triangle", 0.13));
}

export function playTick() {
  tone(1174.66, 0, 0.08, "square", 0.035);
}

export function setSoundEnabled(value) {
  enabled = value;
  if (enabled) ensureContext();
}

export function soundEnabled() {
  return enabled;
}
