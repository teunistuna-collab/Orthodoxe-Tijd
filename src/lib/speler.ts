import { useSyncExternalStore } from 'react';
import { PSALMEN } from './psalmen';

// De speler (spec: docs/superpowers/specs/2026-11-27-psalmaudio-design.md): één audio-element voor de hele app, zodat
// het afspelen doorgaat als je verder kijkt. Een lijst psalmnummers (een heel gebedsuur, of één psalm) speelt achter
// elkaar; de staat staat in een kleine store (zelfde patroon als lib/leesvoorkeur.ts). De staatfuncties zijn puur en
// los te controleren (scripts/speler.check.ts).

export interface SpelerStaat {
  lijst: number[];
  index: number;
  speelt: boolean;
  /** Waar de lijst bij hoort, bijv. "Negende uur" of "Psalter" */
  titel: string;
  /** De lijst is uitgespeeld */
  klaar: boolean;
  /** Korte melding, bijv. als een opname niet laadt */
  melding: string | null;
}
const LEEG: SpelerStaat = { lijst: [], index: 0, speelt: false, titel: '', klaar: false, melding: null };

export const bronVan = (nr: number): string | null => PSALMEN[nr - 1]?.audioSrc ?? null;
export const heeftOpname = (nr: number) => bronVan(nr) !== null;

export const naEinde = (s: SpelerStaat): SpelerStaat =>
  s.index + 1 < s.lijst.length ? { ...s, index: s.index + 1, melding: null } : { ...s, speelt: false, klaar: true };
export const naFout = (s: SpelerStaat): SpelerStaat => ({ ...naEinde(s), melding: `Psalm ${s.lijst[s.index]} kon niet worden geladen` });
export const naVolgende = (s: SpelerStaat): SpelerStaat => (s.index + 1 < s.lijst.length ? { ...s, index: s.index + 1, melding: null } : s);
export const naVorige = (s: SpelerStaat): SpelerStaat => ({ ...s, index: Math.max(0, s.index - 1), klaar: false, melding: null });
export const opnieuw = (s: SpelerStaat): SpelerStaat => ({ ...s, index: 0, klaar: false, melding: null });

let staat: SpelerStaat = LEEG;
const luisteraars = new Set<() => void>();
let audio: HTMLAudioElement | null = null;

function zet(nieuw: SpelerStaat) {
  staat = nieuw;
  if (typeof document !== 'undefined') document.documentElement.style.setProperty('--speler-hoogte', staat.lijst.length ? '56px' : '0px');
  werkMediaSessionBij();
  luisteraars.forEach((f) => f());
}

function maakAudio(): HTMLAudioElement {
  const a = new Audio();
  a.preload = 'none';
  a.addEventListener('play', () => zet({ ...staat, speelt: true }));
  a.addEventListener('pause', () => zet({ ...staat, speelt: false }));
  a.addEventListener('ended', () => {
    zet(naEinde(staat));
    if (!staat.klaar) laad();
  });
  a.addEventListener('error', () => {
    if (!staat.lijst.length || !a.getAttribute('src')) return; // na sluiten
    zet(naFout(staat));
    if (!staat.klaar) laad();
  });
  return a;
}

/** Laadt de psalm op de huidige plek in de lijst en speelt hem af. */
function laad() {
  const src = bronVan(staat.lijst[staat.index]);
  audio ??= maakAudio();
  if (!src) {
    zet(naFout(staat));
    if (!staat.klaar) laad();
    return;
  }
  audio.src = src;
  void audio.play().catch(() => zet({ ...staat, speelt: false }));
}

/** Start een nieuwe lijst; een lijst die al speelt wordt vervangen (nooit twee opnames tegelijk). */
export function speel(lijst: number[], titel: string, start = 0) {
  if (!lijst.length) return;
  audio?.pause();
  zet({ lijst, index: Math.min(start, lijst.length - 1), speelt: false, titel, klaar: false, melding: null });
  laad();
}
export function wissel() {
  if (!staat.lijst.length) return;
  if (staat.klaar) {
    zet(opnieuw(staat));
    laad();
    return;
  }
  if (!audio) return laad();
  if (audio.paused) void audio.play().catch(() => zet({ ...staat, speelt: false }));
  else audio.pause();
}
export function volgende() {
  const n = naVolgende(staat);
  if (n === staat) return;
  zet(n);
  laad();
}
export function vorige() {
  if (staat.index === 0 && audio) {
    audio.currentTime = 0;
    return;
  }
  zet(naVorige(staat));
  laad();
}
export function sluit() {
  if (audio) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  zet(LEEG);
}

export const useSpeler = (): SpelerStaat =>
  useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => staat,
  );

// Vergrendelscherm en meldingen (Media Session API): titel en de knoppen afspelen/pauze, vorige en volgende.
function werkMediaSessionBij() {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  const nr = staat.lijst[staat.index];
  navigator.mediaSession.metadata = nr ? new MediaMetadata({ title: `Psalm ${nr}`, artist: staat.titel, album: 'Orthodoxe Tijd' }) : null;
}
/** Afspelen en pauze precies zoals gevraagd (het vergrendelscherm kan een andere stand denken dan de speler). */
export function hervat() {
  if (!staat.lijst.length) return;
  if (staat.klaar || !audio) return wissel();
  if (audio.paused) void audio.play().catch(() => zet({ ...staat, speelt: false }));
}
export function pauze() {
  audio?.pause();
}
/** Koppelt de knoppen van het vergrendelscherm; een browser die een knop niet kent, breekt zo het laden van de app niet. */
export function koppelMediaSession(ms: Pick<MediaSession, 'setActionHandler'>) {
  const knoppen: [MediaSessionAction, () => void][] = [['play', hervat], ['pause', pauze], ['nexttrack', volgende], ['previoustrack', vorige]];
  for (const [actie, f] of knoppen) {
    try {
      ms.setActionHandler(actie, f);
    } catch {
      /* deze knop kent de browser niet */
    }
  }
}
if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) koppelMediaSession(navigator.mediaSession);
