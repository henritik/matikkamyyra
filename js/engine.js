/**
 * Pelisilmukka: kävely, hypyt, kamera, keräily, esteiden ylitys ja maiseman napautukset.
 */
import { $, re } from "./util.js";
import { S } from "./storage.js";
import { SFX, VOX, tone } from "./audio.js";
import { speak } from "./speech.js";
import { burst, fx } from "./effects.js";
import { FC } from "./scenery.js";
import { G } from "./state.js";
import { fit } from "./tasks.js";
import { arrive, arriveFin } from "./gameplay.js";
let sc = 1, vwW = 440, raf2 = 0, lt = 0;
export function rsz() {
  const s = $("#scene");
  if (!s.clientHeight) return;
  const land = getComputedStyle($("#game")).flexDirection === "row", pov = land ? 0 : 22, pw = land ? 22 : 0;
  const H = s.clientHeight - pov, Wd = s.clientWidth - pw;
  sc = Math.min(H / 360, Wd / 440, 1.5);
  vwW = Wd / sc;
  const w = $("#wrap");
  w.style.width = vwW + "px";
  w.style.transform = `scale(${sc})`;
  w.style.bottom = pov + "px";
  s.style.setProperty("--gnd", 80 * sc + pov + "px");
  s.style.setProperty("--pw", pw + "px");
  if (G && G.state === "task") fit();
}
addEventListener("resize", rsz);
function loop(t) {
  if (!G) {
    raf2 = 0;
    return;
  }
  const dt = Math.min(0.05, (t - (lt || t)) / 1e3);
  lt = t;
  if (G.state === "walk") {
    G.x += 170 * dt;
    const s = G.st[G.si];
    if (s && G.x >= s.stop) {
      G.x = s.stop;
      arrive(s);
    } else if (!s && G.x >= G.fin + 112) {
      G.x = G.fin + 112;
      arriveFin();
    }
  }
  if (G.jv || G.jy > 0) {
    G.jv -= 1900 * dt;
    G.jy += G.jv * dt;
    if (G.jy <= 0) {
      G.jy = 0;
      G.jv = 0;
    }
  }
  const cxm = G.x + 48;
  let base = 0, under = false;
  for (const s of G.st) {
    if (!s.done) continue;
    if (s.t === "stones") {
      const a = s.sx - 24, b = s.sx + s.ow + 24;
      if (cxm > a && cxm < b) {
        const p = (cxm - a) / (b - a);
        base = Math.abs(Math.sin(Math.PI * p * 5)) * 38;
        const hk = Math.floor(p * 5);
        if (hk !== G.hopk) {
          G.hopk = hk;
          SFX.hop();
        }
      }
    } else if (s.t === "mush") {
      const a = s.sx - 60, b = s.sx + s.ow + 70;
      if (cxm > a && cxm < b) {
        const p = (cxm - a) / (b - a);
        base = 760 * p * (1 - p);
        if (G.bounce !== s.i) {
          G.bounce = s.i;
          re($("#msh" + s.i), "sq");
          SFX.boing();
        }
      }
    } else if (s.t === "tunnel" && cxm > s.sx - 14 && cxm < s.sx + s.ow + 14) under = true;
  }
  const m = $("#mole");
  if (under !== G.under) {
    G.under = under;
    m.classList.toggle("under", under);
    if (under) SFX.rumble();
    else {
      re(m, "up");
      SFX.pop();
      const r = m.getBoundingClientRect();
      burst(r.left + r.width / 2, r.bottom - 6, 18, 5, ["#6e4430", "#8b5a3c", "#a06c48"]);
    }
  }
  G.y = base + G.jy;
  m.style.transform = `translate3d(${G.x}px,${-G.y}px,0)`;
  if (!under) for (const it of G.items) {
    if (!it.got && Math.abs(it.x - cxm) < 34 && Math.abs(it.y - (G.y + 44)) < 48) collect(it);
  }
  while (G.near.length && cxm + 150 > G.near[0].x) {
    const n = G.near.shift();
    if (n.el) n.el.classList.add("near");
    else if (G.st[n.kp].done && n.kp < G.si) re($("#kp" + n.kp), "hop");
  }
  const anc = G.state === "task" ? 0.06 : G.state === "end" ? 0.3 : 0.26, tg = Math.max(0, Math.min(G.W - vwW, G.x - vwW * anc));
  G.cam += (tg - G.cam) * Math.min(1, dt * 4);
  $("#lf").style.transform = `translate3d(${-G.cam * 0.3}px,0,0)`;
  $("#lm").style.transform = `translate3d(${-G.cam * 0.6}px,0,0)`;
  $("#lg").style.transform = `translate3d(${-G.cam}px,0,0)`;
  $("#lr").style.transform = `translate3d(${-G.cam * 1.2}px,0,0)`;
  const mm = $("#mmM");
  if (mm) mm.style.left = Math.min(100, cxm / (G.fin + 160) * 100) + "%";
  raf2 = requestAnimationFrame(loop);
}
export function startLoop() {
  if (!raf2) {
    lt = 0;
    raf2 = requestAnimationFrame(loop);
  }
}
export function stopLoop() {
  cancelAnimationFrame(raf2);
  raf2 = 0;
}
function jump() {
  if (!G || G.state === "end" || G.state === "intro" || G.under || G.jy > 2) return;
  G.jv = 720;
  SFX.jump();
}
function collect(it) {
  it.got = true;
  const e = $("#it" + it.k);
  e.classList.add("got");
  if (it.g) {
    G.gold++;
    SFX.chime();
  } else {
    G.got++;
    tone(1200 + G.got % 5 * 120, 0, 0.12, "sine", 0.09);
  }
  drawCnt();
  const r = e.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, it.g ? 26 : 8, it.g ? 7 : 4, it.g ? ["#5fe0ff", "#fff", "#bff4ff"] : null);
}
export function drawCnt() {
  $("#gI b").textContent = G.got;
  const a = $("#wkI");
  if (a) a.textContent = G.got + "/" + G.tot;
  $("#wkG").textContent = G.gold + "/" + G.goldT;
}
export function drawLv() {
  $("#gLv").innerHTML = [0, 1, 2, 3, 4].map((k) => `<i class="${k <= S.lv[G.w] ? "on" : ""}"></i>`).join("");
}
export function mood(c) {
  const e = $("#mole");
  if (!e) return;
  e.classList.remove("happy", "think", "dance");
  void e.offsetWidth;
  if (c) e.classList.add(c);
}
export function say(t) {
  $("#say").textContent = t;
  re($("#sayW"), "pop");
  speak(t);
}
export function pop(el, t) {
  const x = parseFloat(el.style.left) + el.offsetWidth / 2, b = parseFloat(el.style.bottom) + el.offsetHeight + 6, e = document.createElement("b");
  e.className = "ftx";
  e.textContent = t;
  e.style.left = x + "px";
  e.style.bottom = b + "px";
  el.parentElement.append(e);
  setTimeout(() => e.remove(), 1700);
}
export const sp = (e, cols) => {
  const r = e.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 3, 26, 6, cols);
};
const DT = {
  flowers: (e) => {
    e.classList.add("near");
    pop(e, "Tuoksuu hyvältä!");
    SFX.chime();
  },
  shroomhouse: (e) => {
    e.classList.toggle("on");
    pop(e, "Tervetuloa!");
    VOX.leppis();
  },
  snail: (e) => {
    e.classList.add("on");
    pop(e, "Hups, piiloon!");
    SFX.pop();
    setTimeout(() => e.classList.remove("on"), 2600);
  },
  beehive: (e) => {
    e.classList.add("on");
    pop(e, "Bzzz!");
    SFX.buzz();
    setTimeout(() => e.classList.remove("on"), 2200);
  },
  airport: (e) => {
    re(e, "on");
    pop(e, "Lentoon!");
    SFX.whoosh();
  },
  sign: (e) => {
    pop(e, "Tuonne päin!");
    SFX.pop();
  },
  mailbox: (e) => {
    re(e, "on");
    pop(e, "Postia Myyrälle!");
    SFX.gig();
  },
  owltree: (e) => {
    re(e, "on");
    pop(e, "Huhuu!");
    VOX.pollo();
  },
  stumphouse: (e) => {
    e.classList.toggle("on");
    pop(e, "Tule kylään!");
    VOX.siili();
  },
  fairyring: (e) => {
    sp(e, ["#b48cff", "#7ad7ff", "#fff"]);
    pop(e, "Taikaa!");
    SFX.chime();
  },
  fox: (e) => {
    re(e, "on");
    pop(e, "Hmm? Zzz...");
    SFX.yawn();
  },
  well: (e) => {
    ["Hei!", "hei!", "hei..."].forEach((t, i) => setTimeout(() => {
      pop(e, t);
      tone(660, 0, 0.25, "sine", 0.12 / (i + 1));
    }, i * 450));
  },
  antrail: (e) => {
    pop(e, "Muurahaisjuna!");
    SFX.gig();
  },
  reeds: (e) => {
    pop(e, "Kahin kahin");
    SFX.pop();
  },
  turtle: (e) => {
    e.classList.add("on");
    pop(e, "Olenkin kilpikonna!");
    SFX.boing();
  },
  scarecrow: (e) => {
    re(e, "on");
    pop(e, "Kraa!");
    SFX.kraa();
  },
  pumpkins: (e) => {
    pop(e, "Pum pum!");
    SFX.boing();
  },
  haybale: (e) => {
    pop(e, "Rapsis!");
    SFX.pop();
  },
  pigmud: (e) => {
    sp(e, ["#7a5233", "#5f3a26", "#a0683c"]);
    pop(e, "Röh röh, plätsis!");
    VOX.possu();
  },
  clothesline: (e) => {
    re(e, "on");
    pop(e, "Myyrän sukat!");
    SFX.gig();
  },
  tractor: (e) => {
    re(e, "on");
    pop(e, "Tööt tööt!");
    SFX.honk();
  },
  coop: (e) => {
    e.classList.add("near");
    pop(e, "Tsirp!");
    VOX.tipu();
  },
  crystals: (e) => {
    sp(e, ["#b48cff", "#7ad7ff", "#ff9ccf"]);
    pop(e, "Kling!");
    SFX.chime();
  },
  telescope: (e) => {
    fx("<i></i>", "shoot", 1600);
    pop(e, "Tähdenlento!");
    SFX.whoosh();
    VOX.kissa();
  },
  glowshroom: (e) => {
    sp(e, ["#5ff0d9", "#7ad7ff", "#fff"]);
    pop(e, "Hehkuu!");
    SFX.chime();
  },
  lantern: (e) => {
    re(e, "on");
    pop(e, "Valoa!");
    SFX.pop();
  },
  flies: (e) => {
    sp(e, ["#fff7a8", "#ffe66b"]);
    pop(e, "Tulikärpäsiä!");
    SFX.chime();
  },
  windmill: (e) => {
    re(e, "on");
    SFX.whoosh();
  },
  pool: (e) => {
    re(e, "on");
    VOX.sammakko();
  },
  whale: (e) => {
    sp(e, ["#fff", "#bfefff", "#7ad7ff"]);
    SFX.boing();
  },
  balloon: (e) => {
    VOX.sammakko();
    sp(e, FC);
  },
  snowman: (e) => {
    re(e, "on");
    pop(e, "Hei, Myyrä!");
    SFX.boing();
  },
  igloo: (e) => {
    e.classList.add("near");
    pop(e, "Täällä on lämmintä!");
    VOX.pupu();
  },
  xmastree: (e) => {
    re(e, "on");
    sp(e, ["#ffd23f", "#ff4d6d", "#5ff0d9"]);
    pop(e, "Hyvää joulua!");
    SFX.chime();
  },
  sled: (e) => {
    re(e, "on");
    pop(e, "Wiuuh!");
    SFX.whoosh();
  },
  gingerhouse: (e) => {
    e.classList.toggle("on");
    pop(e, "Maistuisiko pipari?");
    SFX.gig();
  },
  mitten: (e) => {
    re(e, "on");
    pop(e, "Kuka hukkasi lapasen?");
    SFX.pop();
  },
  lollipop: (e) => {
    re(e, "on");
    pop(e, "Tikkari pyörii!");
    SFX.whoosh();
  },
  cupcake: (e) => {
    re(e, "on");
    pop(e, "Nam!");
    SFX.boing();
  },
  gumdrops: (e) => {
    re(e, "on");
    pop(e, "Hyytelöä!");
    SFX.boing();
  },
  canefence: (e) => {
    pop(e, "Polkkaraitaa!");
    SFX.pop();
  },
  donut: (e) => {
    re(e, "on");
    pop(e, "Donitsi pyörii!");
    SFX.whoosh();
  },
  icecream: (e) => {
    re(e, "on");
    pop(e, "Jäätelöä!");
    SFX.gig();
  },
  castle: (e) => {
    sp(e, ["#ffd1ea", "#b48cff", "#fff"]);
    SFX.chime();
  },
  _: () => SFX.pop()
};
$("#scene").addEventListener("click", (e) => {
  if (!G || e.target.closest(".board,.bar,#orb")) return;
  const d = e.target.closest(".dt");
  if (d) {
    re(d, "tp");
    (DT[d.dataset.k] || DT._)(d);
    return;
  }
  const k = e.target.closest(".kp");
  if (k) {
    re(k, "hop");
    VOX[k.dataset.a]();
    return;
  }
  jump();
});
$("#orb").addEventListener("click", () => {
  const o = $("#orb");
  o.classList.toggle("cool");
  if (document.body.dataset.t === "night") {
    if (o.classList.contains("cool")) speak("Hyvää yötä!");
    SFX.yawn();
  } else SFX.gig();
  const r = o.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 20, 6, ["#ffd23f", "#fff"]);
});
