import { useSyncExternalStore } from 'react';

// Leesvoorkeuren voor de hele site: tekstgrootte (vaste stappen) en de kleurweergave.
// Werkt via <html>: de CSS-variabele --lees-schaal, de klasse donker (de hele app, components/donker.css) en de klasse
// lees-nacht (de leesvensters, Bouw 74 in index.css). Kleurweergave (Instellingen "Licht of donker", het maantje in de
// kopbalk, de avondweergave in een leesvenster): systeem (standaard, volgt de telefoon), licht of donker.
// Spec: docs/superpowers/specs/2026-11-29-donkere-modus-design.md

export const LEES_STAPPEN = [0.9, 1, 1.1, 1.2, 1.35, 1.5];
const STANDAARD = 1;

export type Kleurweergave = 'systeem' | 'licht' | 'donker';
type Voorkeur = { stap: number; nacht: boolean; kleur: Kleurweergave };

const systeemDonker = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
/** De opgeslagen keuze; zonder keuze de telefoon volgen (de oude sleutel lees-nacht betekent donker). */
export const kleurUitOpslag = (opgeslagen: string | null, oudeNacht: string | null): Kleurweergave =>
  opgeslagen === 'systeem' || opgeslagen === 'licht' || opgeslagen === 'donker' ? opgeslagen : oudeNacht ? 'donker' : 'systeem';
export const isDonker = (kleur: Kleurweergave, systeemDonker: boolean) => (kleur === 'systeem' ? systeemDonker : kleur === 'donker');
/** Het maantje: van wat nu zichtbaar is naar het andere (en dat onthouden). */
export const naMaantje = (nuDonker: boolean): Kleurweergave => (nuDonker ? 'licht' : 'donker');
const nachtVoor = (kleur: Kleurweergave) => isDonker(kleur, systeemDonker());

function lees(): Voorkeur {
  try {
    const opgeslagen = localStorage.getItem('lees-stap');
    const stap = opgeslagen !== null ? Number(opgeslagen) : STANDAARD;
    const kleur = kleurUitOpslag(localStorage.getItem('kleurweergave'), localStorage.getItem('lees-nacht'));
    return { stap: Math.min(LEES_STAPPEN.length - 1, Math.max(0, Number.isFinite(stap) ? stap : STANDAARD)), nacht: nachtVoor(kleur), kleur };
  } catch {
    return { stap: STANDAARD, nacht: systeemDonker(), kleur: 'systeem' };
  }
}

let voorkeur = lees();
const luisteraars = new Set<() => void>();

function pasToe() {
  if (typeof document === 'undefined') return; // node-controles
  const html = document.documentElement;
  html.style.setProperty('--lees-schaal', String(LEES_STAPPEN[voorkeur.stap]));
  html.classList.toggle('lees-nacht', voorkeur.nacht);
  html.classList.toggle('donker', voorkeur.nacht);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', voorkeur.nacht ? '#0e0a08' : '#160b08');
}
pasToe();

function zet(nieuw: Voorkeur) {
  voorkeur = nieuw;
  pasToe();
  try {
    localStorage.setItem('lees-stap', String(nieuw.stap));
    if (nieuw.nacht) localStorage.setItem('lees-nacht', '1');
    else localStorage.removeItem('lees-nacht');
    localStorage.setItem('kleurweergave', nieuw.kleur);
  } catch {
    /* geen opslag: de keuze geldt dan alleen voor dit bezoek */
  }
  luisteraars.forEach((f) => f());
}

export const vergroot = () => zet({ ...voorkeur, stap: Math.min(LEES_STAPPEN.length - 1, voorkeur.stap + 1) });
export const verklein = () => zet({ ...voorkeur, stap: Math.max(0, voorkeur.stap - 1) });
export const zetKleur = (kleur: Kleurweergave) => zet({ ...voorkeur, kleur, nacht: nachtVoor(kleur) });
/** Het maantje in de kopbalk; de avondweergave in een leesvenster doet hetzelfde. */
export const wisselDonker = () => zetKleur(naMaantje(voorkeur.nacht));
export const wisselNacht = wisselDonker;
export const zetStap = (stap: number) => zet({ ...voorkeur, stap: Math.min(LEES_STAPPEN.length - 1, Math.max(0, stap)) });

// Systeem: meebewegen met de donkere modus van het apparaat.
if (typeof window !== 'undefined')
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (voorkeur.kleur === 'systeem') zet({ ...voorkeur, nacht: systeemDonker() });
  });

export function useLeesvoorkeur(): Voorkeur & { min: boolean; max: boolean } {
  const v = useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => voorkeur,
  );
  return { ...v, min: v.stap === 0, max: v.stap === LEES_STAPPEN.length - 1 };
}
