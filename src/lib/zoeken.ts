import { communieTitel, heeftInhoud } from './communie';
import { naamVan, serviceConfig, slugVan } from './etmaal';
import { GEBEDEN, GEBEDEN_ZICHTBAAR, VRIJ, type Gebed } from './gebeden';
import { BEWEEGLIJKE_FEESTEN, DERTIEN, OVERIGE_VASTE, type Feest } from './feesten';
import type { HeiligeMetDatum } from './heiligen';
import { addDays, civilVanKerkdatum, formatDag, formatLang, kerkDatum, MAANDEN, MAANDEN_KORT, orthodoxPascha, utc, ymd, type Mode } from './kalender';
import { vastenPeriodes, volgendeFeestDatum } from './overzicht';
import { heiligeVelden, omschrijving, type Resultaat } from './heiligenPopup';
import { PSALMEN, zoekPsalmen } from './psalmen';
import { GEWONE_WOORDEN, maakVelden, maakVraag, normaliseer, pas, type Velden, type Vraag } from './zoekwoorden';

const GEBOORTEVASTEN = 'kerstvasten'; // id in lib/overzicht.ts

// Centraal zoeken over bestaande inhoud: pagina's, psalmen, gebeden, feesten, heiligen en datums.
// Losse, React-vrije logica, zodat een latere app dezelfde index kan gebruiken.

export type ZoekTreffer =
  | { soort: 'pagina'; titel: string; onder: string; id: string }
  | { soort: 'gebed'; titel: string; onder: string; gebed: Gebed }
  | { soort: 'feest'; titel: string; onder: string; feest: Feest; datum: Date }
  | { soort: 'heilige'; titel: string; over: string; onder: string; heilige: Resultaat }
  | { soort: 'datum'; titel: string; onder: string; ymd: string }
  | { soort: 'psalm'; titel: string; onder: string; nr: number };

export interface ZoekGroep {
  titel: string;
  items: ZoekTreffer[];
  /** Zoveel staan er meteen; de rest komt met "Toon alle resultaten" */
  kort: number;
}

