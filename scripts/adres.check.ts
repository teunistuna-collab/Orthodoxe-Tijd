// Controle van src/lib/adres.ts: oude #-adressen, echte adressen en terug. Draaien: npm run check:adres
import assert from 'node:assert/strict';

const zet = (url: string) => {
  const u = new URL(url, 'https://x.nl');
  Object.assign(plek, { pathname: u.pathname, search: u.search, hash: u.hash });
};
const plek = { pathname: '/', search: '', hash: '' };
const luisteraars: Record<string, Array<() => void>> = {};
let gemeld = 0;
Object.assign(globalThis, {
  location: plek,
  history: { state: null, pushState: (_s: unknown, _t: string, u: string) => zet(u), replaceState: (_s: unknown, _t: string, u: string) => zet(u) },
  window: {
    addEventListener: (n: string, f: () => void) => void (luisteraars[n] ??= []).push(f),
    dispatchEvent: (e: { type: string }) => luisteraars[e.type]?.forEach((f) => f()),
  },
  HashChangeEvent: class { type = 'hashchange'; },
  PopStateEvent: class { type = 'popstate'; },
});

// Een oude link wordt bij het laden omgezet
zet('/#psalmen/50');
const { duwAdres, hashNu, naarAdres, padVan } = await import('../src/lib/adres');
window.addEventListener('hashchange', () => gemeld++);
assert.equal(plek.pathname + plek.hash, '/psalmen/50');
assert.equal(hashNu(), '#psalmen/50');

for (const [adres, pad] of [['#vandaag', '/'], ['vandaag/pijlgebed', '/vandaag/pijlgebed'], ['#cycli', '/ontdek'], ['#week/lees/wat', '/week/lees/wat'], ['https://x.nl/week#week/zondag', '/week/zondag'], ['#psalmen/kathisma?datum=2026-12-23', '/psalmen/kathisma?datum=2026-12-23']]) {
  assert.equal(padVan(adres), pad);
  zet(pad);
  assert.equal(hashNu(), `#${adres.slice(adres.indexOf('#') + 1)}`);
}
for (const u of ['/', '/index.html', '/?utm_source=x', '/#ontdek', '/ontdek/']) {
  zet(u);
  assert.equal(hashNu(), u.includes('ontdek') ? '#cycli' : '#vandaag', u);
}

// Precies één hashchange per stap, ook met de terugknop; geen bij hetzelfde adres
const even = () => new Promise((r) => setTimeout(r, 5));
zet('/');
duwAdres('bidden');
assert.equal(gemeld, 1);
naarAdres('#week', true);
await even();
assert.equal(gemeld, 2);
naarAdres('#week');
await even();
assert.equal(gemeld, 2);
zet('/bidden');
window.dispatchEvent(new PopStateEvent('popstate'));
await even();
assert.equal(gemeld, 3);
// Getypt adres met #: de browser stuurt zelf hashchange
zet('/bidden#feesten/pinksteren');
window.dispatchEvent(new PopStateEvent('popstate'));
window.dispatchEvent(new HashChangeEvent('hashchange'));
await even();
assert.equal(gemeld, 4);
assert.equal(plek.pathname + plek.hash, '/feesten/pinksteren');
console.log('adres: oude en echte adressen kloppen');
