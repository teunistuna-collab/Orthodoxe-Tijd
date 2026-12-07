# Woordenlijst Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Een woordenlijst met Orthodoxe begrippen onder Meer (`#woordenlijst`), en dezelfde begrippen aantikbaar in de verklarende teksten van de app (uitlegvenster en verdiepingslagen), op mobiel.

**Architecture:** Gegevens en alle logica zonder React in `src/lib/begrippen.ts` (begrippen, herkennen in tekst, zoeken, controle), los te testen met een node-script. Eén React-onderdeel `src/components/Begrippen.tsx` (hook `useBegrippen`) maakt alinea's aantikbaar en wordt gebruikt in de twee bestaande tekstweergaven (`LiturgicalPopup`, `PopupTekst`). Een nieuwe pagina `src/components/Woordenlijst.tsx` met eigen adres, ingehaakt in `App.tsx`, `BottomNav.tsx` en `Meer.tsx`.

**Tech Stack:** React 19 + TypeScript + Vite; controles met esbuild + `node:assert` (`npm run check:*`); lucide-react-iconen; CSS-bestanden per onderdeel, donkere modus in `src/components/donker.css`.

**Spec:** `docs/superpowers/specs/2026-12-07-woordenlijst-design.md`

## Global Constraints

- Werk in `ot17/`, op `main`. **Niet committen of pushen** tot de gebruiker "commit en push" zegt (vaste afspraak; dit vervangt de commit-stappen van dit plan).
- Alles in het Nederlands; teksten in de app exact zoals in de spec (*"Woordenlijst"*, *"Begrippen uit de Orthodoxe Kerk"*, *"Meer in de woordenlijst ›"*, *"Concept · Woordenlijst"*, *"Deze uitleg is een concept en wordt nog gecontroleerd."*, *"Geen begrip gevonden voor ‘…’."*).
- "Orthodox" altijd met hoofdletter in zichtbare tekst.
- Alleen mobiel (< 768 px): op het web opent `#woordenlijst` niet en zijn begrippen niet aantikbaar; de desktopweergave blijft ongewijzigd.
- Nooit aantikbaar: gebeden (Gebeden, gebed in Zoeken), psalmen, gebedsweg, Hexapsalm, Jezusgebed, pijlgebed; in vensters nooit in titel, koppen, citaat (`highlight`), noten en tabellen.
- Uitleggen zijn concepten (`concept: true`) tot de gebruiker ze goedkeurt; geen liturgische details verzinnen die niet algemeen Orthodox zijn.
- Geen nieuwe afhankelijkheden.
- Bestanden zijn vaak CRLF: bij bewerken met scripts eerst naar LF, daarna CRLF terugzetten. Met de Edit-tool geen probleem.

## Review Focus

1. Een gewoon Nederlands woord dat ook een vorm is ("toon" als werkwoord, "uren") wordt onterecht aantikbaar → vormen zijn zo gekozen dat ze geen gangbaar werkwoord of algemeen woord zijn; Task 2 Step 4 telt de treffers per begrip in de echte teksten.
2. Een begrip van twee woorden over een regelafbreking of met leestekens eromheen ("koninklijke\ndeuren", "(tropaar),") → herkend; getest in Task 1.
3. Het venster wisselt van inhoud terwijl een uitklap open is ("Zie ook" in de woordenlijst) → de uitklap sluit en toont nooit de uitleg van het vorige venster; gecontroleerd in Task 3 Step 6 en Task 4 Step 8.
4. Onbekend adres `#woordenlijst/bestaat-niet` → de lijst verschijnt, geen venster, geen fout; Task 4 Step 8.
5. Een gebed in Gebeden of in Zoeken heeft géén aantikbare woorden, ook als het "tropaar" of "altaar" bevat; Task 3 Step 6.

---

### Task 1: Logica en controle (`lib/begrippen.ts`)

**Files:**
- Create: `src/lib/begrippen.ts`
- Create: `scripts/begrippen.check.ts`
- Modify: `package.json` (script `check:begrippen`, na `check:leesvoorkeur`)

**Interfaces:**
- Produces:
  - `type Begrip = { id: string; woord: string; vormen: string[]; kort: string; uitleg: string[]; zie?: string[]; concept: boolean }`
  - `type Stuk = string | { tekst: string; id: string }`
  - `const BEGRIPPEN: Begrip[]` (in deze taak nog leeg: `[]`; Task 2 vult hem)
  - `maakHerkenner(lijst?: Begrip[]): Herkenner`
  - `markeer(teksten: string[], eigen?: string, h?: Herkenner): Stuk[][]`
  - `zoekBegrippen(zoek: string, lijst?: Begrip[]): Begrip[]` (alfabetisch)
  - `beginletter(b: Begrip): string`
  - `perLetter(lijst: Begrip[]): [string, Begrip[]][]`
  - `begripVan(id: string): Begrip | undefined`
  - `controleer(lijst: Begrip[]): string[]` (lege lijst = in orde)

- [ ] **Step 1: Schrijf de controle**

`scripts/begrippen.check.ts`:

```ts
// Controle van de woordenlijst (lib/begrippen.ts; spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): herkennen
// in tekst, zoeken, groeperen en de lijst zelf. Draaien: npm run check:begrippen
import assert from 'node:assert/strict';
import { BEGRIPPEN, controleer, maakHerkenner, markeer, perLetter, zoekBegrippen, type Begrip, type Stuk } from '../src/lib/begrippen';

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
console.log(`check:begrippen in orde (${BEGRIPPEN.length} begrippen)`);
```

`package.json`, in `scripts` na `check:leesvoorkeur` (let op de komma op de regel ervoor):

