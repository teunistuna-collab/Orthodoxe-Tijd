# Communie en biecht Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Een pagina `#communie` onder Bidden met uitleg, leesvensters en een stap-voor-stap gebedsscherm voor de gebeden vóór en na de communie en het gewetensonderzoek, gevuld met door de gebruiker aangeleverde teksten.

**Architecture:** Gegevens en pure logica in `src/lib/communie.ts` (leeg tot de gebruiker teksten aanlevert; een check bewaakt de vorm). Het gebedsscherm van Gedachtenis wordt een gedeeld onderdeel `src/components/Gebedshoek.tsx`; Gedachtenis en de nieuwe pagina `src/components/Communie.tsx` gebruiken het. Routing via de hash zoals de andere mobiele pagina's.

**Tech Stack:** React 19 + TypeScript + Vite; controles met esbuild + `node:assert` (`npm run check:*`); geen nieuwe afhankelijkheden.

**Spec:** `docs/superpowers/specs/2026-12-08-communie-biecht-design.md`

## Global Constraints

- Alle teksten (uitleg, gebeden, gewetensonderzoek, bron) levert de gebruiker aan; letterlijk overnemen, niets verzinnen. Tot dan zijn `UITLEG`, `ONDERDELEN[].delen` leeg en `BRON` `null`.
- Een onderdeel zonder delen wordt niet getoond; de rij op Bidden staat er alleen als er minstens één tekst is.
- Alleen mobiel: op ≥768px geen pagina (zoals `gedachtenis` in `App.tsx`).
- Niets opslaan: geen localStorage, geen netwerk, niets aanvinken of noteren.
- Interfacetekst in het Nederlands. Geen emoji.
- CSS-specificiteit met `#top`-voorvoegsels zoals de rest; dark mode in `src/components/donker.css` (LF-regeleinden).
- Prettier alleen met `--single-quote --print-width 160`.
- **Niet committen** tot de gebruiker "commit en push" zegt. Commitstappen hieronder zijn daarom "geen commit".
- Gedachtenis moet na de refactor er precies hetzelfde uitzien en werken.

## Review Focus

1. Teksten met haakjes die géén aanwijzing zijn (bv. een bijbelverwijzing "(Ps 50)") worden ook klein en rood: bewust zo (spec: alles tussen haakjes), maar controleer dat de tekst zelf intact blijft — `splitsRubrieken` mag geen tekens verliezen. Test in Task 1.
2. Een adres naar een stap die niet bestaat (`#communie/voor/bid/99`, `#communie/geweten/bid/1`, `#communie/onbekend`) mag geen leeg of kapot scherm geven: leesvenster of pagina. Test in Task 1 (`leesAdres`).
3. Lange delen (een hele ode) moeten binnen de stap scrollen en de knoppen onderaan bereikbaar laten. Controle in de preview in Task 3.
4. Terugknop van de telefoon na Amen of × mag het gebed niet opnieuw openen. Controle in de preview in Task 2 (Gedachtenis) en Task 3 (Communie).
5. Windows-regeleinden (`\r\n`) in aangeleverde tekst mogen geen lege of dubbele regels geven. Test in Task 1 (`alineas`).

---

## File Structure

- Create `src/lib/communie.ts`: types, lege gegevens, `zichtbaar`, `heeftInhoud`, `splitsRubrieken`, `alineas`, `leesAdres`, `fouten`.
- Create `scripts/communie.check.ts`; modify `package.json` (script `check:communie`).
- Create `src/components/Gebedshoek.tsx`: het gedeelde gebedsscherm (uit `Gedachtenis.tsx` gehaald).
- Modify `src/components/Gedachtenis.tsx`: `Bidscherm` gebruikt `Gebedshoek`.
- Create `src/components/Communie.tsx` en `src/components/communie.css`.
- Modify `src/App.tsx`, `src/lib/navigatie.ts`, `src/components/Bidden.tsx`, `src/components/donker.css`.

---

### Task 1: Gegevens en logica (`src/lib/communie.ts`)

**Files:**
- Create: `src/lib/communie.ts`
- Create: `scripts/communie.check.ts`
- Modify: `package.json` (scripts)

