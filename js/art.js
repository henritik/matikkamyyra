/**
 * SVG-apurit: eläimet, tähdet, esineet ja myyrähahmo. Symbolit tulevat tiedostosta assets/sprites.svg.
 */
import { $ } from "./util.js";
export const svgA = (a) => `<svg viewBox="0 0 100 100"><use href="#a-${a}"/></svg>`;
export const starS = (c) => `<svg viewBox="0 0 24 24" class="${c || ""}"><use href="#star"/></svg>`;
export const itemSvg = (it) => it === "star" ? '<svg viewBox="0 0 24 24" style="fill:#ffd23f;stroke:#e0a400;stroke-width:1.5"><use href="#star"/></svg>' : it === "gem" ? '<svg viewBox="0 0 24 24"><use href="#i-gem"/></svg>' : `<svg viewBox="0 0 40 40"><use href="#i-${it}"/></svg>`;
export const MOLE = $("#hMole").innerHTML;