```json
"check:begrippen": "esbuild scripts/begrippen.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/begrippen.check.mjs --log-level=warning && node node_modules/.cache/begrippen.check.mjs"
```

- [ ] **Step 2: Draai de controle en zie hem falen**

Run: `npm run check:begrippen`
Expected: FAIL — esbuild: `Could not resolve "../src/lib/begrippen"`.

- [ ] **Step 3: Schrijf `src/lib/begrippen.ts`**

```ts
// De woordenlijst (spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): begrippen uit de Orthodoxe Kerk, met
// een korte en een uitgebreidere uitleg. Zonder React, zodat scripts/begrippen.check.ts het los kan controleren.
// De uitleggen zijn concepten (concept: true) tot de gebruiker ze per begrip goedkeurt.

export type Begrip = {
  /** Uniek, kleine letters en streepjes; ook het adres #woordenlijst/<id> */
  id: string;
  /** Zoals getoond: "Tropaar" */
  woord: string;
  /** Andere schrijfwijzen en verbuigingen die in teksten voorkomen; het woord zelf telt altijd mee */
  vormen: string[];
  /** Eén zin, voor de uitklap in een tekst */
  kort: string;
  /** Een paar alinea's, voor de woordenlijst */
  uitleg: string[];
  /** Id's van verwante begrippen */
  zie?: string[];
  /** true tot de gebruiker het begrip heeft goedgekeurd */
  concept: boolean;
};

/** Een stuk van een alinea: gewone tekst, of een herkend begrip (de tekst zoals hij er stond) */
export type Stuk = string | { tekst: string; id: string };

export const BEGRIPPEN: Begrip[] = [];

const normaal = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const sleutel = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

export type Herkenner = { re: RegExp | null; index: Map<string, string> };

/** Vormen → id, en één reguliere expressie met alle vormen (langste eerst, hele woorden, spaties = elke witruimte). */
export function maakHerkenner(lijst: Begrip[] = BEGRIPPEN): Herkenner {
  const index = new Map<string, string>();
  for (const b of lijst) for (const v of [b.woord, ...b.vormen]) if (v.trim()) index.set(sleutel(v), b.id);
  const vormen = [...index.keys()].sort((a, b) => b.length - a.length).map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
  const re = vormen.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${vormen.join('|')})(?![\\p{L}\\p{N}])`, 'giu') : null;
  return { re, index };
}

let standaard: Herkenner | null = null;

/** Per tekst de stukken. Een begrip alleen de eerste keer in de hele reeks (één venster of laag), en nooit `eigen`. */
export function markeer(teksten: string[], eigen?: string, h: Herkenner = (standaard ??= maakHerkenner())): Stuk[][] {
  const gezien = new Set<string>(eigen ? [eigen] : []);
  return teksten.map((t) => {
    const uit: Stuk[] = [];
    let pos = 0;
    if (h.re)
      for (const m of t.matchAll(h.re)) {
        const id = h.index.get(sleutel(m[0]));
        if (!id || gezien.has(id)) continue;
        gezien.add(id);
        if (m.index > pos) uit.push(t.slice(pos, m.index));
        uit.push({ tekst: m[0], id });
        pos = m.index + m[0].length;
      }
    if (pos < t.length) uit.push(t.slice(pos));
    return uit;
  });
}

const opWoord = (a: Begrip, b: Begrip) => a.woord.localeCompare(b.woord, 'nl');

/** Begrippen waarvan het woord of een vorm de zoektekst bevat (hoofdletters en accenten maken niet uit), alfabetisch. */
export function zoekBegrippen(zoek: string, lijst: Begrip[] = BEGRIPPEN): Begrip[] {
  const z = normaal(zoek);
  return lijst.filter((b) => !z || [b.woord, ...b.vormen].some((v) => normaal(v).includes(z))).sort(opWoord);
}

export const beginletter = (b: Begrip) => normaal(b.woord).charAt(0).toUpperCase();

/** De lijst per beginletter, in de volgorde van de lijst. */
export function perLetter(lijst: Begrip[]): [string, Begrip[]][] {
  const m = new Map<string, Begrip[]>();
  for (const b of lijst) m.set(beginletter(b), [...(m.get(beginletter(b)) ?? []), b]);
  return [...m];
}

export const begripVan = (id: string) => BEGRIPPEN.find((b) => b.id === id);

