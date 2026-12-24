// Zelftest voor de heiligendata (Heiligenjaar + Heiligen van de Lage Landen) — draaien met: npm run check:heiligen
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALLE_HEILIGEN, HEILIGEN } from '../src/lib/heiligen';
import { LAGE_LANDEN } from '../src/lib/lageLanden';
import { FEEST_HEILIGENJAAR } from '../src/lib/feestHeiligenjaar';
import { DERTIEN, OVERIGE_VASTE } from '../src/lib/feesten';
import { categorieenVan } from '../src/lib/heiligenSoort';
import { feestenUitHeiligenjaar, heiligeTitel, heiligenVanDag, metZondagdatum } from '../src/lib/heiligenPopup';
import { addDays, kerkDatum, mdKey, utc, volgendeKerkdatum, ymd } from '../src/lib/kalender';

// Alle 366 kerkelijke dagen, ook 29 februari.
const DAGEN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].flatMap((n, m) => Array.from({ length: n }, (_, d) => `${m + 1}-${d + 1}`));
assert.equal(DAGEN.length, 366);
for (const md of DAGEN) assert.ok(HEILIGEN[md]?.length, `geen vermeldingen op ${md}`);

// Heiligen van de Lage Landen: allemaal aanwezig en gemarkeerd; een gekoppelde Heiligenjaar-vermelding staat er niet dubbel.
assert.equal(LAGE_LANDEN.length, 18);
for (const h of LAGE_LANDEN) {
  assert.ok(HEILIGEN[h.md].some((x) => x.nl && x.naam === h.naam), `${h.naam} ontbreekt`);
  if (h.heiligenjaar) assert.ok(!HEILIGEN[h.md].some((x) => x.id === h.heiligenjaar), `${h.heiligenjaar} dubbel`);
}
assert.ok(ALLE_HEILIGEN.filter((h) => h.nl).length === 18 && !ALLE_HEILIGEN.some((h) => h.nl && h.id.startsWith('hj-')), 'alleen de Lage Landen dragen de markering');

// Feestteksten: elk gekoppeld id is een feest uit het Heiligenjaar op de datum van het feest van de site.
const maand = (id: string) => JSON.parse(readFileSync(`public/data/heiligenjaar/${id.slice(3, 5)}.json`, 'utf8')) as { days: Record<string, { commemorations: { id: string; type: string; text: string[] }[] }> };
const feesten = [...DERTIEN, ...OVERIGE_VASTE];
for (const [feestId, hjId] of Object.entries(FEEST_HEILIGENJAAR)) {
  const f = feesten.find((x) => x.id === feestId);
  assert.ok(f?.md, `feest ${feestId} onbekend of zonder vaste datum`);
  const v = maand(hjId).days[f.md]?.commemorations.find((c) => c.id === hjId);
  // Een feest, of bij de Lage Landen de heilige zelf (dezelfde vermelding als op de pagina Heiligen)
  const ll = LAGE_LANDEN.find((h) => h.heiligenjaar === hjId);
  assert.ok(v && (v.type === 'feast' || (ll && ll.md === f.md)), `${hjId} is geen feest of gekoppelde heilige op ${f.md}`);
}
assert.equal(FEEST_HEILIGENJAAR.willibrord, LAGE_LANDEN.find((h) => h.naam === 'Willibrord van Utrecht')?.heiligenjaar);

// Handmatig nagekeken dagen (zie source/heiligenjaar/IMPORTRAPPORT.md).
assert.equal(HEILIGEN['10-4'][0].naam, 'Hiërotheos');
assert.equal(HEILIGEN['1-1'][0].naam, 'Besnijdenis des Heren');
assert.equal(HEILIGEN['1-1'][0].type, 'feast');
assert.equal(HEILIGEN['2-29'][0].naam, 'Johannes Cassianus');
assert.equal(HEILIGEN['12-31'][0].naam, 'Teruggave van Kerst');
assert.ok(maand('hj-1004-1').days['10-4'].commemorations[0].text[0].startsWith('De bisschop-martelaar Hiërotheos, van Athene,'));
// Feesten staan niet tussen de heiligen van de dag.
assert.ok(!heiligenVanDag('1-1', HEILIGEN, '2027-01-14').some((h) => h.type === 'feast'));
assert.equal(feestenUitHeiligenjaar('1-1', HEILIGEN, '2027-01-14')[0].naam, 'Besnijdenis des Heren');

// 29 februari: in een jaar zonder 29 februari op 28 februari (zo staat het in de bron).
assert.ok(heiligenVanDag('2-28', HEILIGEN, '2027-03-13').some((h) => h.naam === 'Johannes Cassianus'), 'geen schrikkeljaar');
assert.ok(!heiligenVanDag('2-28', HEILIGEN, '2028-03-12').some((h) => h.naam === 'Johannes Cassianus'), 'schrikkeljaar');

