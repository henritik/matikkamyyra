/**
 * Sisääntulo: ladataan SVG-symbolit sivulle ja käynnistetään peli.
 */
import { init } from './screens.js';

async function loadSprites() {
  const res = await fetch(new URL('../assets/sprites.svg', import.meta.url));
  if (!res.ok) throw new Error('assets/sprites.svg: ' + res.status);
  const box = document.createElement('div');
  box.innerHTML = await res.text();
  const svg = box.querySelector('svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.prepend(svg);
}

try {
  await loadSprites();
} catch (err) {
  console.error('Kuvasymbolien lataus epäonnistui', err);
}
init();
