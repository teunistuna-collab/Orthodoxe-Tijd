import type { Heilige } from './heiligen';
import { formatMd, parseYmd } from './kalender';
import { heiligeIcoon, lageLandenTekst } from './heiligenIconen';
import { maakVelden, maakVraag, pas, type Velden } from './zoekwoorden';

// Gedeeld door Vandaag, Kalender, de Heiligen-pagina en de pop-up "Heiligen van de dag". Eén bron: lib/heiligen.ts
// (Heiligenjaar + Heiligen van de Lage Landen); de volledige teksten laadt lib/heiligenjaarTekst.ts per maand.

export type Resultaat = Heilige & { md: string; bron: 'hj' | 'nl' };

/** Tekst voor de categorieën op de Heiligen-pagina: namen en het begin van de brontekst. */
export const tekstVoorIndeling = (h: Resultaat) => `${h.opening ?? ''} ${h.naam} ${h.titel ?? ''}`;

// Eén keer per heilige opgebouwd (de namen veranderen niet)
const VELDEN = new Map<string, Velden>();
/** De doorzoekbare velden van een heilige: de naam, elke afzonderlijke naam, de titel, en het begin van de tekst als aanvulling. */
export function heiligeVelden(h: Heilige): Velden {
  let v = VELDEN.get(h.id);
  if (!v) VELDEN.set(h.id, (v = maakVelden([h.naam, ...(h.namen ?? []), h.titel], h.opening ?? h.kort)));
  return v;
}

/** Zoeken in een lijst heiligen, met dezelfde spellinghulp als het zoekvenster (lib/zoekwoorden.ts). Eerst wie zo heet,
 *  dan de rest; daarbinnen wie alleen staat vóór een groep, en verder de volgorde van de lijst. */
export function zoekHeiligen<T extends Heilige>(lijst: T[], invoer: string): T[] {
  const vraag = maakVraag(invoer);
  const ronde = (typefout: boolean) =>
    lijst.flatMap((h) => {
      const s = pas(vraag, heiligeVelden(h), typefout);
      return s === null ? [] : [{ h, s: s * 2 + ((h.namen?.length ?? 1) > 1 ? 1 : 0) }];
    });
  let hits = ronde(false);
  if (!hits.length) hits = ronde(true);
  return hits.sort((a, b) => a.s - b.s).map((x) => x.h);
}

/** Korte omschrijving uit de eigen bron, om heiligen met dezelfde naam te onderscheiden (niets bedacht): bij de Lage
 *  Landen de titel of korte omschrijving, anders het begin van de tekst uit het Heiligenjaar, tot de eerste zin. */
export function omschrijving(h: Heilige): string {
  if (h.nl) return h.titel && h.titel !== h.naam ? h.titel : h.kort || 'Heilige van de Lage Landen';
  const zin = (h.opening ?? '').split(/(?<=[.;])\s/)[0].trim();
  return zin.length > 92 ? `${zin.slice(0, zin.lastIndexOf(' ', 90))}…` : zin;
}

const metBron = (md: string) => (h: Heilige): Resultaat => ({ ...h, md, bron: h.nl ? 'nl' : 'hj' });

/** Alle vermeldingen van één kerkelijke dag (sleutel zoals '9-7'); ymd is de getoonde burgerlijke dag.
 *  Een jaar zonder 29 februari: de bron zegt dat die gedachtenis dan op 28 februari valt. */
export function vermeldingenVanDag(kerkKey: string, eigen: Record<string, Heilige[]> | undefined, ymd: string): Resultaat[] {
  const lijst = (eigen?.[kerkKey] ?? []).map(metBron(kerkKey));
  if (kerkKey === '2-28') {
    const jaar = parseYmd(ymd).getUTCFullYear();
    const schrikkel = (jaar % 4 === 0 && jaar % 100 !== 0) || jaar % 400 === 0;
    if (!schrikkel) lijst.push(...(eigen?.['2-29'] ?? []).map(metBron('2-29')));
  }
  return lijst;
}

/** Heiligen en andere gedachtenissen van de dag; de feesten van de dag staan apart (feestenUitHeiligenjaar, lib/kalender.ts). */
export function heiligenVanDag(kerkKey: string, eigen: Record<string, Heilige[]> | undefined, ymd: string): Resultaat[] {
  return vermeldingenVanDag(kerkKey, eigen, ymd).filter((h) => h.type !== 'feast');
}

/** De feesten die het Heiligenjaar op deze dag noemt. */
export function feestenUitHeiligenjaar(kerkKey: string, eigen: Record<string, Heilige[]> | undefined, ymd: string): Resultaat[] {
  return vermeldingenVanDag(kerkKey, eigen, ymd).filter((h) => h.type === 'feast');
}

/** De eerste heilige van een dag (geen feest of andere gedachtenis), voor de titel van de dag. */
export function eersteHeilige(lijst: Heilige[] | undefined): Heilige | undefined {
  return lijst?.find((h) => h.type === 'saint');
}

/** "H." ervoor, behalve als de naam al met een aanduiding begint ("Profeet …", "Eerbiedwaardige …", "HH. …"). */
export function heiligeTitel(naam: string): string {
  return /^(h\.|hh\.|heilige|profe|apostel|martela|grootmartela|priestermartela|nieuwe|eerbiedwaardige|rechtvaardige|maagd|zalige|synaxis|gedachtenis|overbrenging|vinding|ontslaping|alle |belijder|dwaas|\d)/i.test(naam) ? naam : `H. ${naam}`;
}

/** Inhoud van de leespop-up van één heilige. tekst = de volledige brontekst uit het Heiligenjaar (of null zolang die laadt).
 *  Bij een Heilige van de Lage Landen eerst de eigen levensbeschrijving, daarna (als dezelfde persoon in het
 *  Heiligenjaar staat) de tekst uit het Heiligenjaar. */
export function popupContent(h: Resultaat | null, tekst: string[] | null) {
  if (!h) return null;
  const laden = ['De tekst wordt geladen…'];
  const eigen = h.nl ? lageLandenTekst(h) ?? (h.kort ? [h.kort] : null) : null;
  const icoon = heiligeIcoon(h);
  return {
    title: h.naam,
    eyebrow: h.nl ? 'Heilige van de Lage Landen' : undefined,
    image: icoon ? { src: icoon.src, alt: icoon.alt } : undefined,
    subtitle: `${formatMd(h.md)}${h.titel && h.titel !== h.naam ? ` · ${h.titel}` : ''}`,
    paragraphs: eigen ?? (h.nl && !h.heiligenjaar ? [] : tekst ?? laden),
    ...(eigen && h.heiligenjaar ? { sections: [{ heading: 'Uit het Heiligenjaar', paragraphs: tekst ?? laden }] } : {}),
  };
}

// Een heilige en het feest van de dag zijn dezelfde gedachtenis als een kenmerkend woord van de naam in beide staat
// (bijvoorbeeld "Demetrius"); dan staat de heilige niet nog eens apart. Algemene woorden tellen niet mee.
const ALGEMEEN = new Set(['heilige', 'heiligen', 'martelaar', 'grootmartelaar', 'apostel', 'apostelen', 'profeet', 'moeder', 'grote', 'gelijk', 'evangelist', 'synaxis', 'gedachtenis', 'overbrenging', 'relieken', 'eerbiedwaardige']);
const woorden = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z]+/).filter((w) => w.length >= 5 && !ALGEMEEN.has(w));
export const zelfdeGedachtenis = (a: string, b: string) => woorden(a).some((w) => woorden(b).includes(w));
