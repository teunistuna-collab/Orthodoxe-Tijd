// Gedachtenislijst (spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md): de namen van levenden en
// ontslapenen voor het gebed thuis, en het aangeleverde gebed met die namen op de puntjes. Zonder React of browser, zodat
// scripts/gedachtenis.check.ts het los kan controleren.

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
    uit.push({ id, lijst, groep, naam, notitie: tekst(o.notitie) });
  }
  return uit;
}

// Lofzang tot de Moeder Gods vóór het slotgebed, aangeleverd door de gebruiker (8-12-2026); regel voor regel
export const WAARLIJK = [
  'Waarlijk, het is waardig',
  'u zalig te prijzen, Moeder Gods,',
  'u, de altijd zaliggeprezen, alreine Moeder van onze God.',
  'U, eerbiedwaardiger dan de cherubijnen,',
  'en onvergelijkelijk glorierijker dan de serafijnen,',
  'die ongerept God het Woord hebt gebaard,',
  'in waarheid Gods Moeder: u verheffen wij.',
];
