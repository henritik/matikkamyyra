/**
 * Konfetti (canvas) ja koko ruudun yli kulkevat tehosteet.
 */
import { $, RM, pick } from "./util.js";
import { sp } from "./engine.js";
const cv = $("#cf"), cx = cv.getContext("2d");
let P = [], raf = 0;
function rs() {
  const d = devicePixelRatio || 1;
  cv.width = innerWidth * d;
  cv.height = innerHeight * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener("resize", rs);
rs();
const CC = ["#ff5d8f", "#ffc83d", "#4dd4ff", "#7cdb5a", "#b48cff", "#ff9f43"];
function part(x, y, vx, vy, cols) {
  return { x, y, vx, vy, r: Math.random() * 6, s: 5 + Math.random() * 7, c: pick(cols || CC), l: 1, t: Math.random() < 0.35, w: Math.random() * 0.3 - 0.15 };
}
export function burst(x, y, n = 40, sp2 = 9, cols) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = sp2 * (0.35 + Math.random());
    P.push(part(x, y, Math.cos(a) * v, Math.sin(a) * v - 4, cols));
  }
  go();
}
export function rain(n) {
  if (RM) return;
  for (let i = 0; i < n; i++) P.push(part(Math.random() * innerWidth, -20 - Math.random() * innerHeight * 0.6, Math.random() * 2 - 1, 1 + Math.random() * 3));
  go();
}
function go() {
  if (!raf) raf = requestAnimationFrame(tick);
}
function star5(s) {
  cx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? s * 0.45 : s, a = i * Math.PI / 5 - Math.PI / 2;
    cx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  cx.fill();
}
function tick() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  P = P.filter((p) => p.l > 0 && p.y < innerHeight + 40);
  for (const p of P) {
    p.vy = Math.min(p.vy + 0.22, 6);
    p.vx *= 0.985;
    p.x += p.vx + Math.sin(p.r) * 0.6;
    p.y += p.vy;
    p.r += p.w;
    p.l -= 5e-3;
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.r);
    cx.globalAlpha = Math.min(1, p.l * 2.5);
    cx.fillStyle = p.c;
    if (p.t) star5(p.s * 0.8);
    else cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    cx.restore();
  }
  raf = P.length ? requestAnimationFrame(tick) : 0;
}
export function fx(html, cls, ms) {
  const e = document.createElement("div");
  e.className = "fx " + cls;
  e.innerHTML = html;
  $("#fx").append(e);
  setTimeout(() => e.remove(), ms);
}
