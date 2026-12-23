// Echte adressen (23-12-2026): /psalmen/50 in plaats van /#psalmen/50, zodat zoekmachines elke pagina apart kennen.
// Binnen de app blijft een adres de vorm "#psalmen/50" houden (links, vergelijkingen, het hashchange-bericht); alleen dit
// bestand vertaalt van en naar de adresbalk. Oude links met een # blijven werken: ze worden meteen omgezet.
// Importeer dit als eerste (main.tsx), zodat het adres al klopt voor de rest van de app.
// ponytail: de links in de pagina houden href="#…"; zoekmachines vinden de pagina's via sitemap.xml en de eigen HTML per
// pagina (scripts/paginas.ts).

/** Het adres in de app: "#psalmen/50"; de startpagina is "#vandaag". */
export function hashNu(): string {
  if (location.hash.length > 1) return location.hash.replace(/^#ontdek(?=\/|$)/, '#cycli');
  const pad = location.pathname.replace(/^\/(index\.html)?|\/$/g, '');
  // #ontdek is de naam die mensen zien; de pagina heet intern cycli
  return `#${(pad || 'vandaag').replace(/^ontdek(?=\/|$)/, 'cycli')}${location.search.startsWith('?datum=') ? location.search : ''}`;
}

/** Van "#psalmen/50" (ook zonder #, of een volledige link met #) naar "/psalmen/50". */
export function padVan(adres: string): string {
  const h = adres.slice(adres.indexOf('#') + 1);
  return h === 'vandaag' || h === '' ? '/' : `/${h.replace(/^cycli(?=\/|$)/, 'ontdek')}`;
}

let laatste = '';
/** Het adres vervangen zonder stap in de geschiedenis en zonder bericht aan de app. */
export function zetStil(adres: string, state: unknown = history.state) {
  history.replaceState(state, '', padVan(adres));
  laatste = hashNu();
}

const meld = () => {
  laatste = hashNu();
  window.dispatchEvent(new HashChangeEvent('hashchange'));
};

/** Naar een adres, met meteen een hashchange (een tik op een link). */
export function duwAdres(adres: string) {
  history.pushState(null, '', padVan(adres));
  meld();
}

/** Zoals location.hash = … of location.replace(#…): eerst popstate, daarna hashchange; niets als het adres gelijk blijft. */
export function naarAdres(adres: string, vervang = false) {
  if (padVan(adres) === padVan(hashNu())) return;
  history[vervang ? 'replaceState' : 'pushState'](null, '', padVan(adres));
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
}

// Een oude link of een getypt adres met # (alleen dan staat er een # in de adresbalk). #inhoud is de overslaglink.
const zonderHash = () => {
  if (location.hash.length > 1 && location.hash !== '#inhoud') zetStil(hashNu());
  laatste = hashNu();
};
zonderHash();
window.addEventListener('hashchange', zonderHash);
// Terug en vooruit geven bij gewone adressen alleen popstate: de app krijgt daarna het hashchange-bericht dat ze verwacht
window.addEventListener('popstate', () => setTimeout(() => hashNu() !== laatste && meld()));