// `id` is het adres. De diensten en de vrijgegeven gebeden staan er los in, zodat ze op naam te vinden zijn.
export const PAGINAS: { id: string; titel: string; onder: string; extra?: string }[] = [
  { id: 'vandaag', titel: 'Vandaag', onder: 'De dag van vandaag' },
  { id: 'kalender', titel: 'Kalender', onder: 'De kerkelijke kalender per maand', extra: 'maand|datum' },
  { id: 'adem', titel: 'Jezusgebed', onder: 'Bid in je eigen tempo', extra: 'adem|ademcyclus' },
  ...serviceConfig.map((d) => ({ id: `etmaal/${slugVan(d)}`, titel: naamVan(d), onder: `Gebedsuur · ${d.hoofdgedachtenis}`, extra: 'gebedsuur' })),
  ...(GEBEDEN_ZICHTBAAR ? [] : GEBEDEN.filter((g) => VRIJ.includes(g.id)).map((g) => ({ id: `gebeden/${g.categorie}/${g.id}`, titel: g.titel, onder: g.wanneer }))),
  { id: 'etmaal', titel: 'Etmaal', onder: 'De gebeden van dag en nacht', extra: 'uren|gebedsuren|psalmen' },
  { id: 'week', titel: 'Week', onder: 'Van zondag tot zaterdag', extra: 'weekcyclus|weekdagen' },
  { id: 'jaar', titel: 'Jaar', onder: 'Het ritme van het kerkelijk jaar', extra: 'jaarcyclus|kerkelijk jaar' },
  { id: 'pascha', titel: 'Pascha', onder: 'De Paschacyclus', extra: 'paascyclus|paschale cyclus|paschacyclus' },
  { id: 'geboorte', titel: 'Geboorte van Christus', onder: 'Van de Geboortevasten tot Theofanie', extra: 'geboortecyclus' },
  { id: 'geboortevasten', titel: 'Geboortevasten', onder: 'De veertig dagen vóór het feest van de Geboorte' },
  { id: 'gebeden', titel: 'Gebeden', onder: 'Het gebedenboek', extra: 'gebedenboek' },
  { id: 'gedachtenis', titel: 'Gedachtenis', onder: 'Bid voor levenden en ontslapenen', extra: 'levenden' },
  { id: 'gedachtenis/ontslapenen', titel: 'Gedachtenis van de ontslapenen', onder: 'Bid voor de zielenrust' },
  ...(heeftInhoud() ? [{ id: 'communie', titel: communieTitel(), onder: 'Voorbereiding en dankgebeden' }] : []),
  { id: 'vasten', titel: 'Vasten', onder: 'Vasten vandaag en de vastenperioden', extra: 'vastendag|vastenperiode' },
  { id: 'heiligen', titel: 'Heiligen', onder: 'Alle heiligen per dag en maand' },
  { id: 'feesten', titel: 'Feesten', onder: 'Pascha en de grote feesten' },
  { id: 'psalmen', titel: 'Psalmen', onder: 'Het psalter in de Septuagint-vertaling', extra: 'psalter' },
  { id: 'liturgie', titel: 'Goddelijke Liturgie', onder: 'De dienst van de Eucharistie', extra: 'liturgie|eucharistie' },
  { id: 'boeken', titel: 'Boeken', onder: 'Een kleine Orthodoxe bibliotheek', extra: 'bibliotheek' },
  { id: 'woordenlijst', titel: 'Woordenlijst', onder: 'Begrippen uit de Orthodoxe Kerk', extra: 'begrippen' },
  { id: 'bronnen', titel: 'Bronnen', onder: 'Bronnen & verwijzingen' },
  { id: 'instellingen', titel: 'Instellingen', onder: 'Kalender, tekstgrootte en weergave', extra: 'oude kalender|nieuwe kalender|juliaans|gregoriaans|traditie|tekstgrootte' },
];
const PAGINA_INGANGEN = PAGINAS.map((p) => ({ waarde: p, velden: maakVelden([p.titel, ...(p.extra?.split('|') ?? [])]) }));
const GEWOON = GEWONE_WOORDEN.map(([woorden, doelen]) => ({ doelen, velden: maakVelden(woorden.split(' ')) }));

type Ingang<T> = { waarde: T; velden: Velden; gewicht?: number };

export interface ZoekIndex {
  gebeden: Ingang<Gebed>[];
  feesten: Ingang<Feest>[];
  heiligen: Ingang<Resultaat>[];
}

/** De heiligen met een eigen teken in de kalender (lib/feesten.ts), met hun gewicht naar de rang van het feest. Op zo'n dag wint wie de meeste woorden met het feest
 *  deelt: op 6 december is dat de bisschop van Myra, niet de nieuwe martelaar Nikolaas van dezelfde dag. */
function metFeestteken(heiligen: HeiligeMetDatum[]): Map<string, number> {
  const perDag = new Map<string, HeiligeMetDatum[]>();
  for (const h of heiligen) if (h.type === 'saint') perDag.set(h.md, [...(perDag.get(h.md) ?? []), h]);
  const uit = new Map<string, number>();
  for (const f of OVERIGE_VASTE) {
    const woorden = maakVraag(f.naam);
    const beste = (perDag.get(f.md!) ?? [])
      .filter((h) => woorden.some((q) => heiligeVelden(h).velden.some((v) => v[0].k === q.k)))
      .map((h) => ({ h, n: woorden.filter((q) => (pas([q], { velden: [...heiligeVelden(h).velden, ...maakVelden([h.opening ?? '']).velden], tekst: [] }) ?? 9) <= 2).length }))
      .sort((a, b) => b.n - a.n)[0];
    if (beste) uit.set(beste.h.id, 100 + (f.rang ?? 0) * 20);
  }
  return uit;
}