/** Fouten in een lijst begrippen; leeg = in orde. */
export function controleer(lijst: Begrip[]): string[] {
  const fouten: string[] = [];
  const ids = new Set<string>();
  const vormVan = new Map<string, string>();
  for (const b of lijst) {
    if (ids.has(b.id)) fouten.push(`${b.id}: dubbele id`);
    ids.add(b.id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.id)) fouten.push(`${b.id}: ongeldige id`);
    if (!b.woord.trim()) fouten.push(`${b.id}: geen woord`);
    if (!b.kort.trim()) fouten.push(`${b.id}: geen kort`);
    if (!b.uitleg.some((a) => a.trim())) fouten.push(`${b.id}: geen uitleg`);
    for (const v of new Set([b.woord, ...b.vormen].map(sleutel))) {
      const ander = vormVan.get(v);
      if (ander && ander !== b.id) fouten.push(`${b.id}: vorm "${v}" hoort ook bij ${ander}`);
      vormVan.set(v, b.id);
    }
  }
  for (const b of lijst)
    for (const z of b.zie ?? []) {
      if (z === b.id) fouten.push(`${b.id}: "zie" verwijst naar zichzelf`);
      else if (!ids.has(z)) fouten.push(`${b.id}: "zie" ${z} bestaat niet`);
    }
  return fouten;
}
```

- [ ] **Step 4: Draai de controle en zie hem slagen**

Run: `npm run check:begrippen`
Expected: `check:begrippen in orde (0 begrippen)`, exit 0.

- [ ] **Step 5: Typecheck en lint**

Run: `npx tsc -b && npx eslint src/lib/begrippen.ts scripts/begrippen.check.ts`
Expected: geen uitvoer, exit 0.

- [ ] **Step 6: Niet committen** (zie Global Constraints).

---

### Task 2: De begrippen (concepten)

**Files:**
- Modify: `src/lib/begrippen.ts` (`BEGRIPPEN` vullen)
- Modify: `scripts/begrippen.check.ts` (minimum aantal)

**Interfaces:**
- Consumes: `Begrip`, `BEGRIPPEN`, `controleer`, `markeer` uit Task 1.
- Produces: `BEGRIPPEN` met de 41 begrippen hieronder, alle `concept: true`.

- [ ] **Step 1: Verscherp de controle**

In `scripts/begrippen.check.ts`, direct na `assert.deepEqual(controleer(BEGRIPPEN), []);`:

```ts
assert.ok(BEGRIPPEN.length >= 40, `te weinig begrippen: ${BEGRIPPEN.length}`);
assert.ok(BEGRIPPEN.every((b) => b.concept), 'nieuwe begrippen zijn concepten tot de gebruiker ze goedkeurt');
assert.ok(BEGRIPPEN.every((b) => /[.!?]$/.test(b.kort.trim()) && b.kort.length <= 160), 'kort = één zin');
assert.ok(BEGRIPPEN.every((b) => !/\borthodox/.test([b.kort, ...b.uitleg].join(' '))), 'Orthodox met hoofdletter');
```

- [ ] **Step 2: Zie hem falen**

Run: `npm run check:begrippen`
Expected: FAIL — `te weinig begrippen: 0`.

- [ ] **Step 3: Vul `BEGRIPPEN`**

Schrijf per begrip een object in deze volgorde van groepen (elk met een commentaarregel als kop). Regels voor de tekst:
- `kort`: één zin, ≤ 160 tekens, eindigt op een punt; begrijpelijk zonder voorkennis.
- `uitleg`: 2–3 alinea's van 2–4 zinnen: wat het is, waar je het tegenkomt (in de kerk of in deze app), en waarom het zo is. Alleen wat algemeen Orthodox is; verschilt het gebruik per traditie, zeg dat ("in veel parochies …").
- `vormen`: alleen schrijfwijzen die echt in teksten voorkomen. **Geen** gangbare Nederlandse woorden of werkwoorden als vorm (dus niet `tonen`, `uren`, `deur`, `boek`, `feest`).
- `zie`: 1–3 verwante id's uit deze lijst.
- `concept: true`.

Twee uitgewerkte voorbeelden (letterlijk overnemen):

```ts
  {
    id: 'tropaar',
    woord: 'Tropaar',
    vormen: ['troparen', 'troparion', 'troparia'],
    kort: 'Een kort gezang dat de kern van een feest of de heilige van de dag bezingt.',
    uitleg: [
      'Het tropaar is een kort kerkelijk gezang dat in een paar regels samenvat waar een feest of de gedachtenis van een heilige over gaat. Elke dag, elk feest en veel heiligen hebben een eigen tropaar.',
      'Het tropaar klinkt in de Vespers, de Metten, de gebedsuren en de Goddelijke Liturgie, en wordt in een van de acht tonen gezongen. In deze app vind je het tropaar van het feest van de dag in het uitlegvenster.',
    ],
    zie: ['kontakion', 'toon'],
    concept: true,
  },
  {
    id: 'ikonostase',
    woord: 'Ikonostase',
    vormen: ['iconostase', 'ikonostasis', 'iconostasis'],
    kort: 'De wand met iconen tussen het schip van de kerk en het heiligdom met het altaar.',
    uitleg: [
      'De ikonostase is de wand met iconen die het schip, waar de gelovigen staan, scheidt van het heiligdom met de heilige tafel. Hij heeft drie deuren: in het midden de koninklijke deuren, aan weerszijden de diakendeuren.',
      'De iconen staan in een vaste orde: rechts van de koninklijke deuren Christus, links de Moeder Gods. De wand verbergt het heiligdom niet, maar toont wie daar aanwezig zijn: Christus en zijn heiligen.',
    ],
    zie: ['koninklijke-deuren', 'altaar', 'icoon'],
    concept: true,
  },
