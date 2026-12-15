// Naar een andere pagina (#vasten, #psalmen, …) zonder dat de browser eerst naar het element met die id springt;
// App.tsx wisselt dan de pagina en zet de onthouden scrollpositie terug.
export function gaNaar(pagina: string) {
  history.pushState(null, '', `#${pagina}`);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

// Richting van een paginawissel (App.tsx speelt hem als overgang, 11-12-2026): Terug op een pagina en de terugknop van de
// telefoon gaan "terug" (de pagina schuift naar rechts weg), een link naar een pagina met Terug gaat "heen".
let terugOp = -1e9;
export const markeerTerug = () => {
  terugOp = performance.now();
};
window.addEventListener('popstate', markeerTerug);
export const netTerug = () => performance.now() - terugOp < 600;
/** De tabs in de onderbalk: daartussen wisselen gaat meteen, zonder overgang (zoals in iOS). */
export const TAB_PAGINAS = ['vandaag', 'kalender', 'bidden', 'cycli', 'meer'];

// De vijf tabs van de app-mapping (mobile/docs/APP-MAPPING.md): Vandaag · Kalender · Bidden · Ontdek · Meer.
// Adem en Etmaal horen bij Bidden én Ontdek; ze blijven bij de groep waarvandaan je kwam (standaard Ontdek).
export type Groep = 'bidden' | 'ontdek';
export const BIDDEN_PAGINAS = ['bidden', 'gebeden', 'psalmen', 'gedachtenis', 'gebedsregel', 'communie'];
export const ONTDEK_PAGINAS = ['cycli', 'week', 'jaar', 'pascha', 'geboorte', 'feesten', 'heiligen', 'vasten', 'liturgie'];
export const GEDEELD = ['adem', 'etmaal'];
let laatste: Groep = 'ontdek';
/** Door App.tsx aangeroepen bij elke paginawissel. Alleen de overzichten waarvandaan je Adem of Etmaal opent (Bidden,
 *  Ontdek en zijn cycli) bepalen de groep; Psalter en Gebeden niet, anders verspringt de groep als je vanuit Etmaal een
 *  psalm opent en terugkomt. */
export function onthoudGroep(pagina: string) {
  if (pagina === 'bidden') laatste = 'bidden';
  else if (ONTDEK_PAGINAS.includes(pagina)) laatste = 'ontdek';
}
/** De groep van een pagina; Adem en Etmaal volgen de laatst bezochte groep. */
export function groepVan(pagina: string): Groep | null {
  if (BIDDEN_PAGINAS.includes(pagina)) return 'bidden';
  if (ONTDEK_PAGINAS.includes(pagina)) return 'ontdek';
  return GEDEELD.includes(pagina) ? laatste : null;
}
/** Terugpijl van Adem en Etmaal: naar het overzicht waarvandaan je kwam. */
export const terugNaarGroep = () => (laatste === 'bidden' ? '#bidden' : '#cycli');

/** Het hoofdstuk na (stap 1) of voor (stap -1) `key` in een verdieping, voor LeesWeergave `volgende` en `vorige`. */
function buurVan(items: { key: string; titel: string }[], key: string, pad: string, stap: 1 | -1) {
  const i = items.findIndex((x) => x.key === key);
  const v = i < 0 ? undefined : items[i + stap];
  return v && { href: `#${pad}/lees/${v.key}`, titel: v.titel };
}
export const volgendeVan = (items: { key: string; titel: string }[], key: string, pad: string) => buurVan(items, key, pad, 1);
export const vorigeVan = (items: { key: string; titel: string }[], key: string, pad: string) => buurVan(items, key, pad, -1);