/** Bouwt de index één keer (zodra de heiligenlijst geladen is). */
export function bouwIndex(ALLE_HEILIGEN: HeiligeMetDatum[]): ZoekIndex {
  const feesten = new Map<string, Feest>();
  for (const f of [...DERTIEN, ...BEWEEGLIJKE_FEESTEN, ...OVERIGE_VASTE]) if (!feesten.has(f.id)) feesten.set(f.id, f);
  const teken = metFeestteken(ALLE_HEILIGEN);

  // Heiligen en andere gedachtenissen uit het Heiligenjaar en de Heiligen van de Lage Landen; de feesten uit het
  // Heiligenjaar zijn te vinden via de feesten van de site. Zoeken op de getoonde naam en op elke vetgedrukte naam.
  const heiligen: Ingang<Resultaat>[] = ALLE_HEILIGEN.filter((h) => h.type !== 'feast').map((h) => ({
    waarde: { ...h, bron: h.nl ? ('nl' as const) : ('hj' as const) },
    velden: heiligeVelden(h),
    gewicht: (teken.get(h.id) ?? 0) + (h.nl ? 10 : 0) + ((h.namen?.length ?? 1) > 1 ? 0 : 2) + (h.type === 'saint' ? 1 : 0),
  }));

  return {
    gebeden: (GEBEDEN_ZICHTBAAR ? GEBEDEN : []).map((g) => ({ waarde: g, velden: maakVelden([g.titel, g.wanneer, g.categorie], g.tekst) })),
    feesten: [...feesten.values()].map((f) => ({
      waarde: f,
      velden: maakVelden([...f.naam.split(' · '), f.kort ?? '']),
      gewicht: f.id === 'pascha' ? 9 : f.groot ? 7 : f.rang ?? 0,
    })),
    heiligen,
  };
}

// Gelijke score: eerst het zwaarste gewicht (feestteken, liturgische rang, eigen lijst), daarna alfabetisch.
// Geeft ook de beste score terug, voor de volgorde van de groepen.
function beste<T>(vraag: Vraag, lijst: Ingang<T>[], typefout: boolean, naam: (t: T) => string): { items: T[]; top: number } {
  const hits: { t: T; s: number; g: number }[] = [];
  for (const x of lijst) {
    const s = pas(vraag, x.velden, typefout);
    if (s !== null) hits.push({ t: x.waarde, s, g: x.gewicht ?? 0 });
  }
  hits.sort((a, b) => a.s - b.s || b.g - a.g || naam(a.t).localeCompare(naam(b.t), 'nl'));
  return { items: hits.map((h) => h.t), top: hits[0]?.s ?? 9 };
}

/** Titel en omschrijving van een heilige. Bij een groep staat de gezochte naam voorop; de omschrijving is dan het stukje
 *  brontekst over die naam, of anders met wie hij samen wordt herdacht (de brontekst begint met een ander). */
export function heiligeRegel(h: Resultaat, vraag: Vraag): { titel: string; over: string } {
  const namen = h.namen ?? [];
  if (h.nl || namen.length < 2) return { titel: h.naam, over: h.nl && h.titel ? h.titel : omschrijving(h) };
  const past = (t: string) => pas(vraag, maakVelden([t])) ?? pas(vraag, maakVelden([t]), true);
  const i = namen.findIndex((n) => past(n) !== null);
  if (i < 0) return { titel: h.naam, over: omschrijving(h) };
  const rest = namen.filter((_, n) => n !== i);
  const titel = [namen[i], ...rest.slice(0, 3)].join(', ') + (rest.length > 3 ? ` en ${rest.length - 3} ${rest.length === 4 ? 'andere' : 'anderen'}` : '');
  const stuk = (h.opening ?? '').split(/;\s*/).find((z) => past(z) !== null);
  const zin = stuk && omschrijving({ ...h, opening: stuk });
  return { titel, over: i === 0 && zin ? zin : `Samen herdacht met ${rest.slice(0, 2).join(' en ')}` };
}

function maandUit(woord: string): number | null {
  if (woord.length < 3) return null;
  const i = MAANDEN.findIndex((m, n) => m.startsWith(woord) || MAANDEN_KORT[n] === woord);
  return i === -1 ? null : i + 1;
}