```

De volledige lijst (id · woord · vormen):

| Groep | id | woord | vormen |
|---|---|---|---|
| Kerkgebouw en voorwerpen | `ikonostase` | Ikonostase | iconostase, ikonostasis, iconostasis |
| | `koninklijke-deuren` | Koninklijke deuren | koninklijke deur |
| | `altaar` | Altaar | heilige tafel, altaartafel |
| | `narthex` | Narthex | voorportaal |
| | `icoon` | Icoon | iconen, ikoon, ikonen |
| | `lampada` | Lampada | lampade, olielampje |
| | `wierook` | Wierook | wierookvat, wierookoffer |
| | `epitrachelion` | Epitrachelion | epitrachilion, stola |
| | `antimension` | Antimension | antimins |
| Liturgie en mysteriën | `goddelijke-liturgie` | Goddelijke Liturgie | Heilige Liturgie, Liturgie |
| | `eucharistie` | Eucharistie | Heilige Communie, Communie |
| | `prosfora` | Prosfora | prosforen, prosphora |
| | `antidoron` | Antidoron | |
| | `proskomedie` | Proskomedie | proskomidie |
| | `epiklese` | Epiklese | epiclese |
| | `mysterie` | Mysterie | mysteriën, sacrament, sacramenten |
| | `biecht` | Biecht | mysterie van de boete |
| | `chrismatie` | Chrismatie | zalving met het myron, myron |
| Gebedsuren en boeken | `vespers` | Vespers | avonddienst |
| | `metten` | Metten | orthros |
| | `completen` | Completen | apodeipnon |
| | `gebedsuren` | Gebedsuren | Eerste Uur, Derde Uur, Zesde Uur, Negende Uur |
| | `psalter` | Psalter | psalterion |
| | `kathisma` | Kathisma | kathismata, kathisma's |
| | `hexapsalm` | Hexapsalm | zes psalmen |
| | `horologion` | Horologion | getijdenboek |
| Kerkjaar en vasten | `triodion` | Triodion | |
| | `pentekostarion` | Pentekostarion | |
| | `voorfeest` | Voorfeest | voorfeesten |
| | `nafeest` | Nafeest | nafeesten |
| | `apodosis` | Apodosis | afsluiting van het feest |
| | `twaalf-grote-feesten` | Twaalf grote feesten | grote feesten |
| | `zielenzaterdag` | Zielenzaterdag | zielenzaterdagen, zaterdag der zielen |
| | `vastenregel` | Vastenregel | vastenregels |
| | `theotokos` | Theotokos | Moeder Gods, Godbaarster |
| Gezangen | `tropaar` | Tropaar | troparen, troparion, troparia |
| | `kontakion` | Kontakion | kondak, kontakia |
| | `toon` | Toon | Octoechos, acht tonen |
| | `irmos` | Irmos | irmoi, hirmos |
| | `stichera` | Stichera | stichiron |
| | `prokeimenon` | Prokeimenon | prokimen, prokeimena |

Let op bij `toon`: de vormen zijn alleen "Toon", "Octoechos" en "acht tonen"; het losse werkwoord "tonen" is géén vorm (de controle in Task 1 bewaakt dat "toon" niet in "tonen" wordt herkend).

- [ ] **Step 4: Tel de treffers in de echte teksten**

Draai eenmalig (niet bewaren) een scan over de verklarende teksten, om onterechte treffers te vinden (Review Focus 1):

```bash
cat > node_modules/.cache/scan.ts <<'EOF'
import * as T from '../../src/lib/cyclusTeksten';
import { markeer } from '../../src/lib/begrippen';
const teksten: string[] = [];
const loop = (x: unknown) => { if (typeof x === 'string') teksten.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(loop); };
loop(T);
const tel = new Map<string, string[]>();
for (const r of markeer(teksten)) for (const s of r) if (typeof s !== 'string') tel.set(s.id, [...(tel.get(s.id) ?? []), s.tekst]);
for (const [id, v] of [...tel].sort()) console.log(id.padEnd(22), v.length, [...new Set(v)].join(' | '));
EOF
npx esbuild node_modules/.cache/scan.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/scan.mjs --log-level=warning && node node_modules/.cache/scan.mjs
```

Expected: per begrip het aantal treffers en de vormen. Bekijk elk begrip met treffers: is elke treffer echt dat begrip? Zo niet: haal die vorm weg en draai opnieuw. (`markeer` over alles samen telt elk begrip één keer; dat is genoeg om de vormen te zien. Voor een volledige telling: per tekst `markeer([t])`.)

- [ ] **Step 5: Zie de controle slagen**

Run: `npm run check:begrippen && npx tsc -b`
Expected: `check:begrippen in orde (41 begrippen)`, exit 0.

- [ ] **Step 6: Niet committen.**

---

### Task 3: Aantikbaar in uitlegteksten

**Files:**
- Create: `src/components/Begrippen.tsx`
- Create: `src/components/begrippen.css`
- Modify: `src/components/CycleSections.tsx:40-70` (`LiturgicalPopup`)
- Modify: `src/components/MobielLaag.tsx` (`PopupTekst`, rond regel 128)
- Modify: `src/components/Gebeden.tsx:320`
- Modify: `src/components/Zoeken.tsx:167`
- Modify: `src/components/donker.css` (onderaan)

**Interfaces:**
- Consumes: `markeer`, `begripVan`, `type Stuk` (Task 1); `PopupInhoud` uit `src/lib/cyclusTeksten.ts`; `useMobiel` uit `src/lib/desktop.ts`.
- Produces:
  - `useBegrippen(inhoud: PopupInhoud | null, aan?: boolean, eigen?: string): { tekst(sleutel: string, origineel: string): ReactNode; uitklap(sleutel: string): ReactNode }`
  - Sleutels: `p<i>` (alinea's), `s<si>p<i>` (sectie-alinea's), `s<si>i<i>` (lijstitems), `s<si>a<i>` (alinea's na de lijst).
  - `LiturgicalPopup` krijgt `begrippen?: boolean` (standaard `true`), `eigen?: string`, `na?: ReactNode` (onderaan het venster).

- [ ] **Step 1: Schrijf `src/components/Begrippen.tsx`**

```tsx
import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { begripVan, markeer, type Stuk } from '../lib/begrippen';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import './begrippen.css';

// Aantikbare begrippen in een uitlegtekst (spec woordenlijst): de eerste keer dat een begrip voorkomt is het woord een knop;
// een tik klapt de korte uitleg open direct onder de alinea (geen tweede venster). Alleen alinea's, lijstitems en alinea's na
// een lijst; nooit titel, koppen, citaat, noten of tabellen.

