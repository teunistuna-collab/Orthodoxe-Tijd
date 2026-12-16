// Controle van de persoonlijke gebedsregel (lib/gebedsregel.ts; spec docs/superpowers/specs/2026-12-15-gebedsregel-design.md):
// opschonen van de opslag, ochtend of avond en de onderregel op Vandaag. Draaien: npm run check:gebedsregel
import assert from 'node:assert/strict';
import { LEEG, MAX_ONDERDELEN, momentVan, regelOnder, schoonRegel } from '../src/lib/gebedsregel';

// Opschonen
assert.deepEqual(schoonRegel(null), LEEG);
assert.deepEqual(schoonRegel('rommel'), LEEG);
assert.deepEqual(schoonRegel({ ochtend: 'x', avond: 5 }), LEEG);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'bestaat-niet' }, { gebed: 'onze-vader' }] }).ochtend, [{ gebed: 'onze-vader' }]);
assert.deepEqual(schoonRegel({ avond: [{ gebed: 'onze-vader' }, { gebed: 'onze-vader' }] }).avond, [{ gebed: 'onze-vader' }]); // dubbel weg
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'jezusgebed', aantal: 50 }] }).ochtend, [{ gebed: 'jezusgebed', aantal: 50 }]);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'jezusgebed', aantal: 70 }] }).ochtend, [{ gebed: 'jezusgebed', aantal: 33 }]);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'jezusgebed' }] }).ochtend, [{ gebed: 'jezusgebed', aantal: 33 }]);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'onze-vader', aantal: 50 }] }).ochtend, [{ gebed: 'onze-vader' }]); // aantal alleen bij Jezusgebed
// Zelfde gebed mag in ochtend én avond
assert.equal(schoonRegel({ ochtend: [{ gebed: 'onze-vader' }], avond: [{ gebed: 'onze-vader' }] }).avond.length, 1);
// Hoogstens MAX_ONDERDELEN per moment, alleen bestaande gebeden
const ids = ['onze-vader', 'moeder-gods-en-maagd', 'geloofsbelijdenis-pdf', 'jezusgebed', 'bestaat-niet'];
assert.equal(schoonRegel({ ochtend: ids.map((gebed) => ({ gebed })) }).ochtend.length, Math.min(MAX_ONDERDELEN, 4));

// Ochtend 4:00 t/m 11:59, anders avond
assert.equal(momentVan(3), 'avond');
assert.equal(momentVan(4), 'ochtend');
assert.equal(momentVan(11), 'ochtend');
assert.equal(momentVan(12), 'avond');
assert.equal(momentVan(23), 'avond');
assert.equal(momentVan(0), 'avond');

// Onderregel
assert.equal(regelOnder([]), '');
assert.equal(regelOnder([{ gebed: 'geloofsbelijdenis-pdf' }, { gebed: 'onze-vader' }, { gebed: 'jezusgebed', aantal: 50 }]), 'Geloofsbelijdenis · Onze Vader · Jezusgebed (50)');

console.log('check:gebedsregel in orde');
