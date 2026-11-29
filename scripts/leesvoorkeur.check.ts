// Controle van de kleurweergave (lib/leesvoorkeur.ts). Draaien: npm run check:leesvoorkeur
import assert from 'node:assert/strict';
import { isDonker, kleurUitOpslag, naMaantje } from '../src/lib/leesvoorkeur';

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

console.log('leesvoorkeur: alle controles geslaagd');
