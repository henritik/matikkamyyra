/**
 * Yleiset apufunktiot: DOM-haku, satunnaisluvut ja lukujen muotoilu.
 */
export const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const rr = (a, b) => a + Math.random() * (b - a);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const shuf = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const fmt = (n) => String(+(+n).toFixed(1)).replace(".", ",");
export const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
export function show(id) {
  $$(".scr").forEach((s) => s.classList.toggle("on", s.id === id));
}
export function re(el, c) {
  if (!el) return;
  el.classList.remove(c);
  void el.getBoundingClientRect();
  el.classList.add(c);
}
