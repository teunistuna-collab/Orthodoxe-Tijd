import { GEBEDEN } from './gebeden';
import type { Stuk } from './speler';
import { naamVan, serviceConfig, slugVan, type ServiceMapping } from './etmaal';
import type { Feest } from './feesten';

/** De psalmen van de Hexapsalm in de Metten (de tekst zelf: lib/hexapsalm.ts). */
export const HEXAPSALM_NRS = [3, 37, 62, 87, 102, 142];

// De gebedsweg (spec: docs/superpowers/specs/2026-11-05-gebedsweg-design.md): de volgorde van een gebedsuur en welke
// onderdelen nu te bidden zijn. Zonder React of browser (behalve laadUurBestand), zodat scripts/gebedsweg.check.ts het
// los kan controleren.
//
// Standaard: de Inleidende gebeden, dan de psalmen van het uur (lib/etmaal.ts). Staat er een
// public/data/uren/<slug>.json, dan bepaalt dat bestand de hele volgorde; "tekst": null betekent "volgt nog" en
// "alleen": "zon-en-feestdag" bij een psalm betekent: alleen op zon- en feestdagen (de polyeleos in de Metten).

export type Onderdeel =
  | { soort: 'psalm'; titel: string; nr: number; beschikbaar: boolean; pdf?: string }
  | { soort: 'gebed'; titel: string; id: string; beschikbaar: boolean }
  | { soort: 'tekst'; titel: string; tekst: string | null; beschikbaar: boolean }
  /** Een psalm van de Hexapsalm in de Metten, met de eigen aangeleverde tekst en aanwijzingen (lib/hexapsalm.ts) */
  | { soort: 'hexapsalm'; titel: string; nr: number; beschikbaar: boolean };

export type KortStap = { soort: 'aanbidding' } | { soort: 'kernvers'; kernvers: ServiceMapping['kernvers'] } | { soort: 'slotgebed' };

/** De eerste pagina van Kort: de aanbidding, drie regels (aangeleverd 15-11-2026; "neerknielen" aaneen en de middelste
 *  regel aangevuld op aanwijzing van de gebruiker, 27-11-2026; nieuwe tekst aangeleverd 17-12-2026). */
export const AANBIDDING = GEBEDEN.find((g) => g.id === 'kom-laat-ons')!.tekst.split('\n\n');
/** De laatste pagina van Kort: het slotgebed (aangeleverd 5-12-2026, in plaats van het Jezusgebed). `herhaal` is een aanwijzing,
 *  niet om hardop te lezen. */
export const SLOTGEBED: { regels: string[]; herhaal?: string }[] = [
  { regels: ['Eer aan de Vader en de Zoon en de Heilige Geest,', 'nu en altijd en in de eeuwen der eeuwen. Amen.'] },
  { regels: ['Heer, ontferm U.'], herhaal: '(3x)' },
  { regels: ['Door de gebeden van onze heilige vaders en moeders, Heer Jezus Christus onze God, ontferm U over ons. Amen.'] },
];
/** Het slot-Amen van de laatste tekst valt weg: daar staat de knop Amen al (20-12-2026, anders dubbel) */
export const zonderAmen = (s: string) => s.replace(/\s*Amen\.?\s*$/, '');

export type BronOnderdeel = { psalm: number; alleen?: 'zon-en-feestdag' } | { hexapsalm: number } | { gebed: string } | { titel: string; tekst: string | null }
  /** Een tekst per weekdag, zondag eerst. Het avondgebed hoort al bij de volgende kerkelijke dag: lichtgebed 1 (zondag)
   *  op zaterdagavond, 2 (maandag) op zondagavond … (aangeleverd 18-12-2026) */
  | { titel: string; perWeekdag: string[] };
export interface UurBestand {
  onderdelen: BronOnderdeel[];
}

/** Psalmnummer → kernvers, uit alle uren (lib/etmaal.ts: het kernvers van de dienst en de psalmKernverzen): "Psalm Kernvers: 103:24"
 *  hoort bij Psalm 103. */
const KERNVERZEN = new Map(serviceConfig.flatMap((s) => [s.kernvers, ...(s.psalmKernverzen ?? [])]).map((k) => [Number(/\d+/.exec(k.reference)?.[0]), k]));