**Interfaces:**
- Produces:
  - `type Kant = 'communie' | 'biecht'`
  - `type OnderdeelId = 'voor' | 'na' | 'geweten' | 'biecht-gebed'`
  - `interface Deel { titel: string; tekst: string }`
  - `interface Onderdeel { id: OnderdeelId; kant: Kant; titel: string; wanneer: string; bidbaar: boolean; delen: Deel[] }`
  - `const KANTEN: Kant[]`, `const KANT_TITEL: Record<Kant, string>`, `const UITLEG: Record<Kant, string[]>`, `const ONDERDELEN: Onderdeel[]`, `const BRON: string | null`
  - `zichtbaar(kant?: Kant, onderdelen?: Onderdeel[]): Onderdeel[]`
  - `heeftInhoud(onderdelen?: Onderdeel[], uitleg?: Record<Kant, string[]>): boolean`
  - `splitsRubrieken(regel: string): { tekst: string; rubriek: boolean }[]`
  - `alineas(tekst: string): string[][]` (alinea's, elk een lijst regels)
  - `leesAdres(hash: string, onderdelen?: Onderdeel[]): { onderdeel: Onderdeel; stap: number | null } | null`
  - `fouten(onderdelen?: Onderdeel[]): string[]`

- [ ] **Step 1: Write the failing check**

Create `scripts/communie.check.ts`:

```ts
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
```

Add to `package.json` `scripts` (after `check:gedachtenis`, mind the comma):

```json
"check:communie": "esbuild scripts/communie.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/communie.check.mjs --log-level=warning && node node_modules/.cache/communie.check.mjs"
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm run check:communie`
Expected: FAIL — esbuild cannot resolve `../src/lib/communie`.

- [ ] **Step 3: Write the implementation**

Create `src/lib/communie.ts`:

```ts
// Communie en biecht (#communie; spec docs/superpowers/specs/2026-12-08-communie-biecht-design.md). Alle teksten levert de
// gebruiker aan en worden letterlijk overgenomen; zolang een onderdeel geen delen heeft, wordt het niet getoond. Oosters
// Orthodox. Zonder React of browser, zodat scripts/communie.check.ts het los kan lezen.

export type Kant = 'communie' | 'biecht';
export type OnderdeelId = 'voor' | 'na' | 'geweten' | 'biecht-gebed';
export interface Deel {
  titel: string;
  tekst: string;
}
export interface Onderdeel {
  id: OnderdeelId;
  kant: Kant;
  titel: string;
  wanneer: string;
  /** false voor het gewetensonderzoek: alleen lezen, geen "Bid stap voor stap" */
  bidbaar: boolean;
  /** Elk gebed of elke ode is één deel (één stap); leeg = nog niet aangeleverd */
  delen: Deel[];
}

export const KANTEN: Kant[] = ['communie', 'biecht'];
export const KANT_TITEL: Record<Kant, string> = { communie: 'Communie', biecht: 'Biecht' };

/** De uitleg per kant, in alinea's; aangeleverd door de gebruiker */
export const UITLEG: Record<Kant, string[]> = { communie: [], biecht: [] };

/** De bron van de teksten, zodra de gebruiker die noemt */
export const BRON: string | null = null;

export const ONDERDELEN: Onderdeel[] = [
  { id: 'voor', kant: 'communie', titel: 'Gebeden vóór de communie', wanneer: 'De avond vóór en de ochtend van de communie', bidbaar: true, delen: [] },
  { id: 'na', kant: 'communie', titel: 'Dankgebeden na de communie', wanneer: 'Na de communie', bidbaar: true, delen: [] },
  { id: 'geweten', kant: 'biecht', titel: 'Gewetensonderzoek', wanneer: 'Ter voorbereiding op de biecht', bidbaar: false, delen: [] },
  { id: 'biecht-gebed', kant: 'biecht', titel: 'Gebed vóór de biecht', wanneer: 'Vóór de biecht', bidbaar: true, delen: [] },
];

export const zichtbaar = (kant?: Kant, onderdelen: Onderdeel[] = ONDERDELEN) =>
  onderdelen.filter((o) => o.delen.length > 0 && (!kant || o.kant === kant));

export const heeftInhoud = (onderdelen: Onderdeel[] = ONDERDELEN, uitleg: Record<Kant, string[]> = UITLEG) =>
  zichtbaar(undefined, onderdelen).length > 0 || KANTEN.some((k) => uitleg[k].length > 0);

/** Alles tussen haakjes is een aanwijzing ("(3x)", "(buiging)"): klein en rood, niet hardop. Geen teken gaat verloren. */
export function splitsRubrieken(regel: string): { tekst: string; rubriek: boolean }[] {
  return regel
    .split(/(\([^()]*\))/)
    .filter((d) => d !== '')
    .map((d) => ({ tekst: d, rubriek: /^\([^()]*\)$/.test(d) }));
}

/** Tekst in alinea's (gescheiden door een lege regel), elk een lijst regels; \r\n telt als \n */
export const alineas = (tekst: string): string[][] =>
  tekst
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((a) => a.split('\n').filter((r) => r.trim() !== ''))
    .filter((a) => a.length > 0);

/** #communie/<id> (leesvenster) of #communie/<id>/bid/<n> (stap n). Onbekend of zonder tekst: null; een stap die niet
 *  bestaat of een onderdeel dat niet bidbaar is: het leesvenster. */
export function leesAdres(hash: string, onderdelen: Onderdeel[] = ONDERDELEN): { onderdeel: Onderdeel; stap: number | null } | null {
  const m = hash.match(/^#communie\/([a-z-]+)(?:\/bid\/(\d+))?$/);
  if (!m) return null;
  const onderdeel = zichtbaar(undefined, onderdelen).find((o) => o.id === m[1]);
  if (!onderdeel) return null;
  const n = m[2] ? Number(m[2]) : null;
  const stap = n !== null && onderdeel.bidbaar && n >= 1 && n <= onderdeel.delen.length ? n : null;
  return { onderdeel, stap };
}

/** Vormfouten in de gegevens (voor de check): dubbele id, lege titel of wanneer, deel zonder titel of tekst */
export function fouten(onderdelen: Onderdeel[] = ONDERDELEN): string[] {
  const uit: string[] = [];
  const gezien = new Set<string>();
  for (const o of onderdelen) {
    if (gezien.has(o.id)) uit.push(`${o.id}: dubbele id`);
    gezien.add(o.id);
    if (!o.titel.trim()) uit.push(`${o.id}: zonder titel`);
    if (!o.wanneer.trim()) uit.push(`${o.id}: zonder wanneer`);
    o.delen.forEach((d, i) => {
      if (!d.titel.trim()) uit.push(`${o.id}: deel ${i + 1} zonder titel`);
      if (!d.tekst.trim()) uit.push(`${o.id}: deel ${i + 1} zonder tekst`);
    });
  }
  return uit;
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `npm run check:communie`
Expected: `communie: alle controles geslaagd`. Then `npx tsc -b` — Expected: no output.

- [ ] **Step 5: Geen commit** (de gebruiker beslist met "commit en push").

---

### Task 2: Gedeeld gebedsscherm (`Gebedshoek.tsx`) en Gedachtenis erop

**Files:**
- Create: `src/components/Gebedshoek.tsx`
- Modify: `src/components/Gedachtenis.tsx` (regels 144–238: `gewoneKlik`, `verder`, `sluit`, `Bidscherm`; imports)

**Interfaces:**
- Produces:
  - `verder(e: MouseEvent<HTMLAnchorElement>): void` — vervangt het adres door `href`.
  - `sluitNaar(terug: string): (e: MouseEvent<Element>) => void` — echte stap terug als het vorige adres `terug` is, anders `location.replace(terug)`.
  - `Gebedshoek(props: { context: string; label: string; stappen: ReactNode[]; stap: number; stapAdres: (n: number) => string; terug: string; terugLabel: string; kaars: boolean; steekAan: () => void })` — `stap` is 1-based; elke stap-node bevat zijn eigen `h1` (`tabIndex={-1}`).

- [ ] **Step 1: Leg het huidige gedrag van Gedachtenis vast (de "rode" toets)**

Start de preview (`preview_start` met de naam uit `.claude/launch.json`), mobiel 375×812, `#gedachtenis/levenden`. Noteer met `javascript_tool`:
`[document.querySelector('.gd-bid').className, document.querySelector('.gd-bid .gw-teller').innerText, getComputedStyle(document.querySelector('.gd-bid .gw-gebed')).fontSize, document.querySelectorAll('.gd-bid .gw-aa').length]`
Expected: `["am-laag gw gw-bid is-kort gd-bid", "1 van 4", "20px", 2]`. Maak ook een schermafbeelding van stap 1 en 3 als vergelijking.

- [ ] **Step 2: Schrijf `Gebedshoek.tsx`**

```tsx
import type { MouseEvent, ReactNode } from 'react';
import { useLeesvoorkeur, vergroot, verklein } from '../lib/leesvoorkeur';
import { useSchermAan } from '../lib/schermAan';
import { vorigeAdres } from '../lib/vorigAdres';
import { Laag } from './MobielLaag';
import './gebedsweg.css';
import './gedachtenis.css';

// Het gedeelde gebedsscherm (Gedachtenis, Communie en biecht): de gebedshoek van de gebruiker als achtergrond, op stap 1
// de kaarsen aansteken, per stap Verder met teller, A−/A+, × en op de laatste stap Amen. Zoals Bid kort.

// Gewone klik (geen nieuw tabblad): zelf afhandelen
const gewoneKlik = (e: MouseEvent<Element>) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault();
  return true;
};
/** Verder vervangt het adres, zodat het gebed één plek in de geschiedenis houdt */
export const verder = (e: MouseEvent<HTMLAnchorElement>) => {
  if (gewoneKlik(e)) window.location.replace(e.currentTarget.href);
};
/** Sluiten: kwam je van `terug`, dan een echte stap terug (de terugknop van de telefoon opent het niet opnieuw); anders vervangen */
export const sluitNaar = (terug: string) => (e: MouseEvent<Element>) => {
  if (!gewoneKlik(e)) return;
  if (vorigeAdres() === terug) window.history.back();
  else window.location.replace(terug);
};

export function Gebedshoek({ context, label, stappen, stap, stapAdres, terug, terugLabel, kaars, steekAan }: {
  context: string;
  label: string;
  stappen: ReactNode[];
  stap: number;
  stapAdres: (n: number) => string;
  terug: string;
  terugLabel: string;
  kaars: boolean;
  steekAan: () => void;
}) {
  useSchermAan(true);
  const lees = useLeesvoorkeur();
  const aantal = stappen.length;
  const laatste = stap === aantal;
  const sluit = sluitNaar(terug);
  return (
    <Laag className={`gw gw-bid is-kort gd-bid${kaars ? ' is-aan' : ''}`} label={`${label}, ${stap} van ${aantal}`}>
      <div className="am-kop">
        <a className="am-terug" href={terug} onClick={sluit} aria-label={terugLabel}>
          ×
        </a>
        <span className="gw-context">{context}</span>
        {/* Tekstgrootte zoals bij Bid kort (de leesvoorkeur, --lees-schaal) */}
        <div className="gw-bediening" role="group" aria-label="Leesweergave">
          <button type="button" className="gw-nachtknop gw-aa" onClick={verklein} disabled={lees.min} aria-label="Tekst verkleinen" title="Tekst verkleinen">
            A<sup>−</sup>
          </button>
          <button type="button" className="gw-nachtknop gw-aa" onClick={vergroot} disabled={lees.max} aria-label="Tekst vergroten" title="Tekst vergroten">
            A<sup>+</sup>
          </button>
        </div>
      </div>
      <div className="gw-vlak">{stappen[stap - 1]}</div>
      <div className="gw-voet">
        {/* Op het begin: de kaarsen in de gebedshoek aansteken (bij elk gebed opnieuw uit) */}
        {stap === 1 && !kaars && (
          <button type="button" className="gw-verder" onClick={steekAan}>
            Steek de kaarsen aan
          </button>
        )}
        {laatste ? (
          <a className="gw-verder" href={terug} onClick={sluit}>
            Amen
          </a>
        ) : (
          <a className="gw-verder" href={stapAdres(stap + 1)} onClick={verder}>
            Verder
          </a>
        )}
        <span className="gw-teller">
          {stap} van {aantal}
        </span>
      </div>
    </Laag>
  );
}
```

- [ ] **Step 3: Laat Gedachtenis `Gebedshoek` gebruiken**

In `src/components/Gedachtenis.tsx`:
- Verwijder `gewoneKlik`, `verder`, `sluit` en de inhoud van `Bidscherm` (regels 153–238); laat `type Bid`, `leesBid` en `STAPPEN` staan.
- Imports: verwijder `useLeesvoorkeur, vergroot, verklein`, `useSchermAan`, `vorigeAdres`, `Laag` (houd `Kop`, `Sierlijn`), en `type MouseEvent` als die nergens meer gebruikt wordt; voeg toe `import { Gebedshoek } from './Gebedshoek';`.
- Nieuwe `Bidscherm`:

```tsx
// Het gebedsscherm (Gebedshoek.tsx) in vier stappen, zoals Bid kort: het openingsgebed (aanbidding), het gebed met de
// namen, Waarlijk, het is waardig, het slotgebed. #gedachtenis/<lijst> is stap 1, daarna /2, /3 en /4.
function Bidscherm({ lijst, stap, namen, kaars, steekAan }: Bid & { namen: Naam[]; kaars: boolean; steekAan: () => void }) {
  return (
    <Gebedshoek
      context="Gedachtenis"
      label={`Gebed ${GEBEDEN[lijst].titel.toLowerCase()}`}
      terug="#gedachtenis"
      terugLabel="Stoppen en terug naar de gedachtenislijst"
      stap={stap}
      stapAdres={(n) => (n === 1 ? `#gedachtenis/${lijst}` : `#gedachtenis/${lijst}/${n}`)}
      kaars={kaars}
      steekAan={steekAan}
      stappen={[
        <Aanbidding key="1" />,
        <Fragment key="2">
          <h1 className="sr-only" tabIndex={-1}>
            {GEBEDEN[lijst].titel}
          </h1>
          <p className="gw-gebed">{vulGebed(lijst, namen)}</p>
        </Fragment>,
        <Fragment key="3">
          <h1 className="sr-only" tabIndex={-1}>
            Waarlijk, het is waardig
          </h1>
          <p className="gw-gebed gw-slot">
            {WAARLIJK.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </p>
        </Fragment>,
        <Slotgebed key="4" />,
      ]}
    />
  );
}
```

Voeg `Fragment` toe aan de React-import. `STAPPEN` blijft alleen nodig voor de regex in `leesBid` (`[234]`); laat de constante weg als ze ongebruikt raakt.

- [ ] **Step 4: Controleer dat Gedachtenis gelijk is gebleven**

Run: `npx tsc -b` — Expected: geen uitvoer.
Run: `npm run check:gedachtenis` — Expected: slaagt.
In de preview: dezelfde `javascript_tool`-meting als in Step 1 geeft dezelfde waarden. Klik door: "Steek de kaarsen aan" → klasse `is-aan`; Verder ×3 → `#gedachtenis/levenden/4`, knop "Amen"; Amen → `#gedachtenis`, focus op `a.ov-rij`; `history.back()` daarna opent het gebed niet opnieuw. Schermafbeeldingen stap 1 en 3 gelijk aan Step 1.