function geldig(j: number, m: number, d: number): boolean {
  return j >= 1900 && j <= 2099 && m >= 1 && m <= 12 && d >= 1 && d <= new Date(Date.UTC(j, m, 0)).getUTCDate();
}

/** Herkent "vandaag", "morgen", "6 augustus", "6 aug 2027", "6-8", "6/8/2027" en "pascha 2027". */
export function leesDatum(invoer: string, vandaag: Date): { label: string; datum: Date } | null {
  const q = normaliseer(invoer.trim()).replace(/\s+/g, ' ');
  const jaar = vandaag.getUTCFullYear();
  if (q === 'vandaag') return { label: 'Vandaag', datum: vandaag };
  if (q === 'morgen') return { label: 'Morgen', datum: addDays(vandaag, 1) };
  if (q === 'gisteren') return { label: 'Gisteren', datum: addDays(vandaag, -1) };

  const pascha = q.match(/^(pascha|pasen)(?: (\d{4}))?$/);
  if (pascha) {
    const j = pascha[2] ? Number(pascha[2]) : jaar;
    return j >= 1900 && j <= 2099 ? { label: `Pascha ${j}`, datum: orthodoxPascha(j) } : null;
  }

  let d: number | undefined, m: number | null | undefined, j = jaar;
  const metWoord = q.match(/^(\d{1,2}) ([a-z]+)\.?(?: (\d{4}))?$/);
  const metCijfers = q.match(/^(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{4}))?$/);
  if (metWoord) [d, m, j] = [Number(metWoord[1]), maandUit(metWoord[2]), metWoord[3] ? Number(metWoord[3]) : jaar];
  else if (metCijfers) [d, m, j] = [Number(metCijfers[1]), Number(metCijfers[2]), metCijfers[3] ? Number(metCijfers[3]) : jaar];
  if (d === undefined || !m || !geldig(j, m, d)) return null;
  const datum = utc(j, m, d);
  return { label: formatLang(datum), datum };
}

/** De datum van een feest of heilige in de zoekresultaten. Juliaans: eerst de kerkelijke datum, dan de burgerlijke dag
 *  ("Kerkelijk 7 november · vrijdag 20 november 2026"); gregoriaans vallen ze samen en staat er één datum. */
export function datumRegel(civil: Date, mode: Mode): string {
  return mode === 'oud' ? `Kerkelijk ${formatDag(kerkDatum(civil, mode))} · ${formatLang(civil)}` : formatLang(civil);
}

/** De eerstvolgende burgerlijke dag (vanaf vandaag) van een vaste kerkelijke datum ("11-07"). */
export function volgendeKerkdatum(md: string, vandaag: Date, mode: Mode): Date {
  const j = vandaag.getUTCFullYear();
  const d = civilVanKerkdatum(md, j, mode);
  return d.getTime() >= vandaag.getTime() ? d : civilVanKerkdatum(md, j + 1, mode);
}

/** Het adres van een pagina; "geboortevasten" is de lopende of eerstvolgende Geboortevasten op Vasten. */
function adresVan(id: string, vandaag: Date, mode: Mode): string {
  if (id !== 'geboortevasten') return id;
  const j = vandaag.getUTCFullYear();
  const jaar = [j - 1, j, j + 1].find((y) => vastenPeriodes(y, mode).some((p) => p.id === GEBOORTEVASTEN && p.eind.getTime() >= vandaag.getTime())) ?? j;
  return `vasten/periode/${GEBOORTEVASTEN}/${jaar}`;
}

export function zoek(invoer: string, index: ZoekIndex, vandaag: Date, mode: Mode): ZoekGroep[] {
  if (invoer.trim().length < 2) return [];
  const gewoon = zoekRonde(invoer, index, vandaag, mode, false);
  // Niets gevonden: nog eens, met één typefout per woord
  return gewoon.length ? gewoon : zoekRonde(invoer, index, vandaag, mode, true);
}