/** Kort: eerst de aanbidding, dan een pagina per psalm van het uur waarvan een kernvers bekend is (in de volgorde van het uur), daarna het
 *  slotgebed. Zonder zo'n psalm het eigen kernvers van het uur. */
export function kortVan(d: ServiceMapping, onderdelen: Onderdeel[]): KortStap[] {
  const nrs = [...new Set(onderdelen.flatMap((o) => (o.soort === 'psalm' || o.soort === 'hexapsalm' ? [o.nr] : [])))];
  const verzen = nrs.flatMap((nr): KortStap[] => {
    const k = KERNVERZEN.get(nr);
    return k ? [{ soort: 'kernvers', kernvers: k }] : [];
  });
  return [{ soort: 'aanbidding' }, ...(verzen.length ? verzen : [{ soort: 'kernvers' as const, kernvers: d.kernvers }]), { soort: 'slotgebed' }];
}

const OPENING = 'inleidende-gebeden-pdf';
/** Gebeden die de uren noemen maar die nog worden aangeleverd (16-12-2026 uit gebeden.ts gehaald): wel een leesbare naam */
const NOG_AAN_TE_LEVEREN: Record<string, string> = { [OPENING]: 'Inleidende gebeden' };
const psalmNr = (title: string) => Number(title.replace('Psalm ', ''));

function geldigOnderdeel(o: unknown): o is BronOnderdeel {
  if (!o || typeof o !== 'object') return false;
  const x = o as Record<string, unknown>;
  if ('psalm' in x) return typeof x.psalm === 'number' && Number.isInteger(x.psalm) && x.psalm >= 1 && x.psalm <= 150 && (x.alleen === undefined || x.alleen === 'zon-en-feestdag');
  if ('hexapsalm' in x) return typeof x.hexapsalm === 'number' && HEXAPSALM_NRS.includes(x.hexapsalm);
  if ('gebed' in x) return typeof x.gebed === 'string';
  if ('perWeekdag' in x) return typeof x.titel === 'string' && Array.isArray(x.perWeekdag) && x.perWeekdag.length === 7 && x.perWeekdag.every((t) => typeof t === 'string');
  return typeof x.titel === 'string' && (typeof x.tekst === 'string' || x.tekst === null);
}

/** Een aangeleverd uurbestand, of null als het niet de verwachte vorm heeft. */
export function leesUurBestand(json: unknown): UurBestand | null {
  const delen = json && typeof json === 'object' ? (json as { onderdelen?: unknown }).onderdelen : undefined;
  return Array.isArray(delen) && delen.every(geldigOnderdeel) ? { onderdelen: delen } : null;
}

/** Zondag, of een feest van rang polyeleos (4) of hoger, of een van de grote feesten. */
export const isZonOfFeestdag = (dag: { weekdag: number; feesten: Pick<Feest, 'groot' | 'rang'>[] }) =>
  dag.weekdag === 0 || dag.feesten.some((f) => f.groot || (f.rang ?? 0) >= 4);

/** De onderdelen van een uur in volgorde, elk met "beschikbaar" (nu te bidden). */
export function onderdelenVan(d: ServiceMapping, aangeleverd: UurBestand | null, psalmMetTekst: (nr: number) => boolean, gebedenZichtbaar: boolean, zonOfFeest = false): Onderdeel[] {
  const bron: BronOnderdeel[] = aangeleverd?.onderdelen ?? [{ gebed: OPENING }, ...d.psalms.map((p) => ({ psalm: psalmNr(p.title) }))];
  return bron.filter((o) => zonOfFeest || !('alleen' in o && o.alleen)).map((o): Onderdeel => {
    if ('psalm' in o) {
      const pdf = d.psalms.find((p) => psalmNr(p.title) === o.psalm)?.pdf;
      return { soort: 'psalm', titel: `Psalm ${o.psalm}`, nr: o.psalm, beschikbaar: psalmMetTekst(o.psalm), pdf };
    }
    if ('hexapsalm' in o) return { soort: 'hexapsalm', titel: `Hexapsalm: Psalm ${o.hexapsalm}`, nr: o.hexapsalm, beschikbaar: true };
    if ('gebed' in o) {
      const g = GEBEDEN.find((x) => x.id === o.gebed);
      return { soort: 'gebed', titel: g?.titel ?? NOG_AAN_TE_LEVEREN[o.gebed] ?? o.gebed, id: o.gebed, beschikbaar: gebedenZichtbaar && !!g };
    }
    if ('perWeekdag' in o) {
      const i = (new Date().getDay() + 1) % 7;
      return { soort: 'tekst', titel: `${o.titel} ${i + 1}`, tekst: o.perWeekdag[i], beschikbaar: !!o.perWeekdag[i].trim() };
    }
    return { soort: 'tekst', titel: o.titel, tekst: o.tekst, beschikbaar: !!o.tekst?.trim() };
  });
}