- [ ] **Step 5: Geen commit.**

---

### Task 3: Pagina, leesvenster en bedrading

**Files:**
- Create: `src/components/Communie.tsx`
- Create: `src/components/communie.css`
- Modify: `src/App.tsx:32,68,74,105,335`
- Modify: `src/lib/navigatie.ts:11`
- Modify: `src/components/Bidden.tsx:20-28`
- Modify: `src/components/donker.css` (einde, LF)

**Interfaces:**
- Consumes: alles uit Task 1 (`KANTEN`, `KANT_TITEL`, `UITLEG`, `BRON`, `zichtbaar`, `heeftInhoud`, `splitsRubrieken`, `alineas`, `leesAdres`, typen); uit Task 2 `Gebedshoek`, `sluitNaar`.
- Uit de bestaande code: `Kop`, `Sierlijn`, `LeesWeergave`, `PopupTekst` (`./MobielLaag`); `PopupTekst` verwacht `{ title: string; paragraphs: string[] }` (type `PopupInhoud` in `lib/cyclusTeksten.ts`).

- [ ] **Step 1: Schrijf `Communie.tsx`**

```tsx
import { Fragment, useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { BRON, KANTEN, KANT_TITEL, UITLEG, alineas, leesAdres, splitsRubrieken, zichtbaar, type Kant, type Onderdeel } from '../lib/communie';
import { Gebedshoek, sluitNaar } from './Gebedshoek';
import { Kop, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './meer-mobiel.css';
import './gebedsweg.css';
import './gedachtenis.css';
import './communie.css';

// Communie en biecht (#communie; spec docs/superpowers/specs/2026-12-08-communie-biecht-design.md): onder Bidden, alleen
// mobiel. Kies Communie of Biecht; daar de uitleg en de rijen naar de leesvensters (#communie/<id>). Een gebed kun je
// ook stap voor stap bidden in de gebedshoek (#communie/<id>/bid/<n>). Alle teksten zijn aangeleverd door de gebruiker.

/** Tekst letterlijk, in alinea's en regels; aanwijzingen tussen haakjes klein en rood (gw-rubriek) */
function GebedTekst({ tekst, className }: { tekst: string; className?: string }) {
  return (
    <>
      {alineas(tekst).map((regels, i) => (
        <p key={i} className={className}>
          {regels.map((regel, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {splitsRubrieken(regel).map((d, k) =>
                d.rubriek ? (
                  <span key={k} className="gw-rubriek">
                    {d.tekst}
                  </span>
                ) : (
                  <Fragment key={k}>{d.tekst}</Fragment>
                ),
              )}
            </Fragment>
          ))}
        </p>
      ))}
    </>
  );
}

const Bron = () => (BRON ? <p className="cm-bron">Bron: {BRON}</p> : null);

// Het leesvenster: titel, wanneer, de delen onder elkaar. Sluiten (× of Escape) met een echte stap terug als je van de
// pagina kwam: de Kop is een gewone link, dus een klik daarop vangen we af.
function Leesvenster({ o }: { o: Onderdeel }) {
  useEffect(() => {
    const sluit = sluitNaar('#communie');
    const opKlik = (e: globalThis.MouseEvent) => {
      if ((e.target as Element | null)?.closest('.cm-lees .am-kop .am-terug')) sluit(e as unknown as Parameters<typeof sluit>[0]);
    };
    document.addEventListener('click', opKlik, true);
    return () => document.removeEventListener('click', opKlik, true);
  }, []);
  return (
    <LeesWeergave titel={o.titel} ondertitel={o.wanneer} terug="#communie" deelPad={`communie/${o.id}`} className="cm-lees" slim>
      {o.bidbaar && (
        <p className="cm-bid">
          <a className="oh-knop cm-bidknop" href={`#communie/${o.id}/bid/1`}>
            Bid stap voor stap
          </a>
        </p>
      )}
      {o.delen.map((d, i) => (
        <section key={i} className="cm-deel">
          <h2>{d.titel}</h2>
          <GebedTekst tekst={d.tekst} />
        </section>
      ))}
      <Bron />
    </LeesWeergave>
  );
}