/** De teksten van een venster of laag in leesvolgorde, met een vaste sleutel per tekst. */
function tekstenVan(inhoud: PopupInhoud): [string, string][] {
  return [
    ...inhoud.paragraphs.map((t, i): [string, string] => [`p${i}`, t]),
    ...(inhoud.sections ?? []).flatMap((s, si) => [
      ...(s.paragraphs ?? []).map((t, i): [string, string] => [`s${si}p${i}`, t]),
      ...(s.items ?? []).map((t, i): [string, string] => [`s${si}i${i}`, t]),
      ...(s.after ?? []).map((t, i): [string, string] => [`s${si}a${i}`, t]),
    ]),
  ];
}

export function useBegrippen(inhoud: PopupInhoud | null, aan = true, eigen?: string) {
  // De open uitklap hoort bij één inhoud (herkend aan de titel): wisselt het venster van inhoud, dan is hij vanzelf dicht.
  // Niet aan de objectreferentie: sommige pagina's maken de inhoud bij elke render opnieuw.
  const [open, setOpen] = useState<{ van: string; sleutel: string; id: string } | null>(null);
  const stukken = useMemo(() => {
    if (!aan || !inhoud) return null;
    const lijst = tekstenVan(inhoud);
    const r = markeer(lijst.map(([, t]) => t), eigen);
    return new Map<string, Stuk[]>(lijst.map(([s], i) => [s, r[i]]));
  }, [inhoud, aan, eigen]);
  const isOpen = (sleutel: string, id: string) => !!inhoud && open?.van === inhoud.title && open.sleutel === sleutel && open.id === id;

  const tekst = (sleutel: string, origineel: string): ReactNode => {
    const s = stukken?.get(sleutel);
    if (!s || !inhoud) return origineel;
    return s.map((stuk, i) =>
      typeof stuk === 'string' ? (
        <Fragment key={i}>{stuk}</Fragment>
      ) : (
        <button
          key={i}
          type="button"
          className="bg-woord"
          aria-expanded={isOpen(sleutel, stuk.id)}
          aria-label={`${stuk.tekst}, uitleg tonen`}
          onClick={() => setOpen(isOpen(sleutel, stuk.id) ? null : { van: inhoud.title, sleutel, id: stuk.id })}
        >
          {stuk.tekst}
        </button>
      ),
    );
  };

  const uitklap = (sleutel: string): ReactNode => {
    if (!open || open.van !== inhoud?.title || open.sleutel !== sleutel) return null;
    const b = begripVan(open.id);
    if (!b) return null;
    return (
      <div className="bg-uitklap">
        <b>{b.woord}</b>
        {b.concept && <span className="bg-concept">Concept</span>} {b.kort}{' '}
        <a className="bg-meer" href={`#woordenlijst/${b.id}`}>
          Meer in de woordenlijst ›
        </a>
      </div>
    );
  };

  return { tekst, uitklap };
}
```

- [ ] **Step 2: Schrijf `src/components/begrippen.css`**

```css
/* Woordenlijst (spec 2026-12-07): aantikbare begrippen in uitlegteksten en de uitklap eronder. #top-voorvoegsel: de
   knop- en tekstopmaak van index.css en ontwerp.css zijn zeer specifiek. */