const uurBestanden = new Map<string, Promise<UurBestand | null>>();
/** Laadt public/data/uren/<slug>.json één keer. Ontbreekt het: null. Kapot: null met een waarschuwing. */
export function laadUurBestand(slug: string): Promise<UurBestand | null> {
  let p = uurBestanden.get(slug);
  if (!p) {
    p = fetch(`/data/uren/${slug}.json`)
      .then(async (r) => {
        // Een ontbrekend bestand geeft bij Vite en de hosting index.html terug (geen JSON): dan is er geen bestand.
        if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null;
        const b = leesUurBestand(await r.json().catch(() => undefined));
        if (!b) console.warn(`public/data/uren/${slug}.json heeft een onbekende vorm; de standaardvolgorde geldt.`);
        return b;
      })
      .catch(() => null);
    uurBestanden.set(slug, p);
  }
  return p;
}

/** Stapnummer uit het adres (1-gebaseerd) naar een index (0-gebaseerd), of null als het niet bestaat. */
export function stapIndex(raw: string | undefined, lengte: number): number | null {
  const n = Number(raw);
  return raw && Number.isInteger(n) && n >= 1 && n <= lengte ? n - 1 : null;
}

export function bidPad(slug: string, weg?: string, n?: number): string {
  return `#etmaal/${slug}/bid${weg ? `/${weg}` : ''}${n ? `/${n}` : ''}`;
}

/** "Het gebed van de Vespers", "Het gebed van het Derde uur". */
export const gebedTitel = (d: ServiceMapping) => `Het gebed van ${d.title.endsWith(' Uur') ? 'het' : 'de'} ${naamVan(d)}`;

const AVONDUREN = ['Vespers', 'Completen', 'Middernachtdienst', 'Metten'];
/** Avond- en nachturen: bij de leesweergave "systeem" bidt de gebedsweg dan in de nachtkleuren. */
export const isAvonduur = (d: ServiceMapping) => AVONDUREN.includes(d.title);

/** De tekst van de hoofdknop aan het begin van een uur (19-11-2026): alleen "Bid het hele uur" als alle onderdelen er zijn;
 *  anders wat de knop werkelijk opent ("Bid de beschikbare psalm(en)" of "Bid de beschikbare delen"). */
export function heelUurLabel(delen: Onderdeel[]): string {
  const beschikbaar = delen.filter((o) => o.beschikbaar);
  if (beschikbaar.length === delen.length) return 'Bid het hele uur';
  if (beschikbaar.every((o) => o.soort === 'psalm' || o.soort === 'hexapsalm')) return beschikbaar.length === 1 ? 'Bid de beschikbare psalm' : 'Bid de beschikbare psalmen';
  return 'Bid de beschikbare delen';
}

/** "Beluister dit uur" (spec psalmaudio): de psalmen van het uur (ook de Hexapsalm) die een opname hebben, in de volgorde
 *  van het uur. */
export function luisterLijst(onderdelen: Onderdeel[], heeftOpname: (nr: number) => boolean, metSlot = false): Stuk[] {
  const lijst: Stuk[] = [];
  let psalmen = 0;
  for (const o of onderdelen) {
    if (o.soort !== 'psalm' && o.soort !== 'hexapsalm') continue;
    if (heeftOpname(o.nr)) lijst.push(o.nr);
    // Kleine uren (Plaatsing.txt): het slotfragment één keer na de derde psalm van de vaste reeks, ook als die psalm zelf
    // (nog) geen opname heeft; dan volgt het op de laatste beschikbare psalm daarvoor
    if (metSlot && o.soort === 'psalm' && ++psalmen === 3 && lijst.length) lijst.push('psalmen-slot');
  }
  return lijst;
}
/** Bij het lezen van een klein uur: de stap (index in de beschikbare onderdelen) waarna het slot van de psalmen staat.
 *  Dat is de derde psalm van de vaste reeks, of de laatste beschikbare psalm daarvoor; -1 als die er niet is. */