// Vermeldingen op een zondag (24-12-2026): elk kerkelijk jaar precies één keer en op zondag, in beide kalenders; nooit op de
// vaste brondatum. Alleen de zondag na Kerst valt op maandag 26 december als Kerst zelf op zondag valt.
const ZONDAG_IDS = ['hj-0713-1', 'hj-1011-1', 'hj-1211-1', 'hj-1218-1', 'hj-1226-2'];
const opDag = (d: Date, mode: 'oud' | 'nieuw') => heiligenVanDag(mdKey(kerkDatum(d, mode)), HEILIGEN, ymd(d));
for (const mode of ['oud', 'nieuw'] as const) {
  const keren: Record<string, string[]> = {};
  for (let d = utc(2026, 3, 1); d < utc(2038, 3, 1); d = addDays(d, 1)) {
    for (const h of opDag(d, mode)) {
      if (!ZONDAG_IDS.includes(h.id)) continue;
      assert.ok(d.getUTCDay() === 0 || (h.id === 'hj-1226-2' && d.getUTCDay() === 1 && h.md === '12-26'), `${h.id} op ${ymd(d)}`);
      (keren[h.id] ??= []).push(ymd(d));
    }
  }
  for (const id of ZONDAG_IDS) assert.equal(keren[id]?.length, 12, `${id} (${mode}): ${keren[id]}`);
}
assert.ok(!opDag(utc(2026, 12, 24), 'oud').some((h) => h.id === 'hj-1211-1'));
assert.equal(opDag(utc(2026, 12, 27), 'oud')[0].naam, 'Zondag van de voorvaders');
assert.equal(opDag(utc(2027, 1, 3), 'oud')[0].naam, 'Zondag voor Kerst, zondag van de vaders');
assert.equal(metZondagdatum(ALLE_HEILIGEN, utc(2026, 12, 24), 'oud').find((h) => h.id === 'hj-1211-1')?.md, '12-14');
assert.equal(ymd(volgendeKerkdatum('12-21', utc(2027, 1, 1), 'oud')), '2027-01-03');
// Een nieuwe import met nog zo'n vermelding ("De zondag tussen …", "Zondag na …") moet in ZONDAGEN (lib/heiligen.ts)
for (const h of ALLE_HEILIGEN) assert.ok(h.zondagTussen || !/^(op )?(de )?zondag (tussen|na|voor|die valt)/i.test(h.opening ?? ''), `${h.id} hoort op een zondag`);

// Categorieën uit het begin van de brontekst.
const cat = (id: string) => categorieenVan(`${ALLE_HEILIGEN.find((h) => h.id === id)?.opening ?? ''}`);
assert.ok(cat('hj-1004-1').includes('martelaren') && cat('hj-1004-1').includes('hierarchen'), 'bisschop-martelaar');
assert.deepEqual(categorieenVan('De heilige martelares Columba'), ['martelaren', 'vrouwheiligen']);
assert.equal(heiligeTitel('Serafim van Sarov'), 'H. Serafim van Sarov');
assert.equal(heiligeTitel('Profeet Malachias'), 'Profeet Malachias');

// Lage Landen gekoppeld aan dezelfde persoon op dezelfde dag in het Heiligenjaar (met de hand nagelezen, 16-11-2026)
for (const [naam, id] of [['Walburgis', 'hj-0225-8'], ['Gertrudis van Nijvel', 'hj-0317-8'], ['Bonifatius', 'hj-0605-12'], ['Adelbert van Egmond', 'hj-0625-10'], ['Eerbiedwaardige Oda van Amay', 'hj-1023-10']] as const) {
  assert.equal(LAGE_LANDEN.find((h) => h.naam === naam)?.heiligenjaar, id, naam);
}

// Lebuinus: 16 november, zoals in het Heiligenjaar (heiligen1116.htm), en daaraan gekoppeld
{
  const lebuinus = LAGE_LANDEN.find((h) => h.naam === 'Lebuinus van Deventer');
  assert.equal(lebuinus?.md, '11-16');
  assert.equal(lebuinus?.heiligenjaar, 'hj-1116-6');
}

// Oda van Sint-Oedenrode: 28 november (kerkelijk), zoals in het Heiligenjaar (heiligen1128.htm); gekoppeld aan die vermelding
{
  const oda = LAGE_LANDEN.find((h) => h.naam === 'Oda van Sint-Oedenrode');
  assert.equal(oda?.md, '11-28');
  assert.equal(oda?.heiligenjaar, 'hj-1128-7');
}

const tel = (t: string) => ALLE_HEILIGEN.filter((h) => h.type === t).length;
console.log(`heiligen: alle controles geslaagd (${ALLE_HEILIGEN.length} vermeldingen: ${tel('saint')} heiligen, ${tel('feast')} feesten, ${tel('other')} overig; ${LAGE_LANDEN.length} Lage Landen)`);
