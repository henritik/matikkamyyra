/**
 * Kentän rakentaminen: esteet, vartijat, kerättävät esineet, maali ja parallaksikerrokset.
 */
import { $, $$, pick, rnd, rr, shuf } from "./util.js";
import { LV } from "./data.js";
import { MOLE, itemSvg, svgA } from "./art.js";
import { DS, FC, FR, FS, MS, TH, elD, hills, obstacle, smoke } from "./scenery.js";
import { G, setG } from "./state.js";
import { drawCnt, drawLv } from "./engine.js";
export function build(l) {
  const L = LV[l], T = TH[L.t];
  document.body.dataset.t = L.t;
  const N = 8, GAP = 780, X0 = 720, OW = { gate: 40, bridge: 220, stones: 260, mush: 110, tunnel: 150 };
  const types = [];
  let pool = [];
  for (let i = 0; i < N; i++) {
    if (!pool.length) pool = shuf(["gate", "bridge", "stones", "mush", "tunnel"]);
    let t = pool.pop();
    if (types.length && t === types[types.length - 1] && pool.length) {
      const u = pool.pop();
      pool.unshift(t);
      t = u;
    }
    types.push(t);
  }
  const st = types.map((t, i) => {
    const sx = X0 + i * GAP, ow = OW[t];
    return { i, t, sx, ow, stop: t === "gate" ? sx - 104 : t === "mush" ? sx - 182 : t === "tunnel" ? sx - 110 : sx - 90, kx: t === "gate" ? sx + 200 : t === "tunnel" ? sx + 46 : sx + ow + 28, an: pick(L.a), done: false };
  });
  const fin = X0 + N * GAP + 120, W = fin + 560;
  setG({ l, w: l, L, T, N, st, fin, W, x: 96, y: 0, jy: 0, jv: 0, cam: 0, state: "intro", si: 0, mis: 0, streak: 0, run: 0, items: [], near: [], got: 0, tot: 0, gold: 0, goldT: 0, under: false, q: null, wq: 0, tc: 0, tcN: 0, last: "", bounce: -1, hopk: -1 });
  const zones = st.map((s) => [s.stop - 30, Math.max(s.sx + s.ow, s.kx + 60) + 40]).concat([[0, 250], [fin - 90, W]]);
  const free = (a, b) => !zones.some(([z0, z1]) => b > z0 && a < z1);
  let gh = `<div class="gstrip" style="width:${W}px"></div><div class="startp"><svg viewBox="0 0 70 120"><rect x="6" y="0" width="5" height="120" fill="#8a5a3c"/><path d="M11 4h52l-10 12 10 12H11z" fill="#ff7a2f"/></svg><b>Lähtö</b></div>`;
  for (let x = 270; x < fin - 80; ) {
    const k2 = pick(T.det), d = DS[k2]();
    if (free(x - 10, x + d.w + 10)) {
      gh += elD(k2, d, x, 76);
      x += d.w + rnd(40, 160);
    } else x += 30;
  }
  st.forEach((s) => {
    gh += obstacle(s);
    gh += `<span class="kp" id="kp${s.i}" data-a="${s.an}" style="left:${s.kx}px;bottom:${s.t === "tunnel" ? 184 : 76}px">${svgA(s.an)}</span>`;
  });
  let k = 0;
  const add = (x, y, g) => {
    G.items.push({ k, x, y, g, got: false });
    gh += `<span class="itm${g ? " gold" : ""}" id="it${k}" style="left:${x - 15 | 0}px;bottom:${80 + y - 15}px;animation-delay:-${rr(0, 1.4).toFixed(2)}s">${itemSvg(g ? "gem" : L.it)}</span>`;
    k++;
  };
  const segs = [[230, st[0].stop - 30], ...st.map((s, i) => [Math.max(s.sx + s.ow, s.kx + 60) + 30, (i < N - 1 ? st[i + 1].stop : fin + 60) - 30])];
  segs.forEach(([a, b]) => {
    const len = b - a;
    if (len < 220) return;
    const n = rnd(3, 4), x0 = a + rnd(20, Math.max(21, len - n * 56 - 150));
    for (let j = 0; j < n; j++) add(x0 + j * 56, 30, false);
    add(a + len * rr(0.62, 0.85), 128, true);
  });
  G.tot = G.items.filter((i) => !i.g).length;
  G.goldT = G.items.length - G.tot;
  const fr = shuf(L.a.slice());
  let bunt = "";
  for (let t = 0.06; t < 0.96; t += 0.1) {
    const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 160 + t * t * 280, y = (1 - t) * (1 - t) * 92 + 2 * (1 - t) * t * 40 + t * t * 92;
    bunt += `<path d="M${(x - 7).toFixed(1)} ${y.toFixed(1)}h14l-7 14z" fill="${FC[Math.round(t * 10) % 6]}"/>`;
  }
  gh += `<div class="fin" id="fin" style="left:${fin}px"><svg viewBox="0 0 320 200"><rect x="214" y="34" width="16" height="44" fill="#8a5a3c"/><path d="M0 200C6 40 314 40 320 200z" style="fill:var(--g2)"/><path d="M22 200C32 74 288 74 298 200z" style="fill:var(--g1)"/><circle cx="84" cy="132" r="18" fill="#ffd96b" stroke="#8a5a3c" stroke-width="5"/><circle cx="236" cy="132" r="18" fill="#ffd96b" stroke="#8a5a3c" stroke-width="5"/><circle cx="160" cy="156" r="44" fill="#8a5a3c"/><g class="door"><circle cx="160" cy="156" r="37" fill="#3fa7d6"/><path d="M160 119v74" stroke="#2b86b3" stroke-width="3"/><circle cx="178" cy="160" r="4" fill="#ffc83d"/></g><path d="M40 92Q160 40 280 92" stroke="#fff" stroke-width="2" fill="none"/>${bunt}</svg><b class="fsg">Myyrälä</b><span class="bal" style="left:10px;background:#ff6fa8"></span><span class="bal" style="left:36px;bottom:166px;background:#ffd23f;animation-delay:-.8s"></span><span class="bal" style="right:14px;background:#3fa7d6;animation-delay:-1.5s"></span>${smoke(218, 22)}</div>`;
  gh += [[fin - 40, fr[0]], [fin + 262, fr[1 % fr.length]], [fin + 300, fr[2 % fr.length]]].map(([x, a]) => `<span class="kp fr" data-a="${a}" style="left:${x}px;bottom:76px">${svgA(a)}</span>`).join("");
  gh += `<div id="mole"><div class="ms">${MOLE}</div><i class="mound"></i></div>`;
  const Wf = W * 0.3 + 1600;
  let fh = `<svg class="hl" width="${Wf | 0}" height="360" viewBox="0 0 ${Wf | 0} 360"><path class="a" d="${hills(Wf, 165, 50, 260)}"/><path class="b" d="${hills(Wf, 212, 40, 200)}"/></svg>`;
  for (let x = rnd(80, 300); x < Wf; x += rnd(360, 700)) {
    const k2 = pick(T.far), d = FS[k2]();
    fh += elD(k2, d, x, d.b);
  }
  const Wm = W * 0.6 + 1600;
  let mh = "";
  for (let x = -40; x < Wm; ) {
    const k2 = pick(T.mid), d = MS[k2]();
    mh += elD(k2, d, x, 70);
    x += d.w * rr(0.5, 1.2) + rnd(30, 140);
  }
  const Wr = W * 1.2 + 1600;
  let rh = "";
  for (let x = 0; x < Wr; x += rnd(70, 200)) {
    const k2 = pick(T.front), d = FR[k2]();
    rh += elD(k2, d, x, -4);
  }
  $("#lf").innerHTML = fh;
  $("#lm").innerHTML = mh;
  $("#lg").innerHTML = gh;
  $("#lr").innerHTML = rh;
  $("#lf").style.width = Wf + "px";
  $("#lm").style.width = Wm + "px";
  $("#lg").style.width = W + "px";
  $("#lr").style.width = Wr + "px";
  G.near = $$("#lg .d-flowers,#lg .d-coop,#lg .d-pumpkins,#lg .d-igloo").map((el) => ({ x: parseFloat(el.style.left), el })).sort((a, b) => a.x - b.x);
  G.near.push(...st.map((s) => ({ x: s.kx + 40, el: null, kp: s.i })));
  G.near.sort((a, b) => a.x - b.x);
  $("#gW").textContent = "Kenttä " + (l + 1);
  $("#gIc").innerHTML = itemSvg(L.it);
  $("#wkIc").innerHTML = itemSvg(L.it) + '<b id="wkI">0</b>';
  $("#mm").innerHTML = st.map((s) => `<i id="mm${s.i}" style="left:${s.sx / (fin + 160) * 100}%"></i>`).join("") + '<em></em><b id="mmM"></b>';
  $("#orb").classList.remove("cool");
  $("#panel").className = "panel walk";
  $("#bd").classList.remove("on");
  drawCnt();
  drawLv();
  $("#mole").classList.remove("lit");
}
