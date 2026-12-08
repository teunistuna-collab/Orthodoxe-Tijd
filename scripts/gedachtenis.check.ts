// Controle van de gedachtenislijst (lib/gedachtenis.ts; spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md):
// de brontekst, het invullen van de namen en het opschonen van de opslag. Draaien: npm run check:gedachtenis
import assert from 'node:assert/strict';
import { MAX_NAMEN, brontekst, samenvoegen, schoonNamen, vulGebed, type Groep, type Lijst, type Naam } from '../src/lib/gedachtenis';

const N = (id: string, lijst: Lijst, groep: Groep, naam: string, notitie = ''): Naam => ({ id, lijst, groep, naam, notitie });

// De brontekst letterlijk (aangeleverd 7-12-2026)
const LEVENDEN =
  'Red, Heer, en ontferm U over mijn geestelijk vader ..., mijn ouders ..., familieleden ..., vrienden ..., meerderen ..., leraren ..., weldoeners ... en alle rechtgelovige christenen.';
const ONTSLAPENEN =
  'Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: mijn ouders ..., familieleden ..., vrienden ..., weldoeners ... en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw hemels Koninkrijk.';
assert.equal(brontekst('levenden'), LEVENDEN);
assert.equal(brontekst('ontslapenen'), ONTSLAPENEN);

// Namen samenvoegen
assert.equal(samenvoegen([]), '');
assert.equal(samenvoegen(['A']), 'A');
assert.equal(samenvoegen(['A', 'B']), 'A en B');
assert.equal(samenvoegen(['A', 'B', 'C']), 'A, B en C');

// Lege lijst: het gebed ongewijzigd met de puntjes; namen van de andere lijst tellen niet mee
assert.equal(vulGebed('levenden', []), LEVENDEN);
assert.equal(vulGebed('levenden', [N('1', 'ontslapenen', 'ouders', 'Nikolaas')]), LEVENDEN);

// Voorbeeld uit de spec; namen in volgorde van toevoegen, groepen in de volgorde van het gebed; notitie niet in het gebed
const namen = [N('1', 'levenden', 'ouders', 'Nikolaas'), N('2', 'levenden', 'vrienden', 'Petrus', 'reiziger'), N('3', 'levenden', 'ouders', 'Maria')];
assert.equal(vulGebed('levenden', namen), 'Red, Heer, en ontferm U over mijn ouders Nikolaas en Maria, vrienden Petrus en alle rechtgelovige christenen.');
assert.ok(!vulGebed('levenden', namen).includes('reiziger'));
assert.equal(
  vulGebed('levenden', [N('1', 'levenden', 'weldoeners', 'Jakob'), N('2', 'levenden', 'geestelijk-vader', 'Johannes')]),
  'Red, Heer, en ontferm U over mijn geestelijk vader Johannes, weldoeners Jakob en alle rechtgelovige christenen.',
);

// "mijn" vóór de eerste groep als die het zelf niet heeft
assert.equal(vulGebed('levenden', [N('1', 'levenden', 'familie', 'Anna')]), 'Red, Heer, en ontferm U over mijn familieleden Anna en alle rechtgelovige christenen.');

// Ontslapenen: drie namen, het slot blijft compleet
assert.equal(
  vulGebed('ontslapenen', [N('1', 'ontslapenen', 'vrienden', 'Sergej'), N('2', 'ontslapenen', 'vrienden', 'Olga'), N('3', 'ontslapenen', 'vrienden', 'Irina')]),
  'Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: mijn vrienden Sergej, Olga en Irina en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw hemels Koninkrijk.',
);

// Opschonen van de opslag: rommel
assert.deepEqual(schoonNamen(null), []);
assert.deepEqual(schoonNamen('x'), []);
assert.deepEqual(schoonNamen({}), []);
// Spaties weg, notitie mag ontbreken
assert.deepEqual(schoonNamen([N('1', 'levenden', 'ouders', '  Maria  ', ' ziek ')]), [N('1', 'levenden', 'ouders', 'Maria', 'ziek')]);
assert.deepEqual(schoonNamen([{ id: '1', lijst: 'levenden', groep: 'ouders', naam: 'A' }]), [N('1', 'levenden', 'ouders', 'A')]);
// Onbekende lijst of groep, groep die niet bij de lijst hoort, naam van alleen spaties, geen id, geen object
assert.deepEqual(
  schoonNamen([
    { id: '1', lijst: 'x', groep: 'ouders', naam: 'A', notitie: '' },
    { id: '2', lijst: 'levenden', groep: 'buren', naam: 'A', notitie: '' },
    { id: '3', lijst: 'ontslapenen', groep: 'meerderen', naam: 'A', notitie: '' },
    { id: '4', lijst: 'levenden', groep: 'ouders', naam: '   ', notitie: '' },
    { lijst: 'levenden', groep: 'ouders', naam: 'A', notitie: '' },
    5,
    null,
  ]),
  [],
);
// Te lange tekst afgekapt op 80
const lang = schoonNamen([N('1', 'levenden', 'ouders', 'x'.repeat(200), 'y'.repeat(200))])[0];
assert.equal(lang.naam.length, 80);
assert.equal(lang.notitie.length, 80);
// Dubbele id: de eerste telt
assert.deepEqual(schoonNamen([N('1', 'levenden', 'ouders', 'A'), N('1', 'levenden', 'ouders', 'B')]).map((n) => n.naam), ['A']);
// Hoogstens 100
assert.equal(schoonNamen(Array.from({ length: 150 }, (_, i) => N(String(i), 'levenden', 'vrienden', `N${i}`))).length, MAX_NAMEN);

console.log('check:gedachtenis in orde');
