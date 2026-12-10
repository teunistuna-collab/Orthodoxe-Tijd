import { useMemo, useSyncExternalStore } from 'react';
import { serviceConfig, type ServiceMapping } from './etmaal';
import { parseYmd, utc, ymd } from './kalender';

// Eigen gebedstijden (spec: docs/superpowers/specs/2026-11-28-gebedstijden-avondwissel-design.md): per dienst een tijd,
// "Derde en zesde uur samen", en de liturgische dag die bij de vespers begint. Pure rekenfuncties (scripts/
// gebedstijden.check.ts) en een kleine store op het toestel (patroon van lib/leesvoorkeur.ts).

export interface Gebedstijden {
  /** Eigen tijd per dienst (titel uit serviceConfig → "HH:MM"); ontbreekt een dienst, dan de standaard */
  tijden: Record<string, string>;
  derdeZesdeSamen: boolean;
}
export const STANDAARD_GEBEDSTIJDEN: Gebedstijden = { tijden: {}, derdeZesdeSamen: false };

const TIJD = /^([01]\d|2[0-3]):[0-5]\d$/;
const TITELS = new Set(serviceConfig.map((s) => s.title));
const minuten = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Voorkeuren uit opslag (onbetrouwbaar): alleen bekende diensten met een geldige tijd; vespers alleen 12:00–23:59. */
export function schoonGebedstijden(v: unknown): Gebedstijden {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  const ruw = o.tijden && typeof o.tijden === 'object' ? (o.tijden as Record<string, unknown>) : {};
  const tijden: Record<string, string> = {};
  for (const [k, t] of Object.entries(ruw)) {
    if (!TITELS.has(k) || typeof t !== 'string' || !TIJD.test(t)) continue;
    if (k === 'Vespers' && minuten(t) < 12 * 60) continue;
    tijden[k] = t;
  }
  return { tijden, derdeZesdeSamen: o.derdeZesdeSamen === true };
}

export const tijdVan = (titel: string, g: Gebedstijden) => g.tijden[titel] ?? serviceConfig.find((s) => s.title === titel)?.time ?? '00:00';

/** De dienst die nu aan de beurt is: de laatste begintijd vóór of op nu; vóór de vroegste tijd de laatste van de avond
 *  ervoor. Bij samennemen geldt het Derde uur ook in de tijd van het Zesde uur. */
export function dienstOp(nu: Date, g: Gebedstijden): ServiceMapping {
  const m = nu.getHours() * 60 + nu.getMinutes();
  const met = serviceConfig.map((d) => ({ d, t: minuten(tijdVan(d.title, g)) })).sort((a, b) => b.t - a.t);
  const d = (met.find((x) => x.t <= m) ?? met[0]).d;
  return g.derdeZesdeSamen && d.title === 'Zesde Uur' ? serviceConfig.find((s) => s.title === 'Derde Uur')! : d;
}

/** De liturgische dag: de gewone datum, of vanaf de vesperstijd de volgende dag (als UTC-middernacht). */
export function liturgischeDatum(nu: Date, g: Gebedstijden): Date {
  const na = nu.getHours() * 60 + nu.getMinutes() >= minuten(tijdVan('Vespers', g));
  return utc(nu.getFullYear(), nu.getMonth() + 1, nu.getDate() + (na ? 1 : 0));
}

/* ---------- Opslag ---------- */

const SLEUTEL = 'gebedstijden';
const lees = (): Gebedstijden => {
  try {
    return schoonGebedstijden(JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}'));
  } catch {
    return STANDAARD_GEBEDSTIJDEN;
  }
};
let huidig: Gebedstijden = typeof localStorage === 'undefined' ? STANDAARD_GEBEDSTIJDEN : lees();
const luisteraars = new Set<() => void>();
function zet(g: Gebedstijden) {
  huidig = schoonGebedstijden(g);
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(huidig));
  } catch {
    /* geen opslag: geldt alleen voor dit bezoek */
  }
  luisteraars.forEach((f) => f());
}
export const huidigeGebedstijden = () => huidig;
export const zetTijd = (titel: string, tijd: string) => zet({ ...huidig, tijden: { ...huidig.tijden, [titel]: tijd } });
export const zetSamen = (aan: boolean) => zet({ ...huidig, derdeZesdeSamen: aan });
export const herstelTijden = () => zet({ ...huidig, tijden: {} });
// Ongedaan maken na herstellen: de vorige eigen tijden terugzetten
export const zetTijden = (tijden: Record<string, string>) => zet({ ...huidig, tijden });
const abonneer = (f: () => void) => {
  luisteraars.add(f);
  return () => {
    luisteraars.delete(f);
  };
};
export const useGebedstijden = (): Gebedstijden => useSyncExternalStore(abonneer, huidigeGebedstijden);

// Een ander tabblad wijzigt de tijden: hier meteen overnemen
if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== SLEUTEL) return;
    huidig = lees();
    luisteraars.forEach((f) => f());
  });

/* ---------- De klok: één gedeelde tik per minuut (en bij terugkeer naar de app), zolang iemand meekijkt ---------- */

let klokNu = new Date();
const klokLuisteraars = new Set<() => void>();
let stopKlok: (() => void) | null = null;
const tik = () => {
  klokNu = new Date();
  klokLuisteraars.forEach((f) => f());
};
function abonneerKlok(f: () => void) {
  klokLuisteraars.add(f);
  if (!stopKlok) {
    tik();
    const t = window.setInterval(tik, 60_000);
    const zicht = () => document.visibilityState === 'visible' && tik();
    document.addEventListener('visibilitychange', zicht);
    stopKlok = () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', zicht);
    };
  }
  return () => {
    klokLuisteraars.delete(f);
    if (!klokLuisteraars.size) {
      stopKlok?.();
      stopKlok = null;
    }
  };
}
const useKlok = () => useSyncExternalStore(abonneerKlok, () => klokNu);
export function useDienstNu(): ServiceMapping {
  const g = useGebedstijden();
  return dienstOp(useKlok(), g);
}
/** De liturgische dag; hetzelfde Date-object zolang de dag niet wisselt (veilig als afhankelijkheid van useMemo). */
export function useLiturgischeDatum(): Date {
  const g = useGebedstijden();
  const dag = ymd(liturgischeDatum(useKlok(), g));
  return useMemo(() => parseYmd(dag), [dag]);
}
