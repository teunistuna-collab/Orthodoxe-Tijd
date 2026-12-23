// Controle van de indeling van gebedsteksten (lib/gebedsvorm.ts): elk woord, leesteken en elke hoofdletter blijft staan.
// Draaien: npm run check:gebedsvorm
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ONDERDELEN } from '../src/lib/communie';
import { GEBEDEN } from '../src/lib/gebeden';
import { SLOTGEBED } from '../src/lib/gebedsweg';
import { LIJSTEN, WAARLIJK, brontekst } from '../src/lib/gedachtenis';
import { gebedsvorm, isPsalmOfOde, type GebedGroep } from '../src/lib/gebedsvorm';

const woorden = (s: string) => s.split(/\s+/).filter(Boolean).join(' ');
const KEER: Record<string, number> = { tweemaal: 2, driemaal: 3 };
/** De tekst van de groepen, met een herhaald gebed weer zo vaak als "driemaal" zegt */
const uit = (g: GebedGroep[]) =>
  woorden(g.flatMap((x) => Array<string>(x.herhaal ? (KEER[x.herhaal] ?? parseInt(x.herhaal)) : 1).fill(x.regels.map((r) => r.tekst).join(' '))).join(' '));

// Alle gebedsteksten van de app
const teksten: [string, string][] = [
  ...GEBEDEN.map((g): [string, string] => [g.id, g.tekst]),
  ...LIJSTEN.map((l): [string, string] => [`gedachtenis ${l}`, brontekst(l)]),
  ['gedachtenis Waarlijk', WAARLIJK],
  ['slotgebed kort', SLOTGEBED.map((a) => a.regels.join('\n') + (a.herhaal ? ` ${a.herhaal}` : '')).join('\n\n')],
  ...ONDERDELEN.flatMap((o) => o.delen.filter((d) => d.opschrift == null).map((d): [string, string] => [d.titel, d.tekst])),
];
for (const map of ['uren', 'diensten'])
  for (const f of readdirSync(`public/data/${map}`)) {
    const zoek = (v: unknown, naam: string): void => {
      if (Array.isArray(v)) v.forEach((x, i) => zoek(x, `${naam} ${i + 1}`));
      else if (v && typeof v === 'object') {
        const o = v as { titel?: string; tekst?: string | null; perWeekdag?: string[] };
        if (o.tekst) teksten.push([`${naam} ${o.titel}`, o.tekst]);
        o.perWeekdag?.forEach((t, i) => teksten.push([`${naam} ${o.titel} ${i}`, t]));
        Object.values(v).forEach((x) => typeof x === 'object' && zoek(x, naam));
      }
    };
    zoek(JSON.parse(readFileSync(`public/data/${map}/${f}`, 'utf8')), f.replace('.json', ''));
  }
assert.ok(teksten.length > 20, `maar ${teksten.length} teksten gevonden`);
for (const [naam, t] of teksten) {
  assert.equal(uit(gebedsvorm(t)), woorden(t), naam);
  assert.equal(uit(gebedsvorm(t, true)), woorden(t), `${naam}, uitgeschreven`);
  assert.ok(gebedsvorm(t, true).every((g) => !g.herhaal), naam);
}

// Begingebeden: het Trisagion één keer met "driemaal", of drie keer uitgeschreven; korte regels zonder rode letter
const begin = GEBEDEN.find((g) => g.id === 'begingebeden')!.tekst;
assert.deepEqual(gebedsvorm(begin).filter((g) => g.herhaal).map((g) => [g.regels[0].tekst, g.regels.length, g.herhaal]), [['Heilige God, heilige Sterke, heilige Onsterfelijke,', 2, 'driemaal']]);
assert.equal(gebedsvorm(begin, true).length, gebedsvorm(begin).length + 2);
assert.deepEqual(gebedsvorm(begin).filter((g) => !g.initiaal).map((g) => g.regels[0].tekst), ['Heer, ontferm u. (3x)', 'Heer, ontferm u (12x)']);

// Rode beginletters: alleen psalmen en oden
assert.ok(['Psalm 22', 'Ode 9', 'Ode 9a: Magnificat'].every(isPsalmOfOde));
assert.ok(!GEBEDEN.some((g) => isPsalmOfOde(g.titel)) && !isPsalmOfOde('Voorbeden'));

// Voorbeden: elke bede met haar antwoord één groep
const voorbeden = gebedsvorm(teksten.find(([n]) => n.startsWith('vespers') && n.endsWith('Voorbeden'))![1]);
assert.ok(voorbeden.slice(0, -1).every((g) => g.regels.filter((r) => r.soort === 'antwoord').length === 1 && g.regels.at(-1)!.soort === 'antwoord'));
assert.equal(voorbeden.at(-1)!.regels.some((r) => r.soort === 'antwoord'), false);

// Vreugdevol licht: drie coupletten
const licht = gebedsvorm(teksten.find(([n]) => n.endsWith('Vreugdevol licht'))![1]);
assert.deepEqual(licht.map((g) => g.regels[0].tekst.split(' ').slice(0, 2).join(' ')), ['Vreugdevol Licht,', 'Nu de', 'Waardig is']);

if (process.argv.includes('lang'))
  for (const [naam, t] of teksten) gebedsvorm(t).forEach((g, i) => { if (g.regels.length > 6 || woorden(uit([g])).length > 230) console.log(`${naam} | groep ${i + 1} | ${g.regels.length} regels | ${uit([g]).length} tekens | ${g.regels[0].tekst.slice(0, 50)}`); });
console.log(`gebedsvorm: alle controles geslaagd (${teksten.length} teksten)`);
