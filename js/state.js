/**
 * Jaettu pelitila. ES-moduulien vienneistä ei voi sijoittaa toisesta moduulista, joten muutokset tehdään settereillä.
 */
export let G = null, lock = false;
export function setG(v) {
  G = v;
}
export function setLock(v) {
  lock = v;
}
