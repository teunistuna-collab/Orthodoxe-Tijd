// Spelling, naamvarianten en gewone woorden voor het zoeken (Zoeken, Heiligen, Onze heiligen). React-vrij.
// Aanvullen: alleen de twee lijsten NAAMVARIANTEN en GEWONE_WOORDEN hieronder. Hoofdletters, accenten, c/k, f/ph, i/y en
// de uitgangen -os/-us/-as hoeven er niet in: die zijn al gelijk (vorm en kern).

/** Per regel namen die elkaar vinden. */
export const NAAMVARIANTEN: string[] = [
  'Nicolaas Nikolaas Nikolaos Nicolas Nicholas Nikolai Niklaas Klaas Sinterklaas',
  'Johannes Ioannis Ioannes Joannes Johan Jan Ivan Iwan',
  'Catharina Katharina Katarina Catarina Aikaterini Ekaterina Katrijn',
  'Joris Georgios Georgius George',
  'Servaas Servatius',
  'Maarten Martinus Martinos',
  'Basilius Basilios Vasilios Basiel',
  'Demetrius Demetrios Dimitrios Dimitri',
  'Michaël Michiel Michail',
  'Stefanus Stephanos Stefan Steven',
  'Gregorius Gregorios Grigorios Gregoor',
  'Andreas Andries',
  'Petrus Petros Pieter Piet Peter',
  'Paulus Pavlos Paul',
  'Jakobus Jacobus Iakovos Jaap',
  'Antonius Antonios Anton Antoon',
  'Constantijn Constantinus Konstantinos',
  'Helena Eleni',
  'Theodorus Theodoros Theodoor Fjodor',
  'Xenia Ksenia',
  'Sergius Sergios Sergej Sergei',
  'Cyrillus Kyrillos Cyril Kirill',
  'Elia Elias Ilias',
  'Marcus Markos Mark',
  'Mattheüs Matteüs Matthaios',
  'Filippus Philippos Filips Filip',
  'Christoforus Christophoros Christoffel',
  'Barbara Varvara',
  'Irene Eirini',
  'Simeon Symeon Simon',
  'Jozef Joseph Iosif',
  'Pantelejmon Panteleimon',
  'Joasaf Ioasaf',
  'Pascha Pasen',
];

/** Gewone woorden en het onderdeel dat erbij hoort. De doelen zijn adressen uit PAGINAS (lib/zoeken.ts); staat een adres
 *  daar niet, dan faalt npm run check:zoeken. */
export const GEWONE_WOORDEN: [woorden: string, doelen: string[]][] = [
  ['avondgebed avondgebeden', ['etmaal/vespers', 'etmaal/completen']],
  ['ochtendgebed ochtendgebeden morgengebed morgengebeden', ['etmaal/metten', 'etmaal/eerste-uur']],
  ['slapen nacht nachtgebed', ['etmaal/completen', 'etmaal/middernacht']],
  ['pasen', ['pascha']],
  ['kerst kerstmis kerstfeest', ['geboorte', 'geboortevasten']],
  ['overleden overledene overledenen', ['gedachtenis/ontslapenen']],
  ['rozenkrans gebedskoord gebedssnoer', ['adem']],
  ['eten dieet', ['vasten']],
];

export function normaliseer(tekst: string) {
  return tekst.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** De woorden van een tekst in zoekvorm: zonder accenten en leestekens, c = k, ph = f, y = i. */
export const woordenVan = (tekst: string): string[] =>
  (normaliseer(tekst).match(/[a-z0-9]+/g) ?? []).map((w) => w.replace(/c/g, 'k').replace(/ph/g, 'f').replace(/y/g, 'i'));

const zonderUitgang = (w: string) => (w.length >= 5 ? w.replace(/(os|us|as)$/, '~') : w);
const VARIANT = new Map<string, string>();
for (const regel of NAAMVARIANTEN) {
  const [eerste, ...rest] = woordenVan(regel).map(zonderUitgang);
  for (const w of [eerste, ...rest]) VARIANT.set(w, eerste);
}
/** De kern van een woord in zoekvorm: varianten van dezelfde naam hebben dezelfde kern. */
export const kern = (w: string) => VARIANT.get(zonderUitgang(w)) ?? zonderUitgang(w);

/** Hooguit één typefout: een letter te veel, te weinig, anders, of twee buurletters verwisseld. */
export function eenTypefout(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

// Woorden die niet meetellen ("Sint-Nicolaas", "H. Nikolaas van Myra"); bestaat alles eruit, dan tellen ze wel
const VULWOORD = new Set(['sint', 'st', 'h', 'hh', 'heilige', 'de', 'het', 'van', 'der', 'den', 'en']);
const zonderVulling = (w: string[]) => {
  const rest = w.filter((x) => !VULWOORD.has(x));
  return rest.length ? rest : w;
};

/** Een doorzoekbaar ding: de namen als losse velden, en eventueel tekst die alleen meetelt als aanvulling. */
export type Velden = { velden: { w: string; k: string }[][]; tekst: string[] };
export const maakVelden = (velden: string[], tekst = ''): Velden => ({
  velden: velden.map((v) => zonderVulling(woordenVan(v)).map((w) => ({ w, k: kern(w) }))).filter((v) => v.length),
  tekst: woordenVan(tekst),
});

export type Vraag = { w: string; k: string }[];
export const maakVraag = (invoer: string): Vraag => zonderVulling(woordenVan(invoer)).map((w) => ({ w, k: kern(w) }));

/** Hoe goed iets past: 0 = heet precies zo of begint met die naam, 1 = begint ermee, 2 = een heel woord erin, 3 = begin van
 *  een woord, 4 = komt erin voor, 5 = deels in de naam en deels in de tekst, 6 = met één typefout (alleen als `typefout`);
 *  null = past niet. */
export function pas(vraag: Vraag, { velden, tekst }: Velden, typefout = false): number | null {
  if (!vraag.length) return null;
  const n = vraag.length;
  if (velden.some((v) => v.length >= n && vraag.every((q, i) => q.k === v[i].k))) return 0;
  if (velden.some((v) => v.length >= n && vraag.every((q, i) => (i < n - 1 ? q.k === v[i].k : v[i].w.startsWith(q.w))))) return 1;
  const alle = velden.flat();
  let slechtst = 0;
  let inNaam = false;
  for (const q of vraag) {
    const s = alle.some((x) => x.k === q.k) ? 2
      : alle.some((x) => x.w.startsWith(q.w)) ? 3
      : q.w.length >= 3 && alle.some((x) => x.w.includes(q.w)) ? 4
      : n > 1 && tekst.some((t) => t === q.w || (q.w.length >= 3 && t.startsWith(q.w)) || kern(t) === q.k) ? 5
      : typefout && q.w.length >= 5 && alle.some((x) => x.w.length >= 5 && eenTypefout(q.w, x.w)) ? 6
      : null;
    if (s === null) return null;
    if (s !== 5) inNaam = true;
    slechtst = Math.max(slechtst, s);
  }
  return inNaam ? slechtst : null;
}
