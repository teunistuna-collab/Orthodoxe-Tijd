// Controle van Communie en biecht (lib/communie.ts; spec docs/superpowers/specs/2026-12-08-communie-biecht-design.md):
// zichtbaarheid, aanwijzingen tussen haakjes, alinea's, adressen en de vorm van de aangeleverde teksten.
// Draaien: npm run check:communie
import assert from 'node:assert/strict';
import { ONDERDELEN, alineas, fouten, heeftInhoud, leesAdres, splitsRubrieken, zichtbaar, type Onderdeel } from '../src/lib/communie';

const O = (id: Onderdeel['id'], kant: Onderdeel['kant'], delen: Onderdeel['delen'], bidbaar = true): Onderdeel => ({
  id,
  kant,
  titel: `Titel ${id}`,
  wanneer: `Wanneer ${id}`,
  bidbaar,
  delen,
});
const D = (titel: string, tekst = 'Proeftekst.') => ({ titel, tekst });
const LEEG = { communie: [], biecht: [] };

// De echte gegevens: geen vormfouten (vangt fouten zodra de gebruiker teksten aanlevert)
assert.deepEqual(fouten(ONDERDELEN), []);
// Het gewetensonderzoek is nooit bidbaar
assert.equal(ONDERDELEN.find((o) => o.id === 'geweten')?.bidbaar, false);

// Zichtbaarheid: onderdelen zonder delen vallen weg, per kant
const test = [O('voor', 'communie', [D('Een'), D('Twee')]), O('na', 'communie', []), O('geweten', 'biecht', [D('Vragen')], false), O('biecht-gebed', 'biecht', [])];
assert.deepEqual(zichtbaar(undefined, test).map((o) => o.id), ['voor', 'geweten']);
assert.deepEqual(zichtbaar('communie', test).map((o) => o.id), ['voor']);
assert.deepEqual(zichtbaar('biecht', test).map((o) => o.id), ['geweten']);
assert.equal(heeftInhoud(test.map((o) => ({ ...o, delen: [] })), LEEG), false);
assert.equal(heeftInhoud(test, LEEG), true);
assert.equal(heeftInhoud([], { communie: ['Uitleg.'], biecht: [] }), true);

// Aanwijzingen tussen haakjes: apart, en geen teken kwijt
assert.deepEqual(splitsRubrieken('Heer, ontferm U. (3x)'), [
  { tekst: 'Heer, ontferm U. ', rubriek: false },
  { tekst: '(3x)', rubriek: true },
]);
assert.deepEqual(splitsRubrieken('(buiging)'), [{ tekst: '(buiging)', rubriek: true }]);
assert.deepEqual(splitsRubrieken('Zonder aanwijzing.'), [{ tekst: 'Zonder aanwijzing.', rubriek: false }]);
const midden = 'Zoals geschreven staat (Ps 50) en verder.';
assert.equal(splitsRubrieken(midden).map((d) => d.tekst).join(''), midden);
assert.deepEqual(splitsRubrieken(midden).map((d) => d.rubriek), [false, true, false]);
assert.deepEqual(splitsRubrieken(''), []);

// Alinea's: lege regel scheidt, \r\n telt als \n, witregels aan begin en eind vallen weg
assert.deepEqual(alineas('A\nB\n\nC'), [['A', 'B'], ['C']]);
assert.deepEqual(alineas('A\r\nB\r\n\r\nC\r\n'), [['A', 'B'], ['C']]);
assert.deepEqual(alineas('\n\nA\n\n\n\nB\n'), [['A'], ['B']]);

// Adressen
const voor = test[0];
assert.deepEqual(leesAdres('#communie/voor', test), { onderdeel: voor, stap: null });
assert.deepEqual(leesAdres('#communie/voor/bid/2', test), { onderdeel: voor, stap: 2 });
assert.deepEqual(leesAdres('#communie/voor/bid/99', test), { onderdeel: voor, stap: null }); // buiten bereik: leesvenster
assert.deepEqual(leesAdres('#communie/voor/bid/0', test), { onderdeel: voor, stap: null });
assert.deepEqual(leesAdres('#communie/geweten/bid/1', test), { onderdeel: test[2], stap: null }); // niet bidbaar
assert.equal(leesAdres('#communie/na', test), null); // nog geen tekst
assert.equal(leesAdres('#communie/onbekend', test), null);
assert.equal(leesAdres('#communie', test), null);
assert.equal(leesAdres('#gedachtenis/levenden', test), null);

// Vormfouten worden gemeld
assert.deepEqual(fouten([O('voor', 'communie', [D('')])]), ['voor: deel 1 zonder titel']);
assert.deepEqual(fouten([O('voor', 'communie', [D('Een', '  ')])]), ['voor: deel 1 zonder tekst']);
assert.deepEqual(fouten([O('voor', 'communie', [D('Een')]), O('voor', 'communie', [D('Twee')])]), ['voor: dubbele id']);
assert.deepEqual(fouten([{ ...O('na', 'communie', [D('Een')]), wanneer: '' }]), ['na: zonder wanneer']);

console.log('communie: alle controles geslaagd');

// Adres per deel: #communie/<id>/<n> opent alleen dat gebed of die psalm; buiten bereik het hele onderdeel
{
  const t = [O('voor', 'communie', [D('Een'), D('Twee')])];
  assert.deepEqual(leesAdres('#communie/voor/2', t), { onderdeel: t[0], stap: null, deel: 1 });
  assert.deepEqual(leesAdres('#communie/voor/3', t), { onderdeel: t[0], stap: null });
  assert.deepEqual(leesAdres('#communie/voor/0', t), { onderdeel: t[0], stap: null });
}
// Echte gegevens: het Communiegebed staat vóór de twee psalmen
assert.deepEqual(ONDERDELEN.find((o) => o.id === 'voor')?.delen.map((d) => d.titel), ['Communiegebed', 'Psalm 22', 'Psalm 23']);
console.log('communie: per-deel-adres en volgorde in orde');