function zoekRonde(invoer: string, index: ZoekIndex, vandaag: Date, mode: Mode, typefout: boolean): ZoekGroep[] {
  const vraag = maakVraag(invoer);
  // Volgorde van de groepen: eerst wie een exacte treffer heeft; daarbinnen gebeden en pagina's, feesten, psalmen, heiligen
  const groepen: (ZoekGroep & { top: number; soort: number })[] = [];

  const datum = leesDatum(invoer, vandaag);
  if (datum) groepen.push({ titel: 'Datum', top: 0, soort: 0, kort: 1, items: [{ soort: 'datum', titel: datum.label, onder: 'Open deze dag: vasten, feesten, heiligen en lezingen', ymd: ymd(datum.datum) }] });

  // Pagina's op naam, en via de gewone woorden (avondgebed → Vespers, Completen)
  const paginas = new Map<string, number>();
  for (const { doelen, velden } of GEWOON) {
    const s = Math.min(...vraag.map((q) => pas([q], velden, typefout) ?? 9));
    if (s <= 1 || (typefout && s === 6)) doelen.forEach((id) => paginas.set(id, s));
  }
  for (const { waarde, velden } of PAGINA_INGANGEN) {
    const s = pas(vraag, velden, typefout);
    if (s !== null) paginas.set(waarde.id, Math.min(s, paginas.get(waarde.id) ?? 9));
  }
  if (paginas.size) {
    const rij = [...paginas].sort((a, b) => a[1] - b[1]);
    groepen.push({
      titel: "Gebeden en pagina's",
      top: rij[0][1],
      soort: 1,
      kort: 4,
      items: rij.map(([id]) => {
        const p = PAGINAS.find((x) => x.id === id)!;
        return { soort: 'pagina', titel: p.titel, onder: p.onder, id: adresVan(id, vandaag, mode) };
      }),
    });
  }

  const gebeden = beste(vraag, index.gebeden, typefout, (g) => g.titel);
  if (gebeden.items.length) groepen.push({ titel: 'Gebeden', top: gebeden.top, soort: 1, kort: 6, items: gebeden.items.map((g) => ({ soort: 'gebed', titel: g.titel, onder: g.wanneer, gebed: g })) });

  const feesten = beste(vraag, index.feesten, typefout, (f) => f.naam);
  if (feesten.items.length)
    groepen.push({
      titel: 'Feesten',
      top: feesten.top,
      soort: 2,
      kort: 6,
      items: feesten.items.map((f) => {
        const d = volgendeFeestDatum(f, vandaag, mode);
        return { soort: 'feest', titel: f.naam, onder: `${f.offset !== undefined ? 'Beweeglijk' : 'Vast'} · ${datumRegel(d, mode)}`, feest: f, datum: d };
      }),
    });

  // Psalmen op nummer ("50", "Psalm 50") of op dienst en onderdeel in het etmaal ("vespers", "hexapsalm"); alleen "psalm" is te vaag.
  const q = normaliseer(invoer.trim()).replace(/\s+/g, ' ');
  if (q.replace(/^psalm\s*/, '')) {
    const psalmen = zoekPsalmen(PSALMEN, q, null);
    if (psalmen.length)
      groepen.push({
        titel: 'Psalmen',
        top: /\d/.test(q) ? 0 : 3,
        soort: 3,
        kort: 6,
        items: psalmen.map((p) => ({ soort: 'psalm', titel: p.title, onder: p.liturgicalUses.length ? `Etmaal · ${p.liturgicalUses.map((g) => g.dienst).join(', ')}` : 'Psalter', nr: p.septuagintNumber })),
      });
  }

  const heiligen = beste(vraag, index.heiligen, typefout, (h) => h.naam);
  if (heiligen.items.length)
    groepen.push({
      titel: 'Heiligen',
      top: heiligen.top,
      soort: 4,
      kort: 8,
      items: heiligen.items.map((h) => {
        const { titel, over } = heiligeRegel(h, vraag);
        return { soort: 'heilige', titel, over, onder: datumRegel(volgendeKerkdatum(h.md, vandaag, mode), mode), heilige: h };
      }),
    });

  return groepen.sort((a, b) => Number(a.top > 0) - Number(b.top > 0) || a.soort - b.soort).map(({ titel, items, kort }) => ({ titel, items, kort }));
}
