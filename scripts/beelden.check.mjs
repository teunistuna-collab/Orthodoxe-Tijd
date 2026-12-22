// Bestaat elk beeld waar de code naar verwijst? Ook samengestelde paden (`/images/x/${naam}-800.webp`): daarvan moet per
// vast deel minstens één bestand bestaan. Aanleiding: de onderbanner van Vandaag was als "ongebruikt" verwijderd.
// Draaien: npm run check:beelden
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const lees = (map) => readdirSync(map, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/'));
const beelden = lees('public/images').map((p) => p.slice('public'.length));
const bronnen = [...lees('src').filter((f) => /\.(tsx?|css|json)$/.test(f)), 'index.html', 'public/sw.js', 'public/manifest.webmanifest'];
const zonderCommentaar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

const fouten = [];
let aantal = 0;
const controleer = (f, pad) => {
  aantal++;
  const patroon = new RegExp(`^${pad.split(/\$\{[^}]*\}/).map((d) => d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^/]+')}$`);
  if (pad.includes('${') ? !beelden.some((b) => patroon.test(b)) : !existsSync(`public${pad}`)) fouten.push(`${f}: ${pad}`);
};
for (const f of bronnen) {
  let s = zonderCommentaar(readFileSync(f, 'utf8'));
  // const BEELD = '/images/...' in hetzelfde bestand invullen
  for (const [, naam, waarde] of s.matchAll(/const (\w+) = ['"`](\/images\/[^'"`]*)['"`]/g)) s = s.replaceAll('${' + naam + '}', waarde);
  for (const [, pad] of s.matchAll(/(\/images\/(?:\$\{[^}]*\}|[^\s'"`)?${}])+\.(?:webp|png|jpe?g|svg))/g)) controleer(f, pad);
  // Vaste keuzes in een template: (['licht', 'donker'] as const).map((m) => `...${m}...`)
  for (const [, lijst, v] of s.matchAll(/\(\[([^\]]*)\] as const\)\.map\(\((\w+)\)/g))
    for (const [, pad] of s.matchAll(/(\/images\/(?:\$\{[^}]*\}|[^\s'"`)?${}])+\.(?:webp|png|jpe?g|svg))/g))
      if (pad.includes('${' + v + '}')) for (const [, w] of lijst.matchAll(/'([^']+)'/g)) controleer(f, pad.replaceAll('${' + v + '}', w));
}
assert.ok(aantal > 100, `maar ${aantal} verwijzingen gevonden: zoekpatroon stuk?`);
assert.deepEqual(fouten, [], `Beeld ontbreekt:\n${fouten.join('\n')}`);
console.log(`beelden: ${aantal} verwijzingen, alles aanwezig`);
