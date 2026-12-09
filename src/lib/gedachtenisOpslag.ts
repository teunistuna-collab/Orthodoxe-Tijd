import { useSyncExternalStore } from 'react';
import { MAX_NAMEN, schoonNamen, type Naam } from './gedachtenis';

// De gedachtenislijst op dit toestel (localStorage, sleutel "gedachtenis"); zelfde patroon als onzeHeiligenOpslag.ts. De
// namen gaan nergens heen: geen herinneringen, geen pushserver, geen netwerk.
const SLEUTEL = 'gedachtenis';

function lees(): Naam[] {
  try {
    return schoonNamen(JSON.parse(localStorage.getItem(SLEUTEL) ?? '[]'));
  } catch {
    return [];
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
export const useGedachtenis = (): Naam[] => useSyncExternalStore(abonneer, () => huidig);

function bewaar(lijst: Naam[]) {
  huidig = schoonNamen(lijst);
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(huidig));
  } catch {
    /* geen opslag: de lijst geldt dan alleen voor dit bezoek */
  }
  meld();
}

let volgnummer = 0;
/** Voegt een naam toe en geeft het nieuwe id terug (undefined als de lijst vol is) */
export function voegToe(n: Omit<Naam, 'id'>): string | undefined {
  if (huidig.length >= MAX_NAMEN) return;
  const id = `${Date.now().toString(36)}-${volgnummer++}`;
  bewaar([...huidig, { ...n, id }]);
  return id;
}
export const wijzig = (id: string, w: Partial<Omit<Naam, 'id'>>) => bewaar(huidig.map((n) => (n.id === id ? { ...n, ...w } : n)));
export const verwijder = (id: string) => bewaar(huidig.filter((n) => n.id !== id));
