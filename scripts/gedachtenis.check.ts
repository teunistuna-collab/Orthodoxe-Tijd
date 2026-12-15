// Controle van de gedachtenislijst (lib/gedachtenis.ts; spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md):
// de brontekst, het invullen van de namen en het opschonen van de opslag. Draaien: npm run check:gedachtenis
import assert from 'node:assert/strict';
import { MAX_NAMEN, brontekst, gedenkdagenOp, gedenkTitel, samenvoegen, schoonNamen, vulGebed, type Groep, type Lijst, type Naam } from '../src/lib/gedachtenis';
import { utc } from '../src/lib/kalender';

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

// Gedenkdagen (spec 2026-12-15-gedenkdagen-design.md)
const O = (id: string, naam: string, sterfdag?: string): Naam => ({ ...N(id, 'ontslapenen', 'familie', naam), ...(sterfdag ? { sterfdag } : {}) });
const op = (y: number, m: number, d: number, n: Naam[]) => gedenkdagenOp(utc(y, m, d), n).map((g) => ('naam' in g ? `${g.soort}:${g.naam}` : g.soort));
const maria = O('m', 'Maria', '2026-12-30');
assert.deepEqual(op(2026, 12, 30, [maria]), []); // sterfdag zelf
assert.deepEqual(op(2027, 1, 1, [maria]), ['3e:Maria']); // over de jaargrens
assert.deepEqual(op(2027, 1, 7, [maria]), ['9e:Maria']);
assert.deepEqual(op(2027, 2, 7, [maria]), ['40e:Maria']);
assert.deepEqual(op(2027, 12, 30, [maria]), ['jaardag:Maria']);
assert.deepEqual(op(2031, 12, 30, [maria]), ['jaardag:Maria']);
const schrikkel = O('s', 'Jan', '2024-02-29');
assert.deepEqual(op(2025, 2, 28, [schrikkel]), ['jaardag:Jan']);
assert.deepEqual(op(2028, 2, 29, [schrikkel]), ['jaardag:Jan']);
assert.deepEqual(op(2028, 2, 28, [schrikkel]), []);
// Levenden tellen niet mee
assert.deepEqual(gedenkdagenOp(utc(2027, 1, 1), [{ ...N('l', 'levenden', 'vrienden', 'Petrus'), sterfdag: '2026-12-30' }]), []);
// Zielenzaterdag: Pascha 2027 = 2 mei; vleesdervingszaterdag = Pascha - 57 = 6 maart 2027; Pinksterzaterdag = Pascha + 48
assert.deepEqual(op(2027, 3, 6, [O('z', 'Anna')]), ['zielenzaterdag']);
assert.deepEqual(op(2027, 3, 6, []), []); // geen ontslapenen
assert.deepEqual(op(2027, 6, 19, [O('z', 'Anna')]), ['zielenzaterdag']);
// Titels
assert.equal(gedenkTitel([]), null);
assert.deepEqual(gedenkTitel([{ soort: '40e', naam: 'Maria' }]), { titel: '40e dag van Maria', onder: 'Bid voor de zielenrust' });
assert.deepEqual(gedenkTitel([{ soort: 'jaardag', naam: 'Maria' }]), { titel: 'Jaardag van Maria', onder: 'Bid voor de zielenrust' });
assert.deepEqual(gedenkTitel([{ soort: '3e', naam: 'Maria' }, { soort: '9e', naam: 'Jan' }]), { titel: 'Gedenkdag van Maria en Jan', onder: 'Bid voor de zielenrust' });
assert.deepEqual(gedenkTitel([{ soort: 'zielenzaterdag' }]), { titel: 'Zielenzaterdag', onder: 'Gedenk al je ontslapenen' });
assert.deepEqual(gedenkTitel([{ soort: 'zielenzaterdag' }, { soort: '3e', naam: 'Maria' }]), { titel: '3e dag van Maria', onder: 'Zielenzaterdag · bid voor de zielenrust' });
// Opschonen van de sterfdag
const schoon = (x: object) => schoonNamen([{ id: 'a', lijst: 'ontslapenen', groep: 'familie', naam: 'X', notitie: '', ...x }])[0];
assert.equal(schoon({ sterfdag: '2026-11-03' }).sterfdag, '2026-11-03');
assert.equal(schoon({ sterfdag: '2026-02-30' }).sterfdag, undefined);
assert.equal(schoon({ sterfdag: '2999-01-01' }).sterfdag, undefined);
assert.equal(schoon({ sterfdag: 'gisteren' }).sterfdag, undefined);
assert.equal(schoonNamen([{ id: 'b', lijst: 'levenden', groep: 'vrienden', naam: 'Y', notitie: '', sterfdag: '2026-11-03' }])[0].sterfdag, undefined);

console.log('check:gedachtenis in orde');
