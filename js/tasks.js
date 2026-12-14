/**
 * Laskutehtävät: generointi vaikeustason mukaan, eläinkuvat, vastausvaihtoehdot ja yhdessä laskeminen.
 */
import { $, $$, fmt, pick, re, rnd, shuf } from "./util.js";
import { AN, cnt } from "./data.js";
import { S } from "./storage.js";
import { SFX, VOX } from "./audio.js";
import { svgA } from "./art.js";
import { G, lock } from "./state.js";
import { say } from "./engine.js";
import { bad, good } from "./gameplay.js";
export function gen(w, lv) {
  const q = { an: "pupu", t: "add" }, r = Math.random();
  if (w === 0) {
    const m = [4, 5, 6, 8, 10][lv], s = rnd(2, m);
    q.a = rnd(1, s - 1);
    q.b = s - q.a;
  } else if (w === 1) {
    const m = [6, 7, 8, 9, 10][lv];
    if (r < 0.45) {
      q.t = "sub";
      q.a = rnd(3, m);
      q.b = rnd(1, q.a - 1);
    } else {
      const s = rnd(3, m);
      q.a = rnd(1, s - 1);
      q.b = s - q.a;
    }
  } else if (w === 2) {
    const m = [12, 14, 16, 18, 20][lv];
    if (r < 0.45) {
      q.t = "sub";
      q.a = rnd(11, m);
      q.b = lv < 2 ? rnd(1, q.a - 10) : rnd(2, Math.min(9, q.a - 2));
    } else {
      const s = rnd(11, m);
      q.a = lv < 2 ? rnd(10, s - 1) : rnd(Math.max(2, s - 9), s - 2);
      q.b = s - q.a;
    }
  } else if (w === 3) {
    q.t = "mul";
    const g = [[2, 3, 1, 3], [2, 4, 2, 4], [2, 5, 2, 5], [2, 6, 2, 7], [3, 7, 3, 9]][lv];
    q.a = rnd(g[0], g[1]);
    q.b = rnd(g[2], g[3]);
  } else if (w === 5) {
    const k = pick(["add", "add", "sub", "sub", "mul"]), m = [30, 35, 40, 45, 50][lv];
    if (k === "add") {
      const s = rnd(15, m);
      q.a = rnd(5, s - 3);
      q.b = s - q.a;
    } else if (k === "sub") {
      q.t = "sub";
      q.a = rnd(15, m);
      q.b = rnd(3, Math.min(q.a - 2, lv > 2 ? 25 : 15));
    } else {
      q.t = "mul";
      q.a = rnd(2, 3 + lv);
      q.b = rnd(2, Math.min(9, 5 + lv));
    }
  } else if (w === 6) {
    const k = pick(["mul", "mul", "mul", "big", "hadd", "hcnt"]);
    if (k === "mul") {
      q.t = "mul";
      q.a = rnd(3, Math.min(9, 5 + lv));
      q.b = rnd(3, Math.min(10, 6 + lv));
    } else if (k === "big") {
      q.t = "sub";
      q.a = rnd(40, [60, 70, 80, 90, 100][lv]);
      q.b = rnd(11, Math.min(q.a - 10, 49));
    } else if (k === "hadd") {
      q.t = "hadd";
      const m = 4 + lv;
      do {
        q.a = rnd(2, 2 * m) / 2;
        q.b = rnd(2, 2 * m) / 2;
      } while (q.a % 1 === 0 && q.b % 1 === 0);
    } else {
      q.t = "hcnt";
      q.n = 2 * rnd(4, 6 + lv) + (Math.random() < 0.5 ? 1 : 0);
    }
  } else {
    const k = pick(["hadd", "hadd", "hcnt", "big", "big", "mul"]);
    if (k === "hadd") {
      q.t = "hadd";
      const m = 2 + lv;
      do {
        q.a = rnd(1, 2 * m) / 2;
        q.b = rnd(1, 2 * m) / 2;
      } while (q.a % 1 === 0 && q.b % 1 === 0);
    } else if (k === "hcnt") {
      q.t = "hcnt";
      q.n = 2 * rnd(1, 2 + lv) + (lv > 1 && Math.random() < 0.5 ? 1 : 0);
    } else if (k === "big") {
      const m = [30, 40, 60, 80, 100][lv];
      if (lv >= 2 && r < 0.4) {
        q.t = "sub";
        q.a = rnd(20, m);
        q.b = rnd(2, Math.min(q.a - 5, lv > 3 ? 39 : 19));
      } else {
        const s = rnd(20, m);
        q.a = rnd(10, s - 2);
        q.b = s - q.a;
      }
    } else {
      q.t = "mul";
      q.a = rnd(2, Math.min(8, 4 + lv));
      q.b = rnd(3, Math.min(9, 5 + lv));
    }
  }
  q.ans = q.t === "sub" ? q.a - q.b : q.t === "mul" ? q.a * q.b : q.t === "hcnt" ? q.n / 2 : q.a + q.b;
  return q;
}
export function promptOf(q) {
  const A = q.an;
  switch (q.t) {
    case "add":
      return pick([`Montako ${AN[A][1]} on yhteensä?`, `${cnt(q.a, A)} ja ${cnt(q.b, A)}. Montako yhteensä?`]);
    case "sub":
      return `${cnt(q.a, A)} leikki. ${q.b} lähti kotiin. Montako jäi?`;
    case "mul":
      return `${q.a} koria, joissa kussakin ${cnt(q.b, A)}. Montako yhteensä?`;
    case "hadd":
      return `Montako ${AN[A][1]} yhteensä? Kaksi puolikasta tekee yhden kokonaisen!`;
    default:
      return `${q.n} puolikasta ${AN[A][1]}. Montako kokonaista niistä tulee?`;
  }
}
export function eqOf(q) {
  const m = { add: "+", hadd: "+", sub: "−", mul: "×" };
  return (q.t === "hcnt" ? `${q.n} × ½` : `${fmt(q.a)} ${m[q.t]} ${fmt(q.b)}`) + ' = <span class="qm" id="qm">?</span>';
}
const an = (a, c = "") => `<span class="an ${c}">${svgA(a)}</span>`;
const half = (a) => `<span class="an half"><svg viewBox="0 0 100 100"><use href="#a-${a}" class="gh"/><g clip-path="url(#hc)"><use href="#a-${a}"/></g><path d="M50 2v96" stroke="#3b2a20" stroke-width="3" stroke-dasharray="6 6"/></svg></span>`;
function group(n, a, gone = 0) {
  let h = "", idx = 0;
  const cut = n - gone, T = n >= 10 ? Math.floor(n / 10) : 0;
  for (let t = 0; t < T; t++) {
    let inner = "";
    for (let k = 0; k < 10; k++) inner += an(a, idx++ >= cut ? "gone" : "");
    h += `<span class="ten"><em>10</em>${inner}</span>`;
  }
  for (let k = idx; k < n; k++) h += an(a, k >= cut ? "gone" : "");
  return `<span class="grp">${h}</span>`;
}
function hgroup(v, a) {
  let h = "";
  for (let k = 0; k < Math.floor(v); k++) h += an(a);
  if (v % 1) h += half(a);
  return `<span class="grp">${h}</span>`;
}
const op = (s) => `<span class="op">${s}</span>`;
export function visual(q) {
  const A = q.an;
  switch (q.t) {
    case "add":
      return group(q.a, A) + op("+") + group(q.b, A);
    case "sub":
      return group(q.a, A, q.b);
    case "mul":
      return Array.from({ length: q.a }, () => `<span class="bk" style="--c:${Math.min(q.b, 5)}">${an(A).repeat(q.b)}</span>`).join("");
    case "hadd":
      return hgroup(q.a, A) + op("+") + hgroup(q.b, A);
    default:
      return `<span class="grp">${half(A).repeat(q.n)}</span>`;
  }
}
export function fit() {
  const c = $("#bIn"), p = $("#pile");
  const H = c.clientHeight - 38, Wd = c.clientWidth - 20;
  if (H <= 0) return;
  let s = Math.min(96, Wd / 2.6, H / 1.3), g = 0;
  p.style.setProperty("--s", s + "px");
  while ((p.offsetHeight > H || p.scrollWidth > Wd + 12) && s > 12 && g++ < 50) {
    s *= 0.93;
    p.style.setProperty("--s", s + "px");
  }
}
export function choices(q) {
  const n = G.w < 2 ? 3 : 4, st = q.t === "hadd" || q.t === "hcnt" ? 0.5 : 1, lv = S.lv[G.w], s = /* @__PURE__ */ new Set([q.ans]);
  const ds = lv < 2 ? shuf([2, -2, 3, -3, 1, -1]) : shuf([1, -1, 2, -2]).concat([3, -3]);
  if (q.t === "mul" && q.a + q.b !== q.ans) s.add(q.a + q.b);
  if (q.ans >= 20 && lv >= 2) ds.unshift(pick([10, -10]));
  for (const d of ds) {
    if (s.size >= n) break;
    const v = +(q.ans + d * st).toFixed(1);
    if (v >= 0) s.add(v);
  }
  let k = 4;
  while (s.size < n) s.add(+(q.ans + k++ * st).toFixed(1));
  return [...s].slice(0, n).sort((a, b) => a - b);
}
function countables() {
  return [...$("#pile").querySelectorAll(".ten,.an")].filter((e) => e.classList.contains("ten") || !e.closest(".ten") && !e.classList.contains("gone"));
}
function countOne(e) {
  if (e.classList.contains("cn")) return;
  const v = e.classList.contains("ten") ? 10 : e.classList.contains("half") ? 0.5 : 1;
  G.tc += v;
  G.tcN++;
  e.classList.add("cn");
  e.insertAdjacentHTML("beforeend", `<b class="bdg">${fmt(G.tc)}</b>`);
  SFX.tap(G.tcN);
}
function resetCount() {
  $$("#pile .cn").forEach((e) => e.classList.remove("cn"));
  $$("#pile .bdg").forEach((b) => b.remove());
  G.tc = 0;
  G.tcN = 0;
}
$("#pile").addEventListener("click", (e) => {
  if (!G) return;
  const t = e.target.closest(".ten") || e.target.closest(".an");
  if (!t) return;
  if (t.classList.contains("gone")) {
    re(t, "cheer");
    VOX[G.q.an]();
    return;
  }
  countOne(t);
});
export function autoCount() {
  const q0 = G.q;
  resetCount();
  const it = countables(), step = Math.max(70, Math.min(330, 4200 / it.length));
  let k = 0;
  const tm = setInterval(() => {
    if (!G || G.q !== q0) {
      clearInterval(tm);
      return;
    }
    if (k >= it.length) {
      clearInterval(tm);
      const b = [...$("#ch").children].find((b2) => Math.abs(+b2.dataset.v - q0.ans) < 1e-9);
      if (b && !lock) b.classList.add("hint");
      say(`Niitä on ${fmt(q0.ans)}! Valitse se.`);
      return;
    }
    countOne(it[k++]);
  }, step);
}
$("#ch").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || lock || b.disabled || !G || G.state !== "task") return;
  if (Math.abs(+b.dataset.v - G.q.ans) < 1e-9) good(b);
  else bad(b);
});
