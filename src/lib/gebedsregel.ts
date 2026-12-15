import { GEBEDEN, GEBEDEN_ZICHTBAAR, type Gebed } from './gebeden';

// Persoonlijke gebedsregel (spec docs/superpowers/specs/2026-12-15-gebedsregel-design.md): een eigen ochtend- en avondregel
// uit de gebeden van de app. Een hulp, geen meetlat: er wordt niets bijgehouden over of en hoe ver je gebeden hebt.
export type Moment = 'ochtend' | 'avond';
export const MOMENTEN: Moment[] = ['ochtend', 'avond'];
export const AANTALLEN = [33, 50, 100] as const;
export type Onderdeel = { gebed: string; aantal?: (typeof AANTALLEN)[number] };
export type Regel = Record<Moment, Onderdeel[]>;

export const MAX_ONDERDELEN = 12;
export const JEZUSGEBED = 'jezusgebed';
export const LEEG: Regel = { ochtend: [], avond: [] };

/** Een eigen regel samenstellen kan pas als de gebeden zijn vrijgegeven (15-12-2026); tot dan is er alleen de korte regel */
export const SAMENSTELLEN = GEBEDEN_ZICHTBAAR;

/** De korte regel van de H. Serafim van Sarov: driemaal het Onze Vader, driemaal Wees gegroet, Moeder Gods en eenmaal de
 *  Geloofsbelijdenis (#gebedsregel/kort); deze drie gebeden zijn al vrijgegeven */
export type Stap = Onderdeel & { keer?: number };
export const KORT: Stap[] = [{ gebed: 'onze-vader', keer: 3 }, { gebed: 'moeder-gods-en-maagd', keer: 3 }, { gebed: 'geloofsbelijdenis-pdf' }];

export const gebedVan = (id: string): Gebed | undefined => GEBEDEN.find((g) => g.id === id);

function schoonMoment(x: unknown): Onderdeel[] {
  if (!Array.isArray(x)) return [];
  const uit: Onderdeel[] = [];
  for (const o of x) {
    const gebed = (o as { gebed?: unknown })?.gebed;
    if (typeof gebed !== 'string' || !gebedVan(gebed) || uit.some((u) => u.gebed === gebed)) continue;
    if (gebed === JEZUSGEBED) {
      const a = (o as { aantal?: unknown }).aantal;
      uit.push({ gebed, aantal: AANTALLEN.find((n) => n === a) ?? 33 });
    } else uit.push({ gebed });
    if (uit.length >= MAX_ONDERDELEN) break;
  }
  return uit;
}

/** Wat uit de opslag komt, als geldige regel: onbekende of dubbele gebeden weg, aantal alleen bij het Jezusgebed */
export function schoonRegel(x: unknown): Regel {
  const r = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  return { ochtend: schoonMoment(r.ochtend), avond: schoonMoment(r.avond) };
}

/** Van 4:00 tot 12:00 de ochtendregel, anders de avondregel (lokaal uur) */
export const momentVan = (uur: number): Moment => (uur >= 4 && uur < 12 ? 'ochtend' : 'avond');

/** Korte titel: "Het Jezusgebed" wordt "Jezusgebed" */
export const korteTitel = (g: Gebed) => g.titel.replace(/^(Het|De) /, '');

/** Onderregel op Vandaag: "Morgengebeden · Psalm 50 · Jezusgebed (50)" */
export const regelOnder = (o: Onderdeel[]) =>
  o.map((x) => `${korteTitel(gebedVan(x.gebed)!)}${x.aantal ? ` (${x.aantal})` : ''}`).join(' · ');