const lees = () => leesAdres(decodeURIComponent(window.location.hash));

export default function Communie() {
  const [kant, setKant] = useState<Kant>('communie');
  const [adres, setAdres] = useState(lees);
  const [kaars, setKaars] = useState(false);
  useEffect(() => {
    const opAdres = () => setAdres(lees());
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, []);
  // Na het bidden: kaarsen weer uit en de focus op "Bid stap voor stap" (de knop die het opende bestaat na Verder niet meer)
  const bidden = adres?.stap != null;
  const wasBidden = useRef(false);
  useEffect(() => {
    if (bidden) wasBidden.current = true;
    else if (wasBidden.current) {
      wasBidden.current = false;
      setKaars(false);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.cm-lees .cm-bidknop')?.focus({ preventScroll: true }));
    }
  }, [bidden]);
  // Open je een onderdeel rechtstreeks, dan staat de juiste kant al gekozen
  useEffect(() => {
    if (adres) setKant(adres.onderdeel.kant);
  }, [adres]);

  const rijen = zichtbaar(kant);
  const uitleg = UITLEG[kant];
  return (
    <section id="communie" className="am mm cm">
      <header className="em-banner vg-ontdek-banner">
        <img src="/images/bidden/banner-800.webp" alt="" width={800} height={737} decoding="async" />
        <Kop terug="#bidden" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Communie en biecht</h1>
          <Sierlijn />
          <p className="am-onder">Voorbereiding en dankgebeden</p>
        </div>
      </header>
      <div className="mm-papier cm-papier">
        <div className="gd-lijstkeuze" role="group" aria-label="Onderwerp">
          {KANTEN.map((k) => (
            <button key={k} type="button" aria-pressed={kant === k} onClick={() => setKant(k)}>
              {KANT_TITEL[k]}
            </button>
          ))}
        </div>
        <h2 className="sr-only">{KANT_TITEL[kant]}</h2>
        {uitleg.length > 0 && (
          <div className="cm-uitleg">
            <PopupTekst inhoud={{ title: KANT_TITEL[kant], paragraphs: uitleg }} />
          </div>
        )}
        {rijen.length > 0 && (
          <ul className="ov-lijst cm-rijen">
            {rijen.map((o) => (
              <li key={o.id}>
                <a className="ov-rij is-zonder-beeld" href={`#communie/${o.id}`}>
                  <span className="ov-tekst">
                    <b>{o.titel}</b>
                    <span>{o.wanneer}</span>
                  </span>
                  <ChevronRight className="ov-pijl" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
        {!uitleg.length && !rijen.length && <p className="cm-leeg">De teksten worden binnenkort toegevoegd.</p>}
        <Bron />
      </div>
      {adres && <Leesvenster key={adres.onderdeel.id} o={adres.onderdeel} />}
      {adres?.stap != null && adres.onderdeel.bidbaar && (
        <Gebedshoek
          key={adres.stap}
          context={KANT_TITEL[adres.onderdeel.kant]}
          label={adres.onderdeel.titel}
          terug={`#communie/${adres.onderdeel.id}`}
          terugLabel={`Stoppen en terug naar ${adres.onderdeel.titel.toLowerCase()}`}
          stap={adres.stap}
          stapAdres={(n) => `#communie/${adres.onderdeel.id}/bid/${n}`}
          kaars={kaars}
          steekAan={() => setKaars(true)}
          stappen={adres.onderdeel.delen.map((d, i) => (
            <Fragment key={i}>
              <h1 className="gw-titel" tabIndex={-1}>
                {d.titel}
              </h1>
              <Sierlijn />
              <GebedTekst tekst={d.tekst} className="gw-gebed" />
            </Fragment>
          ))}
        />
      )}
    </section>
  );
}
```

- [ ] **Step 2: Schrijf `communie.css`**

```css
/* Communie en biecht (#communie, spec 2026-12-08). Lijstkeuze, rijen en gebedsscherm komen uit gedachtenis.css,
   meer-mobiel.css en Gebedshoek; hier alleen wat eigen is. */
.cm-papier { text-align: left; }
.cm-uitleg { margin: 14px 4px 6px; font-family: var(--font-lees); font-size: 17px; line-height: 1.55; color: var(--inkt); }
.cm-uitleg p { margin: 0 0 10px; }
.cm-rijen { margin: 8px 0 0; }
.cm-leeg, .cm-bron { margin: 22px 4px 0; font-family: var(--font-lees); font-size: 15px; font-style: italic; line-height: 1.45; color: #6a5a48; }
.cm-bid { margin: 4px 0 18px; text-align: center; }
#top#top#top#top#top#top#top#top#top .cm-bidknop { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; text-decoration: none; }
.cm-deel h2 { margin: 22px 0 8px; font-family: var(--font-lees); font-size: 20px; font-weight: 600; text-align: center; color: #4b2d20; }
.cm-deel p { margin: 0 0 12px; }
```

(De gebedstekst in het gebedsscherm is al gecentreerd via `.gd-bid .gw-gebed` in `gedachtenis.css`.)

- [ ] **Step 3: Bedrading**

`src/App.tsx`:
- regel 32: na `import Gedachtenis from './components/Gedachtenis';` → `import Communie from './components/Communie';`
- regel 68: voeg `'communie'` toe aan het eind van `PAGINAS`.
- regel 74: voeg `|| id === 'communie'` toe aan de lijst alleen-mobiel.
- regel 105: na `gedachtenis: <Gedachtenis />,` → `communie: <Communie />,`
- regel 335: na `{blad('gedachtenis', INHOUD.gedachtenis)}` → `{blad('communie', INHOUD.communie)}`

`src/lib/navigatie.ts:11`: `export const BIDDEN_PAGINAS = ['bidden', 'gebeden', 'psalmen', 'gedachtenis', 'communie'];`

`src/components/Bidden.tsx`: import `heeftInhoud` uit `'../lib/communie'`; in `REGELS` direct na de Gedachtenis-rij:

```ts
  // Communie en biecht pas zodra er een aangeleverde tekst is (lib/communie.ts)
  ...(heeftInhoud() ? [{ href: '#communie', titel: 'Communie en biecht', onder: 'Voorbereiding en dankgebeden', beeld: '/images/bidden/banner-800.webp', positie: '50% 40%' }] : []),
```

`src/components/donker.css` (aan het eind, LF):

```css

/* Communie en biecht */
html.donker #top#top#top#top#top#top#top#top#top#top#top#top :is(.cm-uitleg, .cm-deel p) { color: #e8dcc2 !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top :is(.cm-leeg, .cm-bron, .cm-deel h2) { color: #cdbd9c !important; }
```

- [ ] **Step 4: Controleer zonder teksten (de echte toestand)**

Run: `npx tsc -b` — Expected: geen uitvoer. Run alle checks:
`$s = (Get-Content package.json | ConvertFrom-Json).scripts.PSObject.Properties.Name | Where-Object { $_ -like 'check:*' }; foreach ($n in $s) { npm run -s $n *> $null; "$n $LASTEXITCODE" }` — Expected: elke regel eindigt op `0`.
Preview mobiel: `#bidden` heeft géén rij "Communie en biecht"; `#communie` toont banner, twee knoppen, en bij beide kanten "De teksten worden binnenkort toegevoegd."; `#communie/voor` en `#communie/voor/bid/1` tonen alleen de pagina (geen laag); console zonder fouten.

- [ ] **Step 5: Controleer met tijdelijke proeftekst (daarna terugdraaien)**

Zet tijdelijk in `src/lib/communie.ts`: `UITLEG.communie = ['Proefuitleg.']` en bij `voor` `delen: [{ titel: 'Proefdeel een', tekst: 'Regel een (3x)\nRegel twee\n\nTweede alinea.' }, { titel: 'Proefdeel twee', tekst: <een lange proeftekst van 60 regels "Proefregel n."> }]`, en bij `geweten` één proefdeel. (Proeftekst, geen gebed.) Controleer in de preview:
- `#bidden` heeft de rij; `#communie` toont de uitleg, twee rijen bij Communie, één bij Biecht.
- Rij → leesvenster met titel, wanneer, "Bid stap voor stap", twee delen met kop; "(3x)" klein en rood; Aa werkt; × → terug naar `#communie` en `history.back()` opent het leesvenster niet opnieuw; Escape sluit ook.
- Gewetensonderzoek: geen "Bid stap voor stap"; `#communie/geweten/bid/1` toont alleen het leesvenster.
- "Bid stap voor stap" → gebedshoek "1 van 2", kaarsen aansteken, Verder → "2 van 2"; het lange deel scrollt binnen het scherm en Amen blijft bereikbaar; Amen → leesvenster, focus op "Bid stap voor stap", kaarsen weer uit bij opnieuw openen; `history.back()` opent het gebed niet opnieuw.
- Donkere modus: uitleg, delen en bron leesbaar.
- Gedachtenis werkt nog (Task 2, Step 4 snel herhalen).
Draai de proeftekst daarna volledig terug (`git diff src/lib/communie.ts` toont dan alleen het oorspronkelijke bestand t.o.v. Task 1) en herhaal Step 4.

- [ ] **Step 6: Geen commit.**

---

### Task 4: Afronden

**Files:**
- Modify: `docs/superpowers/specs/2026-12-08-communie-biecht-design.md` (alleen als de bouw afwijkt; anders niets)

- [ ] **Step 1:** Vergelijk de spec met het resultaat; leg elke afwijking vast in de spec (bijvoorbeeld de klasse `gd-lijstkeuze` die hergebruikt wordt).
- [ ] **Step 2:** `npx tsc -b` en alle `check:*` nogmaals — Expected: alles slaagt.
- [ ] **Step 3:** Meld de gebruiker welke teksten nodig zijn (uitleg Communie, uitleg Biecht, gebeden vóór, dankgebeden na, gewetensonderzoek, eventueel gebed vóór de biecht, de bron) en in welke vorm (txt/docx met een kopje per deel).
- [ ] **Step 4: Geen commit** tot "commit en push"; dan alleen de bestanden uit dit plan stagen (niet `Woordenlijst.tsx`, `begrippen.css`, `ontwerp.css` of mappen als `.agents/`; de losse wijziging in `vandaag-mobiel.css` — lamp zonder ivoor vlak — alleen als de gebruiker die mee wil).
