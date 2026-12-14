/**
 * Tehtävien ääneen luku selaimen puhesynteesillä. Käytössä vain, jos laitteessa on suomenkielinen ääni.
 */
import { S } from "./storage.js";
import { ac } from "./audio.js";
import { M, mStart } from "./music.js";
let VO = null, spU = 0;
function pv() {
  try {
    VO = speechSynthesis.getVoices().find((v) => /^fi/i.test(v.lang)) || null;
  } catch (e) {
    VO = null;
  }
  document.body.classList.toggle("tts", !!VO);
}
if ("speechSynthesis" in window) {
  pv();
  try {
    speechSynthesis.addEventListener("voiceschanged", pv);
  } catch (e) {
  }
}
function duck(on) {
  if (M.on && M.g && ac) M.g.gain.setTargetAtTime(on ? 0.35 : 1, ac.currentTime, 0.2);
}
export function speak(t, force) {
  if (!S.tts && !force || !VO || !t) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.voice = VO;
    u.lang = VO.lang;
    u.rate = 0.92;
    u.pitch = 1.2;
    u.onstart = () => duck(true);
    u.onend = u.onerror = () => duck(false);
    speechSynthesis.speak(u);
  } catch (e) {
  }
}
document.addEventListener("click", () => {
  if (S.mus && !M.on) mStart();
  if (!spU && VO) {
    spU = 1;
    try {
      speechSynthesis.speak(new SpeechSynthesisUtterance(" "));
    } catch (e) {
    }
  }
}, true);
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden) ac.suspend();
  else ac.resume();
});
