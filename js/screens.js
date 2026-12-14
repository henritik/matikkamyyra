/**
 * Näkymät: alkuruutu, kenttävalikko, tarrakirja, tulokset ja kentän aloitus, sekä nappien kytkennät.
 */
import { $, $$, pick, re, show } from "./util.js";
import { LV, SN, ST } from "./data.js";
import { S, save } from "./storage.js";
import { SFX, VOX, au, tone } from "./audio.js";
import { mStart, mStop, musicWorld } from "./music.js";
import { speak } from "./speech.js";
import { burst, rain } from "./effects.js";
import { MOLE, itemSvg, starS, svgA } from "./art.js";
import { G, setG, setLock } from "./state.js";
import { build } from "./level.js";
import { rsz, startLoop, stopLoop } from "./engine.js";
import { walk } from "./gameplay.js";
function award(st) {
  const own = new Set(S.stk), norm = ST.filter((s2) => !s2.g && !own.has(s2.id)), gold = ST.filter((s2) => s2.g && !own.has(s2.id));
  const pool = st === 3 && gold.length && (Math.random() < 0.4 || !norm.length) ? gold : norm.length ? norm : gold;
  if (!pool.length) return { s: pick(ST), dup: true };
  const s = pick(pool);
  S.stk.push(s.id);
  return { s, dup: false };
}
function stk(s, no, i = 0) {
  return `<span class="sk ${no ? "no" : ""} ${s.g && !no ? "gold" : ""}" style="--c:${no ? "#e4d8c8" : s.c};animation-delay:${i * 30}ms" data-a="${s.a}"><span class="ic">${svgA(s.a)}</span><b>${no ? "?" : s.nm}</b></span>`;
}
export function results() {
  if (!G) return;
  const l = G.l, L = G.L, st = G.mis === 0 ? 3 : G.mis <= 2 ? 2 : 1, prev = S.stars[l];
  S.stars[l] = Math.max(prev, st);
  const aw = award(st);
  save();
  G.fresh = prev === 0 && l < LV.length - 1 ? l + 1 : -1;
  G.state = "done";
  stopLoop();
  show("res");
  $("#rT").textContent = st === 3 ? "Täydellistä!" : st === 2 ? "Hienoa!" : "Hyvä yritys!";
  $("#rFrA").innerHTML = svgA(L.f);
  $("#rFrT").textContent = `Kiitos, että tulit juhliin! Keräsit ${G.got}/${G.tot} ${L.itn[1]} ja ${G.gold}/${G.goldT} jalokiveä.`;
  $("#rTxt").textContent = G.mis === 0 ? `Kaikki ${G.N} estettä ratkesi heti ensimmäisellä!` : `Ratkaisit ${G.N} estettä. Hups-vastauksia ${G.mis}.` + (st < 3 ? " Kolmeen tähteen tarvitaan nolla hupsia!" : "");
  $("#bNext").hidden = !(l < LV.length - 1 && S.stars[l] > 0);
  const svs = $$("#rSt svg");
  svs.forEach((s) => s.classList.remove("lit"));
  svs.forEach((s, k) => {
    if (k < st) setTimeout(() => {
      s.classList.add("lit");
      tone(660 + k * 220, 0, 0.2, "triangle", 0.15);
      const r = s.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 22, 6);
    }, 400 + k * 380);
  });
  const t = $("#trs");
  t.classList.remove("open");
  $("#rSk").innerHTML = stk(aw.s, false);
  $("#rNew").textContent = "";
  setTimeout(() => {
    speak($("#rFrT").textContent);
  }, 300);
  setTimeout(() => {
    t.classList.add("open");
    SFX.win();
    rain(140);
    VOX[L.f]();
    $("#rNew").textContent = (aw.dup ? "Kaikki tarrat on jo kerätty!" : aw.s.g ? "Harvinainen kultatarra tarrakirjaan!" : "Uusi tarra tarrakirjaan!") + (G.fresh > 0 ? " Uusi kenttä aukesi: " + LV[G.fresh].n + "!" : "");
  }, 400 + st * 380 + 500);
}
function theme(t) {
  document.body.dataset.t = t;
}
function home() {
  setG(null);
  theme("meadow");
  musicWorld(0);
  $("#albN").textContent = S.stk.length + "/" + ST.length;
  $("#hSt").innerHTML = starS() + `${S.stars.reduce((a, b) => a + b, 0)}/${LV.length * 3} tähteä kerätty`;
  show("home");
}
function map(fresh) {
  setG(null);
  theme("meadow");
  musicWorld(0);
  $("#tot").innerHTML = starS() + "<b>" + S.stars.reduce((a, b) => a + b, 0) + "</b>";
  const lockI = '<svg class="lk" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#5a3a2c"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#5a3a2c" stroke-width="2.5" fill="none"/></svg>';
  const PV = { meadow: ["#7fd3ff", "#b5e58a", "#7ccf4a", "#ffd23f", "#dff6ff"], forest: ["#5ab8e8", "#5a9a6a", "#46913a", "#ffd23f", "#d5f0e2"], pond: ["#4fc0ff", "#8edccf", "#4fb8f0", "#ffd23f", "#e3f9ff"], farm: ["#ffcf6b", "#ecd06a", "#a6d24f", "#fff3a0", "#fff3cf"], night: ["#121845", "#2f3a78", "#2f6b55", "#fff6d6", "#3a3f92"], winter: ["#3a4f9a", "#e3edf9", "#ffffff", "#fff6d6", "#c9ddf5"], candy: ["#ffb3d9", "#ffd1ea", "#ff9ccf", "#ffd23f", "#fff0f8"] };
  $("#lvls").innerHTML = LV.map((L, i) => {
    const open = i === 0 || S.stars[i - 1] > 0, c = PV[L.t];
    return `<button class="lc ${open ? "" : "lock"} ${fresh === i ? "fresh" : ""}" data-i="${i}" aria-label="${L.n}${open ? "" : ", lukittu"}"><span class="pv" style="background:linear-gradient(${c[0]},${c[4]})"><i class="po" style="background:${c[3]}"></i><svg class="ph" viewBox="0 0 300 64" preserveAspectRatio="none"><path d="M0 40Q50 18 110 34T220 28T300 30V64H0z" fill="${c[1]}"/><path d="M0 52Q80 42 160 50T300 48V64H0z" fill="${c[2]}"/></svg><span class="pa" style="left:12%">${svgA(L.a[1])}</span><span class="pa" style="left:44%;width:52px;height:48px">${MOLE}</span><span class="pa" style="left:76%">${svgA(L.f)}</span>${open ? "" : lockI}</span><span class="lt2"><span class="wt"><b>${i + 1}. ${L.n}</b><small>${open ? L.d : "Kerää tähti edellisestä kentästä"}</small><span class="ws">${[0, 1, 2].map((k) => starS(k < S.stars[i] ? "" : "off")).join("")}</span></span><span class="ex">${L.ex}</span></span></button>`;
  }).join("");
  show("map");
}
function album() {
  theme("meadow");
  const own = new Set(S.stk);
  $("#albC").textContent = S.stk.length + "/" + ST.length;
  $("#alb").innerHTML = ST.map((s, i) => stk(s, !own.has(s.id), i)).join("");
  show("album");
}
function startLevel(l, full = true) {
  setLock(true);
  const I = $("#intro");
  I.className = "intro on dig";
  SFX.rumble();
  setTimeout(() => {
    build(l);
    show("game");
    rsz();
    musicWorld(l);
    G.cam = 0;
    startLoop();
    I.className = "intro on reveal" + (full ? " card" : "");
    SFX.whoosh();
    const L = LV[l];
    if (full) {
      $("#iN").textContent = "Kenttä " + (l + 1);
      $("#iW").textContent = L.n;
      $("#iFr").innerHTML = svgA(L.f);
      $("#iNm").textContent = SN[L.f][0];
      $("#iQ").textContent = L.q;
      $("#iGoal").innerHTML = `Kerää ${itemSvg(L.it)} ja hyppää ${itemSvg("gem")} · ${G.N} estettä`;
      setTimeout(() => {
        VOX[L.f]();
        speak(L.q);
      }, 500);
    } else setTimeout(() => {
      I.className = "intro";
      walk();
    }, 700);
  }, 700);
}
$("#iGo").addEventListener("click", () => {
  if (!G) return;
  $("#intro").className = "intro";
  SFX.pop();
  walk();
});
function sndUI() {
  $("#bSnd").classList.toggle("mute", !S.snd);
}
$("#bSnd").addEventListener("click", () => {
  S.snd = !S.snd;
  save();
  sndUI();
  if (S.snd) SFX.pop();
});
sndUI();
function musUI() {
  $$(".bmus").forEach((b) => {
    b.classList.toggle("mute", !S.mus);
    b.setAttribute("aria-pressed", S.mus);
  });
}
$$(".bmus").forEach((b) => b.addEventListener("click", (e) => {
  e.stopPropagation();
  S.mus = !S.mus;
  save();
  musUI();
  S.mus ? mStart() : mStop();
}));
musUI();
function ttsUI() {
  $$(".btts").forEach((b) => {
    b.classList.toggle("mute", !S.tts);
    b.setAttribute("aria-pressed", S.tts);
  });
}
$$(".btts").forEach((b) => b.addEventListener("click", () => {
  S.tts = !S.tts;
  save();
  ttsUI();
  if (S.tts) speak("Luen tehtävät ääneen.");
  else try {
    speechSynthesis.cancel();
  } catch (e) {
  }
}));
ttsUI();
$("#sayB").addEventListener("click", () => speak($("#say").textContent, true));
$("#bPlay").addEventListener("click", () => {
  au();
  SFX.pop();
  map();
});
$("#bAlb").addEventListener("click", () => {
  au();
  SFX.pop();
  album();
});
$("#bHome").addEventListener("click", home);
$("#bAH").addEventListener("click", home);
$("#bBack").addEventListener("click", () => {
  try {
    speechSynthesis.cancel();
  } catch (e) {
  }
  map();
});
$("#bMap").addEventListener("click", () => map(G && G.fresh));
$("#bAgain").addEventListener("click", () => {
  SFX.pop();
  startLevel(G.l, false);
});
$("#bNext").addEventListener("click", () => {
  SFX.pop();
  startLevel(G.l + 1, true);
});
$("#lvls").addEventListener("click", (e) => {
  const b = e.target.closest(".lc");
  if (!b) return;
  au();
  if (b.classList.contains("lock")) {
    SFX.no();
    re(b, "shk");
    return;
  }
  SFX.pop();
  startLevel(+b.dataset.i, true);
});
$("#alb").addEventListener("click", (e) => {
  const s = e.target.closest(".sk");
  if (!s || s.classList.contains("no")) return;
  re(s, "wig");
  VOX[s.dataset.a]();
});
export function init() {
  home();
}
