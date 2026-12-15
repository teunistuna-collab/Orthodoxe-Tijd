import { useSyncExternalStore } from 'react';
import { schoonRegel, type Regel } from './gebedsregel';

// De gebedsregel op dit toestel (localStorage, sleutel "gebedsregel"); zelfde patroon als gedachtenisOpslag.ts. Alleen de
// regel zelf wordt bewaard, nooit of en wanneer er gebeden is.
const SLEUTEL = 'gebedsregel';

function lees(): Regel {
  try {
    return schoonRegel(JSON.parse(localStorage.getItem(SLEUTEL) ?? 'null'));
  } catch {
    return schoonRegel(null);
  }
}
let huidig = lees();
const luisteraars = new Set<() => void>();
const meld = () => luisteraars.forEach((f) => f());
window.addEventListener('storage', (e) => {
  if (e.key !== SLEUTEL) return;
  huidig = lees();
  meld();
});
const abonneer = (f: () => void) => {
  luisteraars.add(f);
  return () => luisteraars.delete(f);
};
export const useGebedsregel = (): Regel => useSyncExternalStore(abonneer, () => huidig);

export function bewaarRegel(r: Regel) {
  huidig = schoonRegel(r);
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(huidig));
  } catch {
    /* geen opslag: de regel geldt dan alleen voor dit bezoek */
  }
  meld();
}
