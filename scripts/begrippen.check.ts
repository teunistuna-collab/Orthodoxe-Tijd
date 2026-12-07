// Controle van de woordenlijst (lib/begrippen.ts; spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): herkennen
// in tekst, zoeken, groeperen en de lijst zelf. Draaien: npm run check:begrippen
import assert from 'node:assert/strict';
import { BEGRIPPEN, begripVan, controleer, maakHerkenner, markeer, perLetter, zoekBegrippen, type Begrip, type Stuk } from '../src/lib/begrippen';

const B = (id: string, woord: string, vormen: string[] = [], zie?: string[]): Begrip => ({ id, woord, vormen, kort: 'Kort.', uitleg: ['Uitleg.'], zie, concept: true });
const proef = [B('toon', 'Toon'), B('tropaar', 'Tropaar', ['troparen', 'troparion'], ['kontakion']), B('kontakion', 'Kontakion'), B('koninklijke-deuren', 'Koninklijke deuren'), B('deur', 'Deur', ['deuren'])];
const h = maakHerkenner(proef);
const ids = (s: Stuk[]) => s.flatMap((x) => (typeof x === 'string' ? [] : [x.id]));

// Hele woorden: "toon" niet in "tonen" of "toonbank"
assert.deepEqual(markeer(['Wij tonen het aan de toonbank.'], undefined, h), [['Wij tonen het aan de toonbank.']]);
// Hoofdletters; de tekst zelf blijft zoals hij was
assert.deepEqual(markeer(['Het Tropaar klinkt.'], undefined, h), [['Het ', { tekst: 'Tropaar', id: 'tropaar' }, ' klinkt.']]);
// Langste vorm eerst
assert.deepEqual(ids(markeer(['De koninklijke deuren gaan open.'], undefined, h)[0]), ['koninklijke-deuren']);
// Twee woorden over een regelafbreking
assert.deepEqual(ids(markeer(['De koninklijke\ndeuren.'], undefined, h)[0]), ['koninklijke-deuren']);
// Leestekens eromheen
assert.deepEqual(ids(markeer(['(tropaar), “kontakion”.'], undefined, h)[0]), ['tropaar', 'kontakion']);
// Alleen de eerste keer per reeks teksten, ook via een andere vorm
assert.deepEqual(markeer(['Een tropaar en nog een tropaar.', 'Weer de troparen.'], undefined, h).map(ids), [['tropaar'], []]);
// Het eigen begrip niet
assert.deepEqual(ids(markeer(['Het tropaar en het kontakion.'], 'tropaar', h)[0]), ['kontakion']);
// Zonder begrippen: de tekst ongewijzigd
assert.deepEqual(markeer(['Tekst.'], undefined, maakHerkenner([])), [['Tekst.']]);
// Lege tekst
assert.deepEqual(markeer([''], undefined, h), [[]]);

// Zoeken: woord en vormen, hoofdletters en accenten maken niet uit, alfabetisch
assert.deepEqual(zoekBegrippen('TROP', proef).map((b) => b.id), ['tropaar']);
assert.deepEqual(zoekBegrippen('troparion', proef).map((b) => b.id), ['tropaar']);
assert.deepEqual(zoekBegrippen('  ', proef).map((b) => b.id), ['deur', 'koninklijke-deuren', 'kontakion', 'toon', 'tropaar']);
assert.deepEqual(zoekBegrippen('xyz', proef), []);
assert.deepEqual(zoekBegrippen('theotókos', [B('theotokos', 'Theotokos')]).map((b) => b.id), ['theotokos']);
// Per beginletter
assert.deepEqual(perLetter(zoekBegrippen('', proef)).map(([l, bs]) => [l, bs.length]), [['D', 1], ['K', 2], ['T', 2]]);

// Controle van een lijst
assert.deepEqual(controleer(proef), []);
assert.match(controleer([...proef, B('toon', 'Klank')]).join('\n'), /dubbele id/);
assert.match(controleer([B('a', 'A', [], ['b'])]).join('\n'), /bestaat niet/);
assert.match(controleer([B('a', 'A', [], ['a'])]).join('\n'), /zichzelf/);
assert.match(controleer([B('a', 'Toon'), B('b', 'Klank', ['toon'])]).join('\n'), /hoort ook bij/);
assert.match(controleer([{ ...B('a', 'A'), kort: ' ' }]).join('\n'), /geen kort/);
assert.match(controleer([{ ...B('a', 'A'), uitleg: [] }]).join('\n'), /geen uitleg/);
assert.match(controleer([B('Hoofd Letter', 'A')]).join('\n'), /ongeldige id/);

// De echte lijst
assert.deepEqual(controleer(BEGRIPPEN), []);
assert.ok(BEGRIPPEN.length >= 78, `te weinig begrippen: ${BEGRIPPEN.length}`);
// Verklarende woordenlijst (aangeleverd, 7-12-2026): begrippen uit de bron zijn geen concept; bij bestaande begrippen
// vervangt de bron de eigen uitleg. Verwijzingen naar bladzijden van het boek horen niet in de app.
assert.equal(begripVan('akathist')?.concept, false);
assert.deepEqual(begripVan('vespers')?.uitleg, ['Avonddienst, vormt de eerste dienst van de nieuwe dag, die bij zonsondergang begint.']);
assert.equal(begripVan('vespers')?.concept, false);
assert.ok(begripVan('kontakion')?.uitleg.some((a) => a.includes('Romanos de Melode (ca. † 565)')), 'bron bij kontakion');
assert.ok(begripVan('kontakion')?.uitleg.some((a) => a.startsWith('Gezang dat volgt op de zesde ode')), 'bron kondak bij kontakion');
assert.ok(BEGRIPPEN.every((b) => !/blz\./.test(b.uitleg.join(' '))), 'geen bladzijdeverwijzingen');
assert.ok(BEGRIPPEN.every((b) => /[.!?]$/.test(b.kort.trim()) && b.kort.length <= 160), 'kort = één zin');
assert.ok(BEGRIPPEN.filter((b) => b.concept).every((b) => !/\borthodox/.test([b.kort, ...b.uitleg].join(' '))), 'Orthodox met hoofdletter');
console.log(`check:begrippen in orde (${BEGRIPPEN.length} begrippen)`);
