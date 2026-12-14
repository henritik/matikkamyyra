/**
 * Ääniefektit ja eläinten äänet Web Audio API:lla. Ääniä ei ladata tiedostoista, vaan ne syntetisoidaan.
 */
import { S } from "./storage.js";
export let ac = null;
export function ctx() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended" && !document.hidden) ac.resume();
    return ac;
  } catch (e) {
    return null;
  }
}
export function au() {
  return S.snd ? ctx() : null;
}
export function tone(f, t = 0, d = 0.15, type = "sine", v = 0.16, f2) {
  const c = au();
  if (!c) return;
  const n = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, n);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d);
  g.gain.setValueAtTime(0, n);
  g.gain.linearRampToValueAtTime(v, n + 0.012);
  g.gain.exponentialRampToValueAtTime(1e-3, n + d);
  o.connect(g);
  g.connect(c.destination);
  o.start(n);
  o.stop(n + d + 0.05);
}
function noise(c, t, d, v, fq) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b;
  f.type = "bandpass";
  f.frequency.value = fq;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(1e-3, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(c.destination);
  s.start(t);
}
export const SFX = {
  tap: (i) => tone(440 * Math.pow(2, Math.min(i, 24) / 12), 0, 0.13, "triangle", 0.14),
  ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.24, "triangle", 0.15)),
  no: () => {
    tone(320, 0, 0.16, "square", 0.05);
    tone(230, 0.12, 0.24, "square", 0.05);
  },
  up: () => {
    for (let i = 0; i < 9; i++) tone(400 + i * 85, i * 0.05, 0.13, "triangle", 0.11);
  },
  win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.32, "triangle", 0.15)),
  boing: () => tone(200, 0, 0.35, "sine", 0.15, 760),
  gig: () => [880, 990, 880, 1100].forEach((f, i) => tone(f, i * 0.07, 0.09, "sine", 0.1)),
  pop: () => tone(600, 0, 0.1, "sine", 0.13, 1200),
  jump: () => tone(330, 0, 0.2, "sine", 0.1, 700),
  hop: () => tone(520, 0, 0.1, "sine", 0.07, 780),
  chime: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.25, "sine", 0.07)),
  thunk: (i) => tone(260 - i * 8, 0, 0.09, "triangle", 0.12, 170),
  creak: () => tone(170, 0, 0.5, "sawtooth", 0.03, 420),
  honk: () => {
    tone(392, 0, 0.18, "square", 0.05);
    tone(392, 0.24, 0.25, "square", 0.05);
  },
  buzz: () => tone(220, 0, 0.6, "sawtooth", 0.03, 240),
  kraa: () => {
    tone(700, 0, 0.16, "sawtooth", 0.04, 400);
    tone(650, 0.22, 0.18, "sawtooth", 0.04, 380);
  },
  yawn: () => tone(320, 0, 0.8, "triangle", 0.08, 140),
  whoosh: () => tone(260, 0, 0.45, "sine", 0.1, 900),
  rumble: () => {
    const c = au();
    if (!c) return;
    for (let i = 0; i < 7; i++) noise(c, c.currentTime + i * 0.08, 0.14, 0.2, 160 + Math.random() * 220);
    tone(90, 0, 0.6, "sine", 0.12, 50);
  }
};
export const VOX = {
  pupu: () => {
    tone(300, 0, 0.18, "sine", 0.13, 900);
    tone(500, 0.17, 0.15, "sine", 0.1, 1100);
  },
  tipu: () => [0, 0.13, 0.26].forEach((t) => tone(2300, t, 0.07, "sine", 0.08, 3100)),
  possu: () => {
    tone(150, 0, 0.22, "sawtooth", 0.05, 95);
    tone(160, 0.27, 0.2, "sawtooth", 0.05, 100);
  },
  sammakko: () => [0, 0.09, 0.18, 0.27].forEach((t) => tone(190, t, 0.06, "square", 0.045, 140)),
  siili: () => {
    const c = au();
    if (c) [0, 0.11, 0.22].forEach((t) => noise(c, c.currentTime + t, 0.07, 0.14, 2600));
  },
  pollo: () => {
    tone(430, 0, 0.3, "sine", 0.12, 390);
    tone(430, 0.42, 0.45, "sine", 0.12, 370);
  },
  kissa: () => {
    tone(620, 0, 0.18, "triangle", 0.1, 920);
    tone(920, 0.18, 0.28, "triangle", 0.1, 520);
  },
  leppis: () => [0, 0.07, 0.14].forEach((t, i) => tone(1600 + i * 300, t, 0.1, "sine", 0.06))
};
