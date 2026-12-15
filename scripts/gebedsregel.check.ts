// Controle van de persoonlijke gebedsregel (lib/gebedsregel.ts; spec docs/superpowers/specs/2026-12-15-gebedsregel-design.md):
// opschonen van de opslag, ochtend of avond en de onderregel op Vandaag. Draaien: npm run check:gebedsregel
import assert from 'node:assert/strict';
import { LEEG, MAX_ONDERDELEN, momentVan, regelOnder, schoonRegel } from '../src/lib/gebedsregel';

// Opschonen
assert.deepEqual(schoonRegel(null), LEEG);
assert.deepEqual(schoonRegel('rommel'), LEEG);
assert.deepEqual(schoonRegel({ ochtend: 'x', avond: 5 }), LEEG);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'bestaat-niet' }, { gebed: 'psalm-50-pdf' }] }).ochtend, [{ gebed: 'psalm-50-pdf' }]);
assert.deepEqual(schoonRegel({ avond: [{ gebed: 'psalm-50-pdf' }, { gebed: 'psalm-50-pdf' }] }).avond, [{ gebed: 'psalm-50-pdf' }]); // dubbel weg
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'jezusgebed', aantal: 50 }] }).ochtend, [{ gebed: 'jezusgebed', aantal: 50 }]);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'jezusgebed', aantal: 70 }] }).ochtend, [{ gebed: 'jezusgebed', aantal: 33 }]);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'jezusgebed' }] }).ochtend, [{ gebed: 'jezusgebed', aantal: 33 }]);
assert.deepEqual(schoonRegel({ ochtend: [{ gebed: 'psalm-50-pdf', aantal: 50 }] }).ochtend, [{ gebed: 'psalm-50-pdf' }]); // aantal alleen bij Jezusgebed
// Zelfde gebed mag in ochtend én avond
assert.equal(schoonRegel({ ochtend: [{ gebed: 'psalm-50-pdf' }], avond: [{ gebed: 'psalm-50-pdf' }] }).avond.length, 1);
// Hoogstens MAX_ONDERDELEN per moment (18 verschillende gebeden aangeboden)
const ids = ['inleidende-gebeden-pdf', 'morgengebeden-pdf', 'psalm-50-pdf', 'geloofsbelijdenis-pdf', 'avondgebeden-pdf', 'gebeden-voor-het-slapengaan-pdf', 'gebed-voor-het-gezin', 'gebed-in-nood', 'kanon-beschermengel', 'jezusgebed', 'akathist-moeder-gods', 'akathist-ontslapenen', 'gebed-voor-het-werk', 'gebed-voor-het-eten'];
assert.equal(schoonRegel({ ochtend: ids.map((gebed) => ({ gebed })) }).ochtend.length, MAX_ONDERDELEN);

// Ochtend 4:00 t/m 11:59, anders avond
assert.equal(momentVan(3), 'avond');
assert.equal(momentVan(4), 'ochtend');
assert.equal(momentVan(11), 'ochtend');
assert.equal(momentVan(12), 'avond');
assert.equal(momentVan(23), 'avond');
assert.equal(momentVan(0), 'avond');

// Onderregel
assert.equal(regelOnder([]), '');
assert.equal(regelOnder([{ gebed: 'morgengebeden-pdf' }, { gebed: 'psalm-50-pdf' }, { gebed: 'jezusgebed', aantal: 50 }]), 'Morgengebeden · Psalm 50 · Jezusgebed (50)');

console.log('check:gebedsregel in orde');