#top#top#top#top#top#top .bg-woord { display: inline; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; font: inherit; letter-spacing: inherit; color: inherit; text-align: inherit; text-transform: inherit; cursor: pointer; text-decoration: underline dotted rgba(166, 120, 40, .9); text-decoration-thickness: 1.5px; text-underline-offset: 3px; }
#top#top#top#top#top#top .bg-woord[aria-expanded="true"] { text-decoration-style: solid; }
#top#top#top#top#top#top .bg-woord:focus-visible { outline: 2px solid #b8862f; outline-offset: 2px; border-radius: 2px; }
#top#top#top#top#top#top .bg-uitklap { display: block; margin: -2px 0 14px; padding: 10px 12px; border-left: 2px solid #b8862f; border-radius: 0 6px 6px 0; background: rgba(184, 134, 47, .1); font-size: .92em; line-height: 1.45; text-align: left; }
#top#top#top#top#top#top .bg-uitklap b { margin-right: 6px; }
#top#top#top#top#top#top .bg-concept { margin-right: 6px; font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #8a5a10; }
#top#top#top#top#top#top .bg-meer { display: inline-block; margin-top: 4px; font-weight: 600; color: #7d5218; text-decoration: none; }
```

- [ ] **Step 3: Haak in `LiturgicalPopup` (`CycleSections.tsx`)**

Imports bovenaan erbij:

```tsx
import { Fragment, type ReactNode } from 'react';
import { useBegrippen } from './Begrippen';
import { useMobiel } from '../lib/desktop';
```

De functie (handtekening en begin) wordt — de hooks vóór de `return null`:

```tsx
export function LiturgicalPopup({ open, onClose, content, lezen = false, deel, begrippen = true, eigen, na }: { open: boolean; onClose: () => void; content: PopupContent | null; lezen?: boolean; deel?: Deel; begrippen?: boolean; eigen?: string; na?: ReactNode }) {
  // Begrippen aantikbaar (spec woordenlijst): alleen op mobiel en niet bij gebeden (begrippen={false})
  const mobiel = useMobiel();
  const b = useBegrippen(open ? content : null, begrippen && mobiel, eigen);
  if (!open || !content) return null;
```

In de weergave: vervang

```tsx
            {content.paragraphs.map((paragraph, index) => (
              <p key={`${content.title}-${index}`}>{paragraph}</p>
            ))}
```

door

```tsx
            {content.paragraphs.map((paragraph, index) => (
              <Fragment key={`${content.title}-${index}`}>
                <p>{b.tekst(`p${index}`, paragraph)}</p>
                {b.uitklap(`p${index}`)}
              </Fragment>
            ))}
```

en in de secties (`sectieIndex` = `si`):

```tsx
            {sectie.paragraphs?.map((paragraph, index) => (
              <Fragment key={index}>
                <p>{b.tekst(`s${sectieIndex}p${index}`, paragraph)}</p>
                {b.uitklap(`s${sectieIndex}p${index}`)}
              </Fragment>
            ))}
            {sectie.items && (
              <ul>
                {sectie.items.map((item, index) => (
                  <li key={index}>
                    {b.tekst(`s${sectieIndex}i${index}`, item)}
                    {b.uitklap(`s${sectieIndex}i${index}`)}
                  </li>
                ))}
              </ul>
            )}
            {sectie.after?.map((paragraph, index) => (
              <Fragment key={index}>
                <p>{b.tekst(`s${sectieIndex}a${index}`, paragraph)}</p>
                {b.uitklap(`s${sectieIndex}a${index}`)}
              </Fragment>
            ))}
```

Direct vóór de sluitende `</div>` van `exact-popup-reading`: `{na}`.

- [ ] **Step 4: Haak in `PopupTekst` (`MobielLaag.tsx`)**

Import erbij: `import { Fragment } from 'react';` (voeg `Fragment` toe aan de bestaande react-import) en `import { useBegrippen } from './Begrippen';`.

```tsx
export function PopupTekst({ inhoud }: { inhoud: PopupInhoud }) {
  const b = useBegrippen(inhoud);
  return (
    <>
      {inhoud.highlight && <blockquote className="am-lees-citaat">{inhoud.highlight}</blockquote>}
      {inhoud.paragraphs.map((p, i) => (
        <Fragment key={i}>
          <p>{b.tekst(`p${i}`, p)}</p>
          {b.uitklap(`p${i}`)}
        </Fragment>
      ))}
      {inhoud.sections?.map((s, i) => (
        <section key={i}>
          {s.heading && <h2>{s.heading}</h2>}
          {s.paragraphs?.map((p, j) => (
            <Fragment key={j}>
              <p>{b.tekst(`s${i}p${j}`, p)}</p>
              {b.uitklap(`s${i}p${j}`)}
            </Fragment>
          ))}
          {s.items && (
            <ul>
              {s.items.map((it, j) => (
                <li key={j}>
                  {b.tekst(`s${i}i${j}`, it)}
                  {b.uitklap(`s${i}i${j}`)}
                </li>
              ))}
            </ul>
          )}
          {s.after?.map((p, j) => (
            <Fragment key={j}>
              <p>{b.tekst(`s${i}a${j}`, p)}</p>
              {b.uitklap(`s${i}a${j}`)}
            </Fragment>
          ))}
```

De rest van `PopupTekst` (noot, tabel) blijft ongewijzigd.

- [ ] **Step 5: Gebeden uit; donkere modus**

`Gebeden.tsx:320`: voeg `begrippen={false}` toe aan `<LiturgicalPopup lezen …>`.
`Zoeken.tsx:167`: voeg toe `begrippen={!popup?.deel?.pad.startsWith('gebeden/')}`.

Onderaan `src/components/donker.css`:

```css
/* Woordenlijst: aantikbare begrippen en de uitklap */
html.donker #top#top#top#top#top#top#top#top#top#top#top#top .bg-woord { text-decoration-color: rgba(217, 181, 108, .85); }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top .bg-uitklap { border-left-color: #c9a052; background: rgba(217, 181, 108, .1); color: #e6dac2 !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top :is(.bg-concept, .bg-meer) { color: #d9b56c !important; }
```

- [ ] **Step 6: Controleer in de preview (375 px)**

Run: `npx tsc -b && npx eslint src/components/Begrippen.tsx src/components/CycleSections.tsx src/components/MobielLaag.tsx src/components/Gebeden.tsx src/components/Zoeken.tsx`
Expected: geen uitvoer.

Dan in de preview (`preview_start` `ot17-dev`, venster 375×812):
- `#etmaal`, open een dienstuitleg (laag met `PopupTekst`): een begrip (bv. "Vespers" of "tropaar") heeft een stippellijn; tik → uitklap onder de alinea met "Meer in de woordenlijst ›"; tik opnieuw → dicht. Expected: alleen de eerste keer per laag aantikbaar.
- Op Vandaag "Lees meer" bij "Liturgie van vandaag" (`LiturgicalPopup`): idem.
- **Review Focus 5:** `#gebeden`, open een gebed; `javascript_tool`: `document.querySelectorAll('[role=dialog] .bg-woord').length` → `0`. Zoeken: zoek een gebed, open het → ook `0`.
- **Review Focus 3:** open een uitklap in een venster, sluit het venster, open een ander venster → geen uitklap zichtbaar (`.bg-uitklap` → 0).
- Donker (`html.donker`): stippellijn en uitklap goed leesbaar.
- Desktop (preset desktop): een uitlegvenster heeft 0 `.bg-woord`.

- [ ] **Step 7: Niet committen.**

---

### Task 4: De pagina Woordenlijst onder Meer

**Files:**
- Create: `src/components/Woordenlijst.tsx`
- Modify: `src/components/begrippen.css` (paginaopmaak toevoegen)
- Modify: `src/components/donker.css` (onderaan)
- Modify: `src/App.tsx` (import, `PAGINAS`, `paginaUitHash`, `INHOUD`, `blad`)
- Modify: `src/components/BottomNav.tsx:18`
- Modify: `src/components/Meer.tsx` (regel toevoegen)

**Interfaces:**
- Consumes: `BEGRIPPEN`, `begripVan`, `zoekBegrippen`, `perLetter` (Task 1–2); `LiturgicalPopup` met `eigen` en `na` (Task 3); `Kop`, `Sierlijn` uit `MobielLaag.tsx`.
- Produces: pagina `#woordenlijst`, `#woordenlijst/<id>`.

- [ ] **Step 1: Schrijf `src/components/Woordenlijst.tsx`**

```tsx
import { useState, useSyncExternalStore } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { begripVan, perLetter, zoekBegrippen, type Begrip } from '../lib/begrippen';
import { LiturgicalPopup } from './CycleSections';
import { Kop, Sierlijn } from './MobielLaag';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './feesten-mobiel.css';
import './meer-mobiel.css';
import './begrippen.css';

// De woordenlijst (#woordenlijst, spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): onder Meer, alleen
// mobiel. Zoeken, A–Z en per begrip het uitlegvenster; #woordenlijst/<id> opent meteen dat begrip.

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOpenId = () => useSyncExternalStore(volgHash, () => decodeURIComponent(window.location.hash).match(/^#woordenlijst\/(.+)$/)?.[1] ?? '');

function ZieOok({ ids }: { ids: string[] }) {
  const lijst = ids.map(begripVan).filter((b): b is Begrip => !!b);
  if (!lijst.length) return null;
  return (
    <nav className="wl-zie" aria-label="Zie ook">
      <h3>Zie ook</h3>
      <ul>
        {lijst.map((b) => (
          <li key={b.id}>
            <a href={`#woordenlijst/${b.id}`}>{b.woord}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Woordenlijst() {
  const [zoek, setZoek] = useState('');
  const open = begripVan(useOpenId()) ?? null;
  const lijst = zoekBegrippen(zoek);
  const groepen = perLetter(lijst);
  const gezocht = zoek.trim();
  const naarLetter = (l: string) => document.getElementById(`wl-${l}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <section id="woordenlijst" className="am mm wl">
      <header className="mm-kop">
        <Kop terug="#meer" merk slim />
        <h1 className="em-titel">Woordenlijst</h1>
        <Sierlijn />
        <p className="am-onder">Begrippen uit de Orthodoxe Kerk</p>
      </header>
      <div className="mm-papier wl-papier">
        <label className="vg-hl-zoek fm-zoek">
          <Search aria-hidden="true" />
          <span className="sr-only">Zoek een begrip</span>
          <input type="search" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="Zoek een begrip…" autoComplete="off" />
          {zoek && (
            <button type="button" className="fm-wis" aria-label="Zoekopdracht wissen" onClick={() => setZoek('')}>
              <X aria-hidden="true" />
            </button>
          )}
        </label>
        <p className="sr-only" aria-live="polite">{gezocht ? `${lijst.length} ${lijst.length === 1 ? 'begrip' : 'begrippen'}` : ''}</p>
        {!gezocht && (
          <nav className="wl-az" aria-label="Spring naar letter">
            {groepen.map(([l]) => (
              <button key={l} type="button" onClick={() => naarLetter(l)}>
                {l}
              </button>
            ))}
          </nav>
        )}
        {lijst.length === 0 ? (
          <p className="wl-leeg">Geen begrip gevonden voor ‘{gezocht}’.</p>
        ) : (
          groepen.map(([l, bs]) => (
            <section key={l} aria-labelledby={`wl-${l}`}>
              <h2 id={`wl-${l}`} className="wl-letter">{l}</h2>
              <ul className="ov-lijst">
                {bs.map((b) => (
                  <li key={b.id}>
                    <a className="ov-rij is-zonder-beeld" href={`#woordenlijst/${b.id}`}>
                      <span className="ov-tekst">
                        <b>
                          {b.woord}
                          {b.concept && <span className="bg-concept wl-concept">Concept</span>}
                        </b>
                        <span>{b.kort}</span>
                      </span>
                      <ChevronRight className="ov-pijl" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
      <LiturgicalPopup
        lezen
        open={!!open}
        onClose={() => window.location.replace('#woordenlijst')}
        eigen={open?.id}
        content={
          open && {
            title: open.woord,
            eyebrow: open.concept ? 'Concept · Woordenlijst' : 'Woordenlijst',
            paragraphs: open.uitleg,
            sections: open.concept ? [{ note: 'Deze uitleg is een concept en wordt nog gecontroleerd.' }] : undefined,
          }
        }
        na={open?.zie?.length ? <ZieOok ids={open.zie} /> : null}
      />
    </section>
  );
}
```

- [ ] **Step 2: Paginaopmaak in `begrippen.css`**

```css
/* De pagina Woordenlijst (#woordenlijst) */
.wl-papier .fm-zoek { margin: 4px 0 8px; }
.wl-az { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin: 6px 0 4px; }
#top#top#top#top#top#top .wl-az button { min-width: 40px; min-height: 40px; padding: 0 6px; border: 1px solid rgba(185, 148, 85, .55); border-radius: 6px; background: rgba(255, 248, 232, .5); font-family: var(--font-titel); font-size: 15px; font-weight: 600; color: #7d5218; }
#top#top#top#top#top#top .wl-letter { margin: 16px 4px 2px; font-family: var(--font-titel); font-size: 15px; font-weight: 600; letter-spacing: .12em; color: #7d5218; scroll-margin-top: 16px; }
.wl-concept { margin-left: 8px; vertical-align: 1px; }
.wl-leeg { margin: 18px 4px; font-style: italic; text-align: center; }
.wl-zie { margin-top: 18px; padding-top: 12px; border-top: 1px solid rgba(185, 148, 85, .45); }
#top#top#top#top#top#top .wl-zie h3 { margin: 0 0 6px; font-family: var(--font-titel); font-size: 13px; letter-spacing: .12em; text-transform: uppercase; color: #7d5218; }
.wl-zie ul { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0; padding: 0; list-style: none; }
#top#top#top#top#top#top .wl-zie a { display: inline-flex; align-items: center; min-height: 44px; font-weight: 600; color: #7d5218; text-decoration: underline; text-underline-offset: 3px; }
```

Onderaan `donker.css`:

```css
/* Woordenlijst: pagina */
html.donker #top#top#top#top#top#top#top#top#top#top#top#top :is(.wl-letter, .wl-az button, .wl-zie h3, .wl-zie a) { color: #d9b56c !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top .wl-az button { border-color: rgba(201, 160, 82, .4); background: rgba(217, 181, 108, .08); }
```

- [ ] **Step 3: Routing in `App.tsx`**

- Import naast `Meer`: `import Woordenlijst from './components/Woordenlijst';`
- `PAGINAS`: voeg `'woordenlijst'` toe na `'boeken'`.
- `paginaUitHash`: `if ((id === 'meer' || id === 'cycli' || id === 'bidden' || id === 'boeken' || id === 'woordenlijst') && …)`.
- `INHOUD`: `woordenlijst: <Woordenlijst />,` na `boeken`.
- In `<main>`: `{blad('woordenlijst', INHOUD.woordenlijst)}` na `{blad('boeken', INHOUD.boeken)}`.

- [ ] **Step 4: Onderbalk en Meer**

`BottomNav.tsx:18`: `const MEER = ['meer', 'boeken', 'woordenlijst', 'instellingen', 'bronnen'];`

`Meer.tsx`, in `regels` tussen boeken en instellingen:

```tsx
    { id: 'woordenlijst', titel: 'Woordenlijst', onder: 'Begrippen uit de Orthodoxe Kerk' },
```

- [ ] **Step 5: Typecheck en lint**

Run: `npx tsc -b && npx eslint src/components/Woordenlijst.tsx src/App.tsx src/components/BottomNav.tsx src/components/Meer.tsx`
Expected: geen uitvoer.

- [ ] **Step 6: Bekijk in de preview (375×812, licht)**

`#meer`: regel "Woordenlijst" tussen Boeken en Instellingen; kaars blijft onderaan. Tik → `#woordenlijst`: kop met Terug, titel, zoekveld, A–Z, letters met begrippen, elk met "Concept". Onderbalk: Meer actief. Kop: staat de Terug-knop goed (niet over de titel)? Zo niet, voeg in `begrippen.css` `.wl .mm-kop { padding-top: … }` toe tot Terug en titel netjes onder elkaar staan, en noteer de waarde.

- [ ] **Step 7: Gedrag**

- Zoek "trop" → alleen Tropaar; zoek "xyz" → *Geen begrip gevonden voor ‘xyz’.*; wissen (×) → hele lijst. A–Z verdwijnt tijdens zoeken.
- Tik op een letter → scrolt naar die letter, het adres blijft `#woordenlijst`.
- Tik op Tropaar → venster: bovenregel *Concept · Woordenlijst*, alinea's, noot *Deze uitleg is een concept …*, "Zie ook: Kontakion, Toon". Het woord "tropaar" in de eigen uitleg is niet aantikbaar; "toon" wel.
- Tik in "Zie ook" op Kontakion → het venster toont Kontakion; Terug/sluiten → `#woordenlijst`, venster dicht.

- [ ] **Step 8: Randgevallen (Review Focus 3 en 4)**

- In het venster van Tropaar: open de uitklap van "toon", tik dan "Zie ook" → Kontakion: `document.querySelectorAll('.bg-uitklap').length` → `0`.
- Ga naar `#woordenlijst/bestaat-niet` → lijst zichtbaar, geen venster, geen fout in de console (`read_console_messages`, alleen fouten).
- Vanuit een uitleg elders (bv. Etmaal) "Meer in de woordenlijst ›" → de woordenlijst opent met dat begrip; het venster/de laag van daarvoor is dicht.
- Donker: pagina, letters, A–Z, venster leesbaar. `document.documentElement.scrollWidth` → `375`.
- Desktop (preset desktop): `#woordenlijst` toont niet de woordenlijst (zelfde gedrag als `#boeken`); Meer-regel n.v.t.

- [ ] **Step 9: Niet committen.**

---

### Task 5: Eindcontrole

**Files:** geen nieuwe.

- [ ] **Step 1: Alles draaien**

Run: `npm run build && npm run lint && for s in $(node -e "console.log(Object.keys(require('./package.json').scripts).filter(k=>k.startsWith('check:')).join(' '))"); do npm run -s $s >/dev/null 2>&1 && echo "$s ok" || echo "$s FAIL"; done`
Expected: build ok, lint zonder fouten, alle 19 checks `ok` (inclusief `check:begrippen`).

- [ ] **Step 2: Rondgang 375 px, licht en donker**

Vandaag, Kalender, Bidden, Ontdek, Meer: geen verschuiving t.o.v. vóór de wijziging behalve de nieuwe regel in Meer; `scrollWidth` 375 overal. Een gebedsuur (gebedsweg) en de Psalter: geen `.bg-woord`.

- [ ] **Step 3: Melden aan de gebruiker**

Kort, Nederlands: wat er staat, hoe goedkeuren werkt (begrip noemen → `concept: false`), en dat het niet gecommit is.
