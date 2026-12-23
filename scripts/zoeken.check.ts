// Zelftest voor src/lib/zoeken.ts — draaien met: npm run check:zoeken
import assert from 'node:assert/strict';
import { bouwIndex, leesDatum, PAGINAS, zoek } from '../src/lib/zoeken';
import { eenTypefout, GEWONE_WOORDEN } from '../src/lib/zoekwoorden';
import { zoekHeiligen } from '../src/lib/heiligenPopup';
import { utc, ymd } from '../src/lib/kalender';
import { ALLE_HEILIGEN } from '../src/lib/heiligen';
import { GEBEDEN_ZICHTBAAR } from '../src/lib/gebeden';

const vandaag = utc(2026, 9, 25);
const d = (s: string) => { const r = leesDatum(s, vandaag); return r && ymd(r.datum); };

assert.equal(d('6 augustus'), '2026-08-06');
assert.equal(d('6 Aug 2027'), '2027-08-06');
assert.equal(d('25 dec'), '2026-12-25');
assert.equal(d('1 mrt'), '2026-03-01');
assert.equal(d('6-8'), '2026-08-06');
assert.equal(d('6/8/2027'), '2027-08-06');
assert.equal(d('morgen'), '2026-09-26');
assert.equal(d('pascha 2027'), '2027-05-02');
assert.equal(d('Pasen'), '2026-04-12');
assert.equal(d('31 februari'), null);
assert.equal(d('6 ma'), null); // te kort voor een maand
assert.equal(d('kruis'), null);

const index = bouwIndex(ALLE_HEILIGEN);
const titels = (q: string, groep: string) => zoek(q, index, vandaag, 'oud').find((g) => g.titel === groep)?.items.map((i) => i.titel) ?? [];
const PAG = "Gebeden en pagina's";
assert.ok(titels('kruisverheffing', 'Feesten').length > 0, 'feest op naam');
assert.ok(titels('adem', PAG).includes('Jezusgebed'), 'pagina via trefwoord');
// zolang de gebeden uit staan (GEBEDEN_ZICHTBAAR) vindt het zoeken er geen
assert.ok(GEBEDEN_ZICHTBAAR ? titels('ochtend', 'Gebeden').length > 0 : titels('ochtend', 'Gebeden').length === 0, 'gebed op moment');
assert.ok(titels('willibrord', 'Heiligen').length > 0, 'heilige uit de eigen lijst');
assert.equal(zoek('a', index, vandaag, 'oud').length, 0, 'minimaal twee tekens');
assert.deepEqual(titels('Psalm 50', 'Psalmen'), ['Psalm 50'], 'psalm op nummer');
assert.ok(titels('hexapsalm', 'Psalmen').includes('Psalm 3'), 'psalm op onderdeel van de dienst');
assert.equal(titels('psalm', 'Psalmen').length, 0, 'alleen "psalm" geeft geen 150 psalmen');
assert.equal(zoek('6 augustus', index, vandaag, 'oud')[0].titel, 'Datum', 'datum bovenaan');
// bij gelijke score gaan de grote feesten voor
const pascha = zoek('pascha', index, vandaag, 'oud').find((g) => g.titel === 'Feesten')!.items[0];
assert.ok(pascha.soort === 'feest' && pascha.feest.id === 'pascha', `Pascha zelf bovenaan: ${pascha.titel}`);
// een veld dat met de zoekterm begint (hier de korte naam "Kruisverheffing") gaat vóór een woord middenin
const kruis = zoek('kruis', index, vandaag, 'oud').find((g) => g.titel === 'Feesten')!.items[0];
assert.ok(kruis.soort === 'feest' && kruis.feest.id === 'kruisverheffing', `Kruisverheffing bovenaan: ${kruis.titel}`);
// een gebed dat "kruis" alleen in de tekst heeft, komt na de feesten die zo heten
const volgorde = zoek('kruis', index, vandaag, 'oud').map((g) => g.titel);
if (GEBEDEN_ZICHTBAAR) assert.ok(volgorde.indexOf('Feesten') < volgorde.indexOf('Gebeden'), `groepvolgorde: ${volgorde.join(', ')}`);

