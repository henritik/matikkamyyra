/**
 * Esteillä pysähtyminen, vastausten käsittely, esteiden aukeaminen, palkintotehosteet ja maaliin saapuminen.
 */
import { $, $$, fmt, pick, re, rnd } from "./util.js";
import { OOPS, PRAISE, SLINE, SNAME } from "./data.js";
import { S, save } from "./storage.js";
import { SFX, VOX, tone } from "./audio.js";
import { speak } from "./speech.js";
import { burst, fx, rain } from "./effects.js";
import { svgA } from "./art.js";
import { G, setLock } from "./state.js";
import { drawLv, mood, pop, say } from "./engine.js";
import { autoCount, choices, eqOf, fit, gen, promptOf, visual } from "./tasks.js";
import { results } from "./screens.js";
function panelMode(m) {
  $("#panel").className = "panel " + m;
}
export function walk() {
  if (!G) return;
  G.state = "walk";
  mood("");
  $("#mole").classList.add("walk");
  panelMode("walk");
  const s = G.st[G.si];
  $("#wkT").textContent = G.si === 0 ? "Matka alkaa!" : pick(["Eteenpäin!", "Hienosti menee!", "Matka jatkuu!", "Hyvä, Myyrä!"]);
  $("#wkS").textContent = s ? `Seuraavaksi: ${SNAME[s.t]} · esteitä jäljellä ${G.N - G.si}` : "Myyrälä häämöttää jo!";
}
export function arrive(s) {
  G.state = "task";
  $("#mole").classList.remove("walk");
  re($("#kp" + s.i), "hop");
  VOX[s.an]();
  ask(s);
}
function ask(s) {
  setLock(true);
  G.wq = 0;
  G.tc = 0;
  G.tcN = 0;
  let q, g = 0;
  const key = (q2) => [q2.t, q2.a, q2.b, q2.n].join();
  do {
    q = gen(G.w, S.lv[G.w]);
  } while (key(q) === G.last && g++ < 9);
  G.last = key(q);
  q.an = s.an;
  G.q = q;
  const p = $("#pile");
  p.innerHTML = visual(q);
  p.querySelectorAll(".an").forEach((e, i) => {
    e.style.setProperty("--d", Math.min(i * 35, 1100) + 300 + "ms");
    e.style.setProperty("--sw", -(Math.random() * 2.8).toFixed(2) + "s");
  });
  $("#av").innerHTML = svgA(s.an);
  $("#stl").textContent = s.t === "bridge" && G.L.t === "night" ? "Oikea vastaus rakentaa tähtisillan" : SLINE[s.t];
  $("#eq").innerHTML = eqOf(q);
  const cs = choices(q), ch = $("#ch");
  ch.style.gridTemplateColumns = `repeat(${cs.length},minmax(0,1fr))`;
  ch.innerHTML = cs.map((v) => `<button data-v="${v}">${fmt(v)}</button>`).join("");
  panelMode("task");
  $("#bd").classList.add("on");
  fit();
  say(promptOf(q));
  drawLv();
  setTimeout(() => {
    setLock(false);
  }, 350);
}
export function good(b) {
  setLock(true);
  b.classList.remove("hint");
  b.classList.add("ok");
  SFX.ok();
  const qm = $("#qm");
  qm.textContent = fmt(G.q.ans);
  qm.classList.add("done");
  mood("happy");
  say(pick(PRAISE));
  const r = b.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, G.wq ? 24 : 44);
  $$("#pile .an:not(.gone)").forEach((e, i) => {
    e.style.setProperty("--j", i % 14 * 45 + "ms");
    e.classList.add("cheer");
  });
  G.streak++;
  $("#mole").classList.toggle("lit", G.streak >= 3);
  let extra = 0;
  if (G.wq === 0) {
    G.run++;
    if (G.run >= 3 && S.lv[G.w] < 4) {
      S.lv[G.w]++;
      G.run = 0;
      save();
      setTimeout(levelUp, 500);
      extra = 900;
    }
  }
  if (!extra) {
    if (G.streak % 5 === 0) {
      setTimeout(streakParty, 300);
      extra = 900;
    } else if (Math.random() < 0.22) {
      setTimeout(() => pick(SUR)(), 300);
      extra = 500;
    }
  }
  const s = G.st[G.si], an0 = G.q.an;
  setTimeout(() => VOX[an0](), 430);
  setTimeout(() => {
    if (!G) return;
    $("#bd").classList.remove("on");
    setTimeout(() => resolve(s), 380);
  }, 1300 + extra);
}
export function bad(b) {
  b.classList.add("no");
  b.disabled = true;
  SFX.no();
  G.mis++;
  G.wq++;
  G.streak = 0;
  G.run = 0;
  $("#mole").classList.remove("lit");
  mood("think");
  try {
    navigator.vibrate && navigator.vibrate(50);
  } catch (e) {
  }
  if (G.wq === 2) {
    say("Lasketaan yhdessä!");
    autoCount();
    if (S.lv[G.w] > 0) {
      S.lv[G.w]--;
      save();
      drawLv();
    }
  } else if (G.wq < 2) say(pick(OOPS));
}
function resolve(s) {
  if (!G) return;
  const o = $("#ob" + s.i);
  o.classList.add("open");
  const k = $("#kp" + s.i);
  if (s.t === "gate") SFX.creak();
  else if (s.t === "bridge") for (let j = 0; j < 9; j++) setTimeout(() => SFX.thunk(j), j * 70 + 200);
  else if (s.t === "stones") [0, 1, 2, 3].forEach((j) => setTimeout(() => tone(300 + j * 60, 0, 0.15, "sine", 0.1, 500 + j * 60), j * 120));
  else if (s.t === "mush") setTimeout(SFX.boing, 100);
  else {
    SFX.yawn();
    pop(o, "Kiitos, kaiva vain!");
  }
  setTimeout(() => {
    if (!G) return;
    re(k, "hop");
    VOX[s.an]();
    pop(k, pick(["Hyvää matkaa!", "Mene vain!", "Hienoa, Myyrä!", "Moikka!"]));
  }, 300);
  s.done = true;
  G.si++;
  const mi = $("#mm" + s.i);
  if (mi) mi.classList.add("ok");
  setTimeout(() => {
    if (G && G.state === "task") walk();
  }, s.t === "bridge" || s.t === "stones" ? 950 : 750);
}
function levelUp() {
  SFX.up();
  drawLv();
  fx("<div><b>Taso nousi!</b><span>Nyt tulee vähän vaikeampia</span></div>", "ban", 2300);
  burst(innerWidth / 2, innerHeight * 0.4, 60, 11);
}
function streakParty() {
  SFX.win();
  fx(`<div><b>${G.streak} putkeen!</b><span>Kypärälamppu loistaa!</span></div>`, "ban", 2300);
  [0, 250, 500].forEach((t) => setTimeout(() => burst(rnd(60, innerWidth - 60), rnd(120, innerHeight * 0.45), 45, 10), t));
}
const SUR = [
  () => {
    fx("", "rainbow", 2700);
    SFX.boing();
  },
  () => {
    fx(svgA("pollo"), "flyer", 3100);
    SFX.boing();
  },
  () => {
    fx(Array.from({ length: 16 }, () => `<i style="left:${rnd(3, 92)}%;--d:${rnd(0, 900)}ms;--z:${rnd(18, 50)}px"></i>`).join(""), "bubbles", 3600);
    SFX.pop();
  },
  () => {
    const m = $("#mole");
    m.classList.add("cool");
    mood("dance");
    SFX.gig();
    setTimeout(() => {
      m.classList.remove("cool");
      mood("");
    }, 2e3);
  }
];
export function arriveFin() {
  G.state = "end";
  const m = $("#mole");
  m.classList.remove("walk");
  $("#fin").classList.add("open");
  mood("dance");
  m.classList.add("happy");
  $$(".kp.fr").forEach((k, i) => setTimeout(() => {
    re(k, "hop");
    VOX[k.dataset.a]();
  }, i * 250));
  SFX.win();
  rain(160);
  fx("<div><b>Perillä!</b><span>Tervetuloa Myyrälään</span></div>", "ban", 2300);
  speak("Perillä Myyrälässä! Hienoa!");
  setTimeout(results, 2800);
}
