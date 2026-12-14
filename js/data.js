/**
 * Pelin sisältö: eläimet, tarrat, kentät ja tekstit.
 */
import { fmt } from "./util.js";
export const AN = { pupu: ["pupu", "pupua"], tipu: ["tipu", "tipua"], possu: ["possu", "possua"], sammakko: ["sammakko", "sammakkoa"], siili: ["siili", "siiliä"], pollo: ["pöllö", "pöllöä"], kissa: ["kissa", "kissaa"], leppis: ["leppäkerttu", "leppäkerttua"] };
export const cnt = (n, a) => n === 1 ? "1 " + AN[a][0] : fmt(n) + " " + AN[a][1];
export const SN = { pupu: ["Pomppu-pupu", "#ffd6e4"], tipu: ["Tirppa-tipu", "#fff0a8"], possu: ["Nöpö-possu", "#ffc8d8"], sammakko: ["Sulo-sammakko", "#c9f2b5"], siili: ["Sipi-siili", "#f3dcc2"], pollo: ["Huhuu-pöllö", "#ddd0f5"], kissa: ["Mirri-kissa", "#ffd9b0"], leppis: ["Lilli-leppis", "#ffc9c9"] };
export const ST = [...Object.keys(SN).map((k) => ({ id: k, a: k, nm: SN[k][0], c: SN[k][1], g: 0 })), ...Object.keys(SN).map((k) => ({ id: k + "-g", a: k, nm: "Kulta-" + SN[k][0].split("-")[0].toLowerCase(), c: "#ffd95a", g: 1 }))];
export const PRAISE = ["Oikein! Mahtavaa!", "Huippua!", "Juuri niin!", "Olet laskuneropatti!", "Hienoa laskemista!", "Jes, oikein meni!", "Myyrämäisen hyvä!", "Wau, osaat tämän!"];
export const OOPS = ["Hups! Kokeile uudestaan.", "Melkein! Laske eläimet sormella.", "Ei hätää, yritä uudestaan!", "Napauta eläimiä, niin lasketaan!"];
export const LV = [
  { n: "Niittypolku", d: "Plussaa pienillä luvuilla", t: "meadow", a: ["pupu", "tipu", "leppis"], it: "carrot", itn: ["porkkana", "porkkanaa"], f: "pupu", ex: "1 + 2", q: "Hei Myyrä! Myyrälässä on tänään juhlat. Kerää matkalla porkkanoita ja ratkaise esteiden laskut, niin pääset perille!" },
  { n: "Metsäretki", d: "Plussaa ja miinusta 10 asti", t: "forest", a: ["siili", "kissa", "pollo"], it: "apple", itn: ["omena", "omenaa"], f: "siili", ex: "7 − 3", q: "Hei Myyrä! Metsäpolun varrella on omenoita ja hassuja esteitä. Lähdetäänkö seikkailulle Myyrälään?" },
  { n: "Lampireitti", d: "Laskuja 20 asti", t: "pond", a: ["sammakko", "leppis", "tipu"], it: "lily", itn: ["lumpeenkukka", "lumpeenkukkaa"], f: "sammakko", ex: "14 + 5", q: "Kurnuti! Reitti kulkee jokien ja lampien yli. Kerää kukkia, niin rakennetaan sillat yhdessä!" },
  { n: "Maatilan mutkat", d: "Kertolaskuja koreissa", t: "farm", a: ["tipu", "possu", "kissa"], it: "corn", itn: ["maissintähkä", "maissintähkää"], f: "possu", ex: "3 × 4", q: "Röh röh! Maatilan läpi pääsee Myyrälään. Kerää maissintähkiä matkan varrelta!" },
  { n: "Tähtiyön tie", d: "Puolikkaat ja isot luvut", t: "night", a: ["pollo", "pupu", "siili", "sammakko"], it: "star", itn: ["tähti", "tähteä"], f: "pollo", ex: "2,5 + 1,5", q: "Huhuu! Yöllä tie kulkee tähtien alla. Myyrän kypärälamppu näyttää valoa. Mennään!" },
  { n: "Talvitunturi", d: "Sekalaisia laskuja 50 asti", t: "winter", a: ["pupu", "pollo", "kissa"], it: "flake", itn: ["lumihiutale", "lumihiutaletta"], f: "pupu", ex: "24 + 17", q: "Brr, Myyrä! Tunturilla sataa lunta ja taivaalla loistavat revontulet. Kerää lumihiutaleita, niin tehdään Myyrälään lumiukko!" },
  { n: "Karkkilinna", d: "Mestaritaso: isot kertolaskut", t: "candy", a: ["kissa", "possu", "tipu", "leppis"], it: "candy", itn: ["karkki", "karkkia"], f: "kissa", ex: "7 × 8", q: "Miau! Tie Myyrälään kulkee Karkkilinnan kautta, ja joessa virtaa suklaata. Kerää karkkeja, mutta älä syö kaikkia heti!" }
];
export const SLINE = { gate: "Puomi nousee oikeasta vastauksesta", bridge: "Oikea vastaus rakentaa sillan", stones: "Oikea vastaus nostaa kivet joesta", mush: "Oikea vastaus kasvattaa pomppusienen", tunnel: "Oikealla vastauksella myyrä kaivaa kiven ali" };
export const SNAME = { gate: "puomi", bridge: "joki", stones: "kivikko", mush: "pensasaita", tunnel: "unelias kivi" };
