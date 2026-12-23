// Gedachtenislijst (spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md): de namen van levenden en
// ontslapenen voor het gebed thuis, en het aangeleverde gebed met die namen op de puntjes. Zonder React of browser, zodat
// scripts/gedachtenis.check.ts het los kan controleren.

import { BEWEEGLIJKE_FEESTEN } from './feesten';
import { addDays, orthodoxPascha, parseYmd, utc, ymd } from './kalender';

export type Lijst = 'levenden' | 'ontslapenen';
export type Groep = 'geestelijk-vader' | 'ouders' | 'familie' | 'vrienden' | 'meerderen' | 'leraren' | 'weldoeners';
export interface Naam {
  /** Eigen id, uniek in de lijst */
  id: string;
  lijst: Lijst;
  /** Hoort bij de lijst (ontslapenen: ouders, familie, vrienden, weldoeners) */
  groep: Groep;
  /** Doopnaam, 1-80 tekens */
  naam: string;
  /** Vrije notitie ("ziek", "reiziger"), 0-80 tekens; staat niet in het gebed */
  notitie: string;
  /** Sterfdag als 'JJJJ-MM-DD' (burgerlijke datum); alleen bij lijst 'ontslapenen' (spec 2026-12-15-gedenkdagen) */
  sterfdag?: string;
}

export const MAX_NAMEN = 100;
export const MAX_TEKST = 80;
export const LIJSTEN: Lijst[] = ['levenden', 'ontslapenen'];

type GroepInGebed = { groep: Groep; label: string; tekst: string };
const G = (groep: Groep, label: string, tekst = label.toLowerCase()): GroepInGebed => ({ groep, label, tekst });

// Aangeleverd door de gebruiker (Gebed-voor-de-levenden-en-ontslapenen.txt, 7-12-2026). begin + de groepen met " ..."
// (gescheiden door ", ") + slot geeft letterlijk de brontekst; de controle bewaakt dat.
export const GEBEDEN: Record<Lijst, { titel: string; begin: string; groepen: GroepInGebed[]; slot: string }> = {
  levenden: {
    titel: 'Voor de levenden',
    begin: 'Red, Heer, en ontferm U over ',
    groepen: [
      G('geestelijk-vader', 'Geestelijk vader', 'mijn geestelijk vader'),
      G('ouders', 'Ouders', 'mijn ouders'),
      G('familie', 'Familieleden'),
      G('vrienden', 'Vrienden'),
      G('meerderen', 'Meerderen'),
      G('leraren', 'Leraren'),
      G('weldoeners', 'Weldoeners'),
    ],
    slot: ' en alle rechtgelovige christenen.',
  },
  ontslapenen: {
    titel: 'Voor de ontslapenen',
    begin: 'Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: ',
    groepen: [G('ouders', 'Ouders', 'mijn ouders'), G('familie', 'Familieleden'), G('vrienden', 'Vrienden'), G('weldoeners', 'Weldoeners')],
    slot: ' en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw hemels Koninkrijk.',
  },
};

/** "A", "A en B", "A, B en C" */
export const samenvoegen = (namen: string[]) => (namen.length < 2 ? (namen[0] ?? '') : `${namen.slice(0, -1).join(', ')} en ${namen[namen.length - 1]}`);

/** Het gebed zoals in de bron, met de puntjes */
export function brontekst(lijst: Lijst): string {
  const g = GEBEDEN[lijst];
  return g.begin + g.groepen.map((x) => `${x.tekst} ...`).join(', ') + g.slot;
}

/** Het gebed met de namen op de puntjes. Lege groepen vallen weg; de eerste groep krijgt "mijn"; zonder namen de brontekst. */
export function vulGebed(lijst: Lijst, namen: Naam[]): string {
  const g = GEBEDEN[lijst];
  const delen = g.groepen.flatMap((x) => {
    const n = namen.filter((m) => m.lijst === lijst && m.groep === x.groep).map((m) => m.naam);
    return n.length ? [`${x.tekst} ${samenvoegen(n)}`] : [];
  });
  if (!delen.length) return brontekst(lijst);
  if (!delen[0].startsWith('mijn ')) delen[0] = `mijn ${delen[0]}`;
  return g.begin + delen.join(', ') + g.slot;
}

export const hoortBij = (lijst: Lijst, groep: unknown): groep is Groep => GEBEDEN[lijst].groepen.some((x) => x.groep === groep);

const tekst = (x: unknown) => (typeof x === 'string' ? x.trim().slice(0, MAX_TEKST) : '');

