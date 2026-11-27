// Controle van de gebedstijden (lib/gebedstijden.ts). Draaien: npm run check:gebedstijden
import assert from 'node:assert/strict';
import { STANDAARD_GEBEDSTIJDEN as S, dienstOp, liturgischeDatum, schoonGebedstijden, tijdVan } from '../src/lib/gebedstijden';
import { ymd } from '../src/lib/kalender';

const op = (u: number, m: number) => new Date(2026, 10, 28, u, m); // zaterdag 28 november 2026, lokale tijd
const titel = (d: { title: string }) => d.title;

// Standaardtijden
assert.equal(titel(dienstOp(op(17, 59), S)), 'Negende Uur');
assert.equal(titel(dienstOp(op(18, 0), S)), 'Vespers');
assert.equal(titel(dienstOp(op(2, 30), S)), 'Middernachtdienst');
// Eigen tijden: vespers om 20.00, om 19.00 nog het Negende uur
const laat = schoonGebedstijden({ tijden: { Vespers: '20:00' } });
assert.equal(tijdVan('Vespers', laat), '20:00');
assert.equal(titel(dienstOp(op(19, 0), laat)), 'Negende Uur');
// dienstOp 00.30: Middernacht op 01.00, dan nog de Completen van de avond ervoor
assert.equal(titel(dienstOp(op(0, 30), schoonGebedstijden({ tijden: { Middernachtdienst: '01:00' } }))), 'Completen');
// Samennemen: om 12.30 het Derde uur
assert.equal(titel(dienstOp(op(12, 30), schoonGebedstijden({ derdeZesdeSamen: true }))), 'Derde Uur');
// Ongeldige invoer valt terug op de standaard; vespers te vroeg: standaard
const raar = schoonGebedstijden({ tijden: { Vespers: '9:00', Metten: '25:00', Onbekend: '10:00' }, derdeZesdeSamen: 'ja' });
assert.deepEqual(raar, S);
assert.equal(tijdVan('Vespers', schoonGebedstijden({ tijden: { Vespers: '09:00' } })), '18:00');
// Liturgische datum
assert.equal(ymd(liturgischeDatum(op(17, 59), S)), '2026-11-28');
assert.equal(ymd(liturgischeDatum(op(18, 0), S)), '2026-11-29');
assert.equal(ymd(liturgischeDatum(op(19, 30), laat)), '2026-11-28');
assert.equal(ymd(liturgischeDatum(new Date(2026, 11, 31, 18, 0), S)), '2027-01-01');

console.log('gebedstijden: alle controles geslaagd');