export function psalmSlotStap(delen: Onderdeel[]): number {
  const beschikbaar = delen.filter((o) => o.beschikbaar);
  let psalmen = 0;
  let slot = -1;
  for (const o of delen) {
    if (o.soort !== 'psalm') continue;
    if (o.beschikbaar) slot = beschikbaar.indexOf(o);
    if (++psalmen === 3) return slot;
  }
  return -1;
}
/** Eerste, Derde, Zesde en Negende uur: na de drie psalmen klinkt het slotfragment. */
export const metPsalmenSlot = (d: ServiceMapping) => ['Eerste Uur', 'Derde Uur', 'Zesde Uur', 'Negende Uur'].includes(d.title);

/** De psalmen met een opname (lijst) en het aantal psalmen van het uur (totaal): "2 van 3 psalmen als opname". */
export function opnamesVan(onderdelen: Onderdeel[], heeftOpname: (nr: number) => boolean, metSlot = false) {
  const lijst = luisterLijst(onderdelen, heeftOpname, metSlot);
  return { lijst, opnames: lijst.filter((s) => typeof s === 'number').length, totaal: onderdelen.filter((o) => o.soort === 'psalm' || o.soort === 'hexapsalm').length };
}

/** De opnames van een uur, uit het aangeleverde uurbestand (zoals "Beluister dit uur"); voor de keuzelijst in de speler. */
export const uurOpnames = (d: ServiceMapping, zonOfFeest: boolean, heeftOpname: (nr: number) => boolean) =>
  laadUurBestand(slugVan(d)).then((b) => opnamesVan(onderdelenVan(d, b, () => true, true, zonOfFeest), heeftOpname, metPsalmenSlot(d)));

/** Bidden met de Vroege Kerk (opzet 20261216): naast de uren zelf (volgorde in public/data/uren/<uur>.json) twee korte
 *  gebeden, het Ochtendgebed (alternatief voor de Metten) en het Avondgebed (alternatief voor de Vespers). Hun volgorde
 *  staat in public/data/diensten/<sleutel>.json onder `kort`; `uur` geeft de psalm-PDF's en de nachtkleuren. */
export type DienstVorm = { sleutel: string; pad: string; naam: string; uur: string };
type Dienst = { titel: string; onder: string; vormen: DienstVorm[] };
const vorm = (naam: string, uur: string): DienstVorm => ({ sleutel: 'kort', pad: 'kort', naam, uur });
export const DIENSTEN = {
  avondgebed: { titel: 'Avondgebed', onder: 'Korter alternatief voor de Vespers', vormen: [vorm('Avondgebed', 'Vespers')] },
  ochtendgebed: { titel: 'Ochtendgebed', onder: 'Korter alternatief voor de Metten', vormen: [vorm('Ochtendgebed', 'Metten')] },
} satisfies Record<string, Dienst>;
export type DienstSleutel = keyof typeof DIENSTEN;
export type DienstBestand = Record<string, UurBestand>;
export const uurVan = (titel: string) => serviceConfig.find((s) => s.title === titel)!;

const dienstBestanden = new Map<DienstSleutel, Promise<DienstBestand | null>>();
/** Laadt public/data/diensten/<sleutel>.json één keer; null als het ontbreekt of een vorm een onbekende vorm heeft. */
export function laadDienst(k: DienstSleutel): Promise<DienstBestand | null> {
  let p = dienstBestanden.get(k);
  if (!p) {
    p = fetch(`/data/diensten/${k}.json`)
      .then(async (r) => {
        if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null;
        const j = (await r.json().catch(() => undefined)) as Record<string, unknown> | undefined;
        const b: DienstBestand = {};
        for (const v of DIENSTEN[k].vormen) {
          const u = leesUurBestand(j?.[v.sleutel]);
          if (!u) {
            console.warn(`public/data/diensten/${k}.json: "${v.sleutel}" ontbreekt of heeft een onbekende vorm.`);
            return null;
          }
          b[v.sleutel] = u;
        }
        return b;
      })
      .catch(() => null);
    dienstBestanden.set(k, p);
  }
  return p;
}

