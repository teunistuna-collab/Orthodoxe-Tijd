// 8px-grid (DESIGN.md §5): witruimte (padding, margin, gap) is 4, 8, 12, 16 of een veelvoud van 8; 0 en 1px (haarlijn)
// mogen. Uitzondering: een negatieve marge die iets centreert naast left/top: 50%. Hoogtes van bediening (min-height,
// height tussen 32 en 96px) zijn een veelvoud van 8; iconen, beelden, lijnen en banners tellen niet mee.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// ontwerp.css en begrippen.css bevatten nog werk buiten dit grid (9-12-2026); haal ze hier weg zodra ze mee zijn
const OVERGESLAGEN = new Set(['ontwerp.css', 'begrippen.css']);
const bestanden = [
  ...readdirSync('src').filter((f) => f.endsWith('.css')).map((f) => `src/${f}`),
  ...readdirSync('src/components').filter((f) => f.endsWith('.css') && !OVERGESLAGEN.has(f)).map((f) => `src/components/${f}`),
];

const opGrid = (n: number) => n <= 1 || n === 4 || n === 12 || n % 8 === 0;
const RUIMTE = /^(padding|margin|gap|row-gap|column-gap|grid-gap)(-[a-z-]+)?$/;
const NIET_HOOGTE = /svg|img|icon|icoon|::?before|::?after|sup\b|lijn|streep|stip|punt|dot|banner|beeld|foto|logo|ornament|sier/i;

const fouten: string[] = [];
for (const f of bestanden) {
  const css = readFileSync(f, 'utf8');
  for (const [, selector, blok] of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const centreren = /(^|[;\s{])(left|top)\s*:\s*50%/.test(blok);
    for (const [, prop, waarde] of blok.matchAll(/([a-z-]+)\s*:\s*([^;]*)/gi)) {
      const p = prop.toLowerCase();
      if (RUIMTE.test(p)) {
        for (const [, teken, getal] of waarde.matchAll(/(-?)(\d*\.?\d+)px/g)) {
          if (teken && centreren) continue;
          if (!opGrid(parseFloat(getal))) fouten.push(`${f}: ${selector.trim().slice(-60)} { ${p}: ${waarde.trim()} }`);
        }
      } else if ((p === 'min-height' || p === 'height') && !NIET_HOOGTE.test(selector)) {
        for (const [, getal] of waarde.matchAll(/(\d*\.?\d+)px/g)) {
          const n = parseFloat(getal);
          if (n >= 32 && n <= 96 && n % 8) fouten.push(`${f}: ${selector.trim().slice(-60)} { ${p}: ${waarde.trim()} }`);
        }
      }
    }
  }
}
// Bewust buiten het grid, zo goedgekeurd: alinea-afstand van de leesteksten (18px) en de knoppen onder de gebeden
const BEWUST = [
  /etmaal-mobiel\.css: .*(etmaal-pdf-alinea|etmaal-pdf-pagina|am-lees-vlak p \+ p) \{ margin-top: 18px/,
  /etmaal-mobiel\.css: .*\.em-bid \{ min-height: 52px/,
  /gebedsweg\.css: .*(\.gw-vorige\) \{ gap: 6px|gw-verder \{ padding: 0 16px 0 22px|is-amen \{ padding: 0 22px)/,
  /gedachtenis\.css: .*(gr-wijzig \{ margin-top: 14px|gr-melding button \{ min-height: 44px)/,
  /kalender-mobiel\.css: \.km-kiezer \{ height: 36px/, // even groot als het rondje in de cel
  /kalender-mobiel\.css: \.km-band-staal \{ margin-right: 2px/,
  /vandaag-mobiel\.css: .*\.vg-christus \{ margin-bottom: -20px/,
];
const over = fouten.filter((f) => !BEWUST.some((b) => b.test(f)));
assert.deepEqual(over, [], `Buiten het 8px-grid:\n${over.join('\n')}`);
// Lettermaten (25-12-2026): zeven vaste maten voor tekst; kleiner dan 13px zijn alleen tekens (kruisjes in de kalender) en
// boven 42px sierletters. Tekens die met font-size op maat staan, tellen niet mee.
const LADDER = [14, 16, 18, 21, 26, 36, 42];
const TEKEN = /ot-rij-teken|gw-bid \.am-terug|vg-ingang-icoon|wl-bel/;
const maten: string[] = [];
for (const f of readdirSync('src/components').filter((b) => b.endsWith('.css'))) {
  for (const [, selector, blok] of readFileSync(`src/components/${f}`, 'utf8').matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const px = parseFloat(blok.match(/(?:^|[;\s])font-size:\s*([\d.]+)px/)?.[1] ?? '14');
    if (px >= 13 && px <= 42 && !LADDER.includes(px) && !TEKEN.test(selector)) maten.push(`${f}: ${selector.trim().slice(-60)} ${px}px`);
  }
}
assert.deepEqual(maten, [], `Lettermaat buiten de ladder (${LADDER.join(', ')}):\n${maten.join('\n')}`);
// De controle zelf: een afwijkende waarde wordt herkend
assert.equal(opGrid(10), false);
assert.equal(opGrid(24), true);
console.log(`grid: ${bestanden.length} bestanden op het 8px-grid`);
