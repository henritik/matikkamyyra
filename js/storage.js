/**
 * Pelaajan edistyminen ja asetukset selaimen localStorageen.
 */
import { LV } from "./data.js";
export let S = { stars: [0, 0, 0, 0, 0], lv: [0, 0, 0, 0, 0], stk: [], snd: true, mus: true, tts: true };
try {
  const o = JSON.parse(localStorage.getItem("matikkamyyra-seikkailu") || "null");
  if (o) S = Object.assign(S, o);
} catch (e) {
}
["stars", "lv"].forEach((k) => {
  if (!Array.isArray(S[k])) S[k] = [];
  while (S[k].length < LV.length) S[k].push(0);
});
export const save = () => {
  try {
    localStorage.setItem("matikkamyyra-seikkailu", JSON.stringify(S));
  } catch (e) {
  }
};
