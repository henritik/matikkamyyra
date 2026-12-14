/**
 * Generatiivinen taustamusiikki: pehmeät soinnut ja harva soittorasiamelodia, kenttäkohtainen sävellaji.
 */
import { pick } from "./util.js";
import { S } from "./storage.js";
import { ac, ctx } from "./audio.js";
const PROG = [
  { ch: [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 55, 62]], bpm: 64 },
  { ch: [[45, 52, 60, 67], [41, 48, 57, 64], [48, 55, 64, 67], [43, 50, 59, 62]], bpm: 60 },
  { ch: [[50, 57, 66, 69], [52, 59, 66, 71], [50, 57, 64, 69], [47, 54, 62, 66]], bpm: 62 },
  { ch: [[43, 50, 59, 62], [48, 55, 64, 67], [40, 47, 55, 59], [50, 57, 62, 66]], bpm: 70 },
  { ch: [[51, 58, 67, 74], [48, 55, 63, 70], [44, 51, 60, 67], [46, 53, 62, 65]], bpm: 54 },
  { ch: [[50, 57, 64, 69], [47, 54, 62, 66], [43, 50, 59, 62], [45, 52, 61, 64]], bpm: 56 },
  { ch: [[53, 60, 69, 72], [50, 57, 65, 69], [46, 53, 62, 65], [48, 55, 64, 67]], bpm: 76 }
];
export const M = { on: false, g: null, in: null, t: 0, step: 0, timer: 0, last: 76, live: [], prog: PROG[0] };
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
let BEAT = 60 / 62;
function mBuild(c) {
  M.g = c.createGain();
  M.g.gain.value = 0;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2e3;
  M.in = c.createGain();
  M.in.connect(lp);
  lp.connect(M.g);
  const dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
  dl.delayTime.value = 0.72;
  fb.gain.value = 0.32;
  wet.gain.value = 0.28;
  lp.connect(dl);
  dl.connect(fb);
  fb.connect(dl);
  dl.connect(wet);
  wet.connect(M.g);
  M.g.connect(c.destination);
}
function pad(c, f, t, d) {
  [["triangle", 0], ["sine", 4]].forEach(([ty, det]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = ty;
    o.frequency.value = f;
    o.detune.value = det;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.011, t + 1.6);
    g.gain.setValueAtTime(0.011, t + d - 2);
    g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(g);
    g.connect(M.in);
    o.start(t);
    o.stop(t + d + 0.1);
    const v = { o, g };
    M.live.push(v);
    o.onended = () => {
      M.live = M.live.filter((x) => x !== v);
    };
  });
}
function bell(c, f, t, v) {
  [[1, v], [2, v * 0.25], [3, v * 0.06]].forEach(([h, a]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.value = f * h;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(a, t + 0.015);
    g.gain.exponentialRampToValueAtTime(4e-4, t + 2.2 / h);
    o.connect(g);
    g.connect(M.in);
    o.start(t);
    o.stop(t + 2.3);
  });
}
function sched() {
  const c = ctx();
  if (!c || !M.on) return;
  BEAT = 60 / M.prog.bpm;
  while (M.t < c.currentTime + 1.5) {
    const bar = Math.floor(M.step / 4), b = M.step % 4, ch = M.prog.ch[Math.floor(bar / 2) % 4];
    if (b === 0 && bar % 2 === 0) {
      ch.forEach((m) => pad(c, mf(m), M.t, BEAT * 8));
      pad(c, mf(ch[0] - 12), M.t, BEAT * 8);
    }
    const cand = ch.flatMap((m) => [m + 12, m + 24]).filter((x) => x >= 67 && x <= 84).sort((x, y) => Math.abs(x - M.last) - Math.abs(y - M.last)).slice(0, 3);
    if (cand.length && bar % 8 !== 7 && Math.random() < (b === 0 ? 0.7 : b === 2 ? 0.45 : 0.2)) {
      const n = pick(cand);
      M.last = n;
      bell(c, mf(n), M.t, 0.03);
      if (Math.random() < 0.18) bell(c, mf(pick(cand)), M.t + BEAT / 2, 0.022);
    }
    M.t += BEAT;
    M.step++;
  }
}
export function mStart() {
  if (!S.mus || M.on) return;
  const c = ctx();
  if (!c) return;
  if (!M.g) mBuild(c);
  M.on = true;
  M.g.gain.cancelScheduledValues(c.currentTime);
  M.g.gain.setTargetAtTime(1, c.currentTime, 1.5);
  M.t = c.currentTime + 0.15;
  M.step = 0;
  sched();
  M.timer = setInterval(sched, 250);
}
export function mStop() {
  if (!M.on) return;
  M.on = false;
  clearInterval(M.timer);
  if (ac && M.g) {
    M.g.gain.cancelScheduledValues(ac.currentTime);
    M.g.gain.setTargetAtTime(0, ac.currentTime, 0.35);
  }
}
export function musicWorld(i) {
  if (M.prog === PROG[i]) return;
  M.prog = PROG[i];
  if (!M.on || !ac) return;
  const n = ac.currentTime;
  M.live.forEach(({ o, g }) => {
    g.gain.cancelScheduledValues(n);
    g.gain.setTargetAtTime(0, n, 0.4);
    try {
      o.stop(n + 2);
    } catch (e) {
    }
  });
  M.live = [];
  M.step = 0;
  M.t = n + 0.6;
}