// Datums: juliaans eerst kerkelijk, dan burgerlijk, en voor heilige en feest gelijk; gregoriaans één datum
const onder = (q: string, groep: string, mode: 'oud' | 'nieuw') => zoek(q, index, vandaag, mode).find((g) => g.titel === groep)?.items[0]?.onder ?? '';
assert.equal(onder('willibrord', 'Feesten', 'oud'), 'Vast · Kerkelijk 7 november · vrijdag 20 november 2026');
assert.ok(onder('willibrord', 'Heiligen', 'oud').startsWith('Kerkelijk 7 november · vrijdag 20 november 2026'), onder('willibrord', 'Heiligen', 'oud'));
assert.equal(onder('willibrord', 'Feesten', 'nieuw'), 'Vast · zaterdag 7 november 2026');
assert.ok(onder('willibrord', 'Heiligen', 'nieuw').startsWith('zaterdag 7 november 2026'), onder('willibrord', 'Heiligen', 'nieuw'));

// Spelling: elke schrijfwijze zet Nicolaas van Myra bovenaan, en alle heiligen zijn uit elkaar te houden
const eerste = (q: string) => zoek(q, index, vandaag, 'nieuw')[0]?.items[0];
for (const q of ['Nikolaas', 'Nicolaas', 'nicolas', 'NIKOLAOS', 'Sint-Nicolaas', 'Nicolaas van Myra', 'Klaas']) {
  const t = eerste(q);
  assert.ok(t?.soort === 'feest' && t.feest.id === 'nicolaas', `${q}: ${t?.titel}`);
  const h = zoek(q, index, vandaag, 'nieuw').find((g) => g.titel === 'Heiligen')!.items[0];
  assert.ok(h.soort === 'heilige' && h.heilige.id === 'hj-1206-3' && h.over.includes('Myra'), `${q}: heilige bovenaan`);
}
for (const [a, b] of [['Johannes', 'Ioannis'], ['Catharina', 'Katharina'], ['Joris', 'Georgios'], ['Filippus', 'Philippos'], ['Cyrillus', 'Kirillos']])
  assert.deepEqual(new Set(titels(a, 'Feesten')), new Set(titels(b, 'Feesten')), `${a} = ${b}`);
assert.ok(eenTypefout('spiridon', 'spirdon') && eenTypefout('barbara', 'babrara') && !eenTypefout('barbara', 'babara2') && !eenTypefout('kerk', 'kruis'));
assert.ok(titels('Athanasuis', 'Heiligen').length > 0, 'verwisselde letters');
assert.ok(titels('Kruisverhefing', 'Feesten').length > 0, 'een letter te weinig');
// Een groep: de gezochte naam voorop, en nooit de omschrijving van een ander
for (const g of zoek('Joasaf', index, vandaag, 'nieuw').find((x) => x.titel === 'Heiligen')!.items) assert.ok(/^(Barlaam, )?Joasaf/.test(g.titel), g.titel);

// Gewone woorden: elk doel bestaat, en de voorbeelden uit de opdracht
for (const [w, doelen] of GEWONE_WOORDEN) for (const id of doelen) assert.ok(PAGINAS.some((p) => p.id === id), `${w}: ${id} bestaat niet`);
for (const [q, doelen] of [['avondgebed', ['Vespers', 'Completen']], ['ochtendgebed', ['Metten', 'Eerste uur']], ['morgengebed', ['Metten', 'Eerste uur']], ['nacht', ['Completen', 'Middernachtsdienst']], ['Pasen', ['Pascha']], ['kerst', ['Geboorte van Christus', 'Geboortevasten']], ['overledene', ['Gedachtenis van de ontslapenen']], ['rozenkrans', ['Jezusgebed']], ['dieet', ['Vasten']]] as [string, string[]][])
  assert.deepEqual(titels(q, PAG).slice(0, doelen.length), doelen, q);
assert.equal(zoek('avondgebed', index, vandaag, 'nieuw')[0].titel, PAG);
const gv = zoek('geboortevasten', index, vandaag, 'nieuw')[0].items[0];
assert.ok(gv.soort === 'pagina' && gv.id === 'vasten/periode/kerstvasten/2026');
assert.deepEqual(titels('onze vader', PAG), ['Onze Vader']);
assert.equal(zoek('xqzwv', index, vandaag, 'nieuw').length, 0, 'onzinwoord geeft niets');

// De Heiligen-pagina: dezelfde spellinghulp
const alle = ALLE_HEILIGEN.filter((h) => h.type === 'saint');
assert.deepEqual(new Set(zoekHeiligen(alle, 'Nicolaas')), new Set(zoekHeiligen(alle, 'Nikolaos')));
assert.ok(zoekHeiligen(alle, 'Servaas').some((h) => h.naam.includes('Servatius')));

console.log('zoeken: alle controles geslaagd');
