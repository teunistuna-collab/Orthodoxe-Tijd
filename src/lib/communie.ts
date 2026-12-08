// Communie en biecht (#communie; spec docs/superpowers/specs/2026-12-08-communie-biecht-design.md). Alle teksten levert de
// gebruiker aan en worden letterlijk overgenomen; zolang een onderdeel geen delen heeft, wordt het niet getoond. Oosters
// Orthodox. Zonder React of browser, zodat scripts/communie.check.ts het los kan lezen.

export type Kant = 'communie' | 'biecht';
export type OnderdeelId = 'voor' | 'na' | 'geweten' | 'biecht-gebed';
export interface Deel {
  titel: string;
  tekst: string;
}
export interface Onderdeel {
  id: OnderdeelId;
  kant: Kant;
  titel: string;
  wanneer: string;
  /** false voor het gewetensonderzoek: alleen lezen, geen "Bid stap voor stap" */
  bidbaar: boolean;
  /** Elk gebed of elke ode is één deel (één stap); leeg = nog niet aangeleverd */
  delen: Deel[];
}

export const KANTEN: Kant[] = ['communie', 'biecht'];
export const KANT_TITEL: Record<Kant, string> = { communie: 'Communie', biecht: 'Biecht' };

/** De uitleg per kant, in alinea's; aangeleverd door de gebruiker */
export const UITLEG: Record<Kant, string[]> = { communie: [], biecht: [] };

/** De bron van de teksten, zodra de gebruiker die noemt */
export const BRON: string | null = null;

export const ONDERDELEN: Onderdeel[] = [
  { id: 'voor', kant: 'communie', titel: 'Gebeden vóór de communie', wanneer: 'De avond vóór en de ochtend van de communie', bidbaar: true, delen: [] },
  { id: 'na', kant: 'communie', titel: 'Dankgebeden na de communie', wanneer: 'Na de communie', bidbaar: true, delen: [] },
  { id: 'geweten', kant: 'biecht', titel: 'Gewetensonderzoek', wanneer: 'Ter voorbereiding op de biecht', bidbaar: false, delen: [] },
  { id: 'biecht-gebed', kant: 'biecht', titel: 'Gebed vóór de biecht', wanneer: 'Vóór de biecht', bidbaar: true, delen: [] },
];

export const zichtbaar = (kant?: Kant, onderdelen: Onderdeel[] = ONDERDELEN) =>
  onderdelen.filter((o) => o.delen.length > 0 && (!kant || o.kant === kant));

export const heeftInhoud = (onderdelen: Onderdeel[] = ONDERDELEN, uitleg: Record<Kant, string[]> = UITLEG) =>
  zichtbaar(undefined, onderdelen).length > 0 || KANTEN.some((k) => uitleg[k].length > 0);

/** Alles tussen haakjes is een aanwijzing ("(3x)", "(buiging)"): klein en rood, niet hardop. Geen teken gaat verloren. */
export function splitsRubrieken(regel: string): { tekst: string; rubriek: boolean }[] {
  return regel
    .split(/(\([^()]*\))/)
    .filter((d) => d !== '')
    .map((d) => ({ tekst: d, rubriek: /^\([^()]*\)$/.test(d) }));
}

/** Tekst in alinea's (gescheiden door een lege regel), elk een lijst regels; \r\n telt als \n */
export const alineas = (tekst: string): string[][] =>
  tekst
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((a) => a.split('\n').filter((r) => r.trim() !== ''))
    .filter((a) => a.length > 0);

/** #communie/<id> (leesvenster) of #communie/<id>/bid/<n> (stap n). Onbekend of zonder tekst: null; een stap die niet
 *  bestaat of een onderdeel dat niet bidbaar is: het leesvenster. */
export function leesAdres(hash: string, onderdelen: Onderdeel[] = ONDERDELEN): { onderdeel: Onderdeel; stap: number | null } | null {
  const m = hash.match(/^#communie\/([a-z-]+)(?:\/bid\/(\d+))?$/);
  if (!m) return null;
  const onderdeel = zichtbaar(undefined, onderdelen).find((o) => o.id === m[1]);
  if (!onderdeel) return null;
  const n = m[2] ? Number(m[2]) : null;
  const stap = n !== null && onderdeel.bidbaar && n >= 1 && n <= onderdeel.delen.length ? n : null;
  return { onderdeel, stap };
}

/** Vormfouten in de gegevens (voor de check): dubbele id, lege titel of wanneer, deel zonder titel of tekst */
export function fouten(onderdelen: Onderdeel[] = ONDERDELEN): string[] {
  const uit: string[] = [];
  const gezien = new Set<string>();
  for (const o of onderdelen) {
    if (gezien.has(o.id)) uit.push(`${o.id}: dubbele id`);
    gezien.add(o.id);
    if (!o.titel.trim()) uit.push(`${o.id}: zonder titel`);
    if (!o.wanneer.trim()) uit.push(`${o.id}: zonder wanneer`);
    o.delen.forEach((d, i) => {
      if (!d.titel.trim()) uit.push(`${o.id}: deel ${i + 1} zonder titel`);
      if (!d.tekst.trim()) uit.push(`${o.id}: deel ${i + 1} zonder tekst`);
    });
  }
  return uit;
}
