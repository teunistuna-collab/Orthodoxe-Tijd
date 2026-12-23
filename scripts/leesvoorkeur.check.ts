// Controle van de kleurweergave (lib/leesvoorkeur.ts). Draaien: npm run check:leesvoorkeur
import assert from 'node:assert/strict';
import { isDonker, kleurUitOpslag, LEES_GROOTTES, naMaantje, stapUitOpslag } from '../src/lib/leesvoorkeur';

// Standaard: de telefoon volgen
assert.equal(kleurUitOpslag(null, null), 'systeem');
// Een opgeslagen keuze gaat voor (ook 'licht' van wie ooit de tekstgrootte wijzigde)
assert.equal(kleurUitOpslag('licht', null), 'licht');
assert.equal(kleurUitOpslag('donker', null), 'donker');
assert.equal(kleurUitOpslag('systeem', '1'), 'systeem');
// Oude sleutel lees-nacht zonder kleurweergave: donker
assert.equal(kleurUitOpslag(null, '1'), 'donker');
// Onzin valt terug op systeem
assert.equal(kleurUitOpslag('paars', null), 'systeem');
// Systeem volgt de telefoon
assert.equal(isDonker('systeem', true), true);
assert.equal(isDonker('systeem', false), false);
assert.equal(isDonker('licht', true), false);
assert.equal(isDonker('donker', false), true);
// Het maantje: van wat nu zichtbaar is naar het andere
assert.equal(naMaantje(true), 'licht');
assert.equal(naMaantje(false), 'donker');

// Tekstgrootte: standaard Normaal; de oude zes stappen (lees-stap) gaan naar de dichtstbijzijnde nieuwe; onzin valt terug
assert.equal(stapUitOpslag(null, null), 1);
assert.deepEqual(['0', '1', '2', '3', '4', '5'].map((oud) => stapUitOpslag(null, oud)), [0, 1, 2, 2, 3, 4]);
assert.equal(stapUitOpslag('2', '5'), 2, 'de nieuwe keuze gaat voor');
for (const onzin of ['9', '-1', 'x', '1.5']) assert.equal(stapUitOpslag(onzin, null), 1, onzin);
assert.equal(stapUitOpslag(null, 'x'), 1);
assert.ok(LEES_GROOTTES.length >= 4 && Math.round(18 * LEES_GROOTTES.at(-1)!.schaal) === 28, 'grootste gebedstekst 28 px');

console.log('leesvoorkeur: alle controles geslaagd');