/** De lijst uit een onbetrouwbare bron (opslag): alleen geldige namen, unieke id's, hoogstens MAX_NAMEN. */
export function schoonNamen(v: unknown): Naam[] {
  if (!Array.isArray(v)) return [];
  const uit: Naam[] = [];
  const ids = new Set<string>();
  for (const x of v) {
    if (uit.length >= MAX_NAMEN) break;
    const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : {};
    const lijst = LIJSTEN.find((l) => l === o.lijst);
    const groep = o.groep;
    const id = tekst(o.id);
    const naam = tekst(o.naam);
    if (!lijst || !hoortBij(lijst, groep) || !id || !naam || ids.has(id)) continue;
    ids.add(id);
    const sterfdag = lijst === 'ontslapenen' ? geldigeSterfdag(o.sterfdag) : undefined;
    uit.push({ id, lijst, groep, naam, notitie: tekst(o.notitie), ...(sterfdag ? { sterfdag } : {}) });
  }
  return uit;
}

/** Een echte, niet-toekomstige datum 'JJJJ-MM-DD'; anders valt de sterfdag weg (de naam blijft) */
function geldigeSterfdag(x: unknown): string | undefined {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return;
  const d = parseYmd(x);
  if (ymd(d) !== x || d.getTime() > Date.now()) return;
  return x;
}

// Gedenkdagen (spec docs/superpowers/specs/2026-12-15-gedenkdagen-design.md): de sterfdag telt als dag 1, dus de 3e dag is
// twee dagen later; elke jaardag na het sterfjaar; de zielenzaterdagen (vanaf het Orthodoxe Pascha, in beide kalenders gelijk)
// voor alle ontslapenen samen. Alleen namen van de lijst ontslapenen tellen mee.
export type Gedenkdag = { soort: '3e' | '9e' | '40e' | 'jaardag'; naam: string } | { soort: 'zielenzaterdag' };
const DAGEN = [['3e', 2], ['9e', 8], ['40e', 39]] as const;

export function gedenkdagenOp(datum: Date, namen: Naam[]): Gedenkdag[] {
  const ontslapenen = namen.filter((n) => n.lijst === 'ontslapenen');
  const uit: Gedenkdag[] = [];
  const pascha = orthodoxPascha(datum.getUTCFullYear());
  const t = datum.getTime();
  if (ontslapenen.length && BEWEEGLIJKE_FEESTEN.some((f) => f.kort === 'Zielenzaterdag' && f.offset !== undefined && addDays(pascha, f.offset).getTime() === t))
    uit.push({ soort: 'zielenzaterdag' });
  for (const n of ontslapenen) {
    if (!n.sterfdag) continue;
    const s = parseYmd(n.sterfdag);
    const dag = DAGEN.find(([, d]) => addDays(s, d).getTime() === t);
    if (dag) uit.push({ soort: dag[0], naam: n.naam });
    else if (datum.getUTCFullYear() > s.getUTCFullYear() && jaardag(s, datum.getUTCFullYear()).getTime() === t) uit.push({ soort: 'jaardag', naam: n.naam });
  }
  return uit;
}

/** De sterfdag in een ander jaar; 29 februari valt in een gewoon jaar op 28 februari */
function jaardag(s: Date, jaar: number): Date {
  const m = s.getUTCMonth() + 1;
  const d = s.getUTCDate();
  const r = utc(jaar, m, d);
  return r.getUTCMonth() + 1 === m ? r : utc(jaar, m, d - 1);
}

const SOORT = { '3e': '3e dag', '9e': '9e dag', '40e': '40e dag', jaardag: 'Jaardag' } as const;
/** Titel en onderregel voor de Gedachtenis-rij op Vandaag; null als het geen gedenkdag is */
export function gedenkTitel(g: Gedenkdag[]): { titel: string; onder: string } | null {
  const eigen = g.filter((x): x is Extract<Gedenkdag, { naam: string }> => 'naam' in x);
  const zielen = g.some((x) => x.soort === 'zielenzaterdag');
  if (!eigen.length) return zielen ? { titel: 'Zielenzaterdag', onder: 'Gedenk al je ontslapenen' } : null;
  const titel = eigen.length === 1 ? `${SOORT[eigen[0].soort]} van ${eigen[0].naam}` : `Gedenkdag van ${samenvoegen(eigen.map((x) => x.naam))}`;
  return { titel, onder: zielen ? 'Zielenzaterdag · bid voor de zielenrust' : 'Bid voor de zielenrust' };
}

// Lofzang tot de Moeder Gods vóór het slotgebed, aangeleverd door de gebruiker (8-12-2026), letterlijk: hier zonder de
// komma na "waardig" die in de Slotgebeden (lib/gebeden.ts) wel staat. De regels lopen gelijk met de Slotgebeden.
export const WAARLIJK = `Waarlijk, het is waardig u zalig te prijzen, Moeder Gods,
  u de altijd zaliggeprezen, alreine Moeder van onze God:
U, eerbiedwaardiger dan de cherubijnen,
  en onvergelijkelijk glorierijker dan de serafijnen,
die als maagd God, het Woord, hebt gebaard,
  in waarheid Gods Moeder: u verheffen wij.`;
