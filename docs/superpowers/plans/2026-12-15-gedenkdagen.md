# Gedenkdagen van ontslapenen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Een optionele sterfdag bij ontslapenen, en op hun gedenkdagen (3e, 9e, 40e dag, jaardag) en op zielenzaterdagen een aangepaste Gedachtenis-rij op Vandaag.

**Architecture:** De berekening staat zonder React in `src/lib/gedachtenis.ts` (`gedenkdagenOp`, `gedenkTitel`), gecontroleerd door `scripts/gedachtenis.check.ts`. `Vandaag.tsx` geeft de titel en onderregel door aan `VandaagMobiel.tsx`; het formulier in `Gedachtenis.tsx` krijgt een datumveld.

**Tech Stack:** React 19, TypeScript, Vite; controles met `node:assert` via `npm run check:gedachtenis`.

**Spec:** `docs/superpowers/specs/2026-12-15-gedenkdagen-design.md`

## Global Constraints

- Sterfdag: `'JJJJ-MM-DD'`, burgerlijke datum, alleen bij lijst `ontslapenen`, niet in de toekomst.
- Sterfdag = dag 1: 3e = +2, 9e = +8, 40e = +39 dagen; jaardag elk jaar na het sterfjaar, 29-2 → 28-2 in een gewoon jaar.
- Zielenzaterdag = feest in `BEWEEGLIJKE_FEESTEN` met `kort: 'Zielenzaterdag'`, datum `orthodoxPascha(jaar) + offset`.
- Geen meldingen; `herinneringPlanning.ts` en de pushserver blijven ongewijzigd.
- Onderregel geslachtsneutraal: "Bid voor de zielenrust".
- Bestaande opgeslagen lijsten zonder `sterfdag` blijven werken.

## Review Focus

- Sterfdag vandaag zelf: geen gedenkdag (de 3e dag is pas over twee dagen); `gedenkdagenOp` geeft dan niets.
- Jaardag in het sterfjaar zelf telt niet; de eerste jaardag is precies een jaar later.
- Twee namen met een gedenkdag op dezelfde dag: één titel "Gedenkdag van A en B".
- Een sterfdag wissen bij bewerken: het veld verdwijnt uit de opslag.
- Levenden-formulier toont geen sterfdagveld, ook niet bij bewerken.

---

### Task 1: Berekening en opschonen

**Files:**
- Modify: `src/lib/gedachtenis.ts` (veld `sterfdag` in `Naam`, `schoonNamen`, nieuwe `gedenkdagenOp` en `gedenkTitel`)
- Test: `scripts/gedachtenis.check.ts`

**Interfaces:**
- Produces:
  - `type Gedenkdag = { soort: '3e' | '9e' | '40e' | 'jaardag'; naam: string } | { soort: 'zielenzaterdag' }`
  - `gedenkdagenOp(datum: Date, namen: Naam[]): Gedenkdag[]` (datum als UTC-middernacht, zoals `utc()`)
  - `gedenkTitel(g: Gedenkdag[]): { titel: string; onder: string } | null`

- [ ] **Step 1: Failing checks toevoegen** onderaan `scripts/gedachtenis.check.ts`:

```ts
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
// Zielenzaterdag: Pascha 2027 = 2 mei; vleesdervingszaterdag = Pascha - 57 = 6 maart 2027
assert.deepEqual(op(2027, 3, 6, [O('z', 'Anna')]), ['zielenzaterdag']);
assert.deepEqual(op(2027, 3, 6, []), []); // geen ontslapenen
assert.deepEqual(op(2027, 6, 19, [O('z', 'Anna')]), ['zielenzaterdag']); // Pascha + 48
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
```

En in de import bovenaan: `gedenkdagenOp, gedenkTitel` erbij, plus `import { utc } from '../src/lib/kalender';`.

- [ ] **Step 2: Draai `npm run check:gedachtenis`** — verwacht: fout, `gedenkdagenOp` bestaat niet.

- [ ] **Step 3: Implementeer** in `src/lib/gedachtenis.ts`:

```ts
import { BEWEEGLIJKE_FEESTEN } from './feesten';
import { addDays, orthodoxPascha, parseYmd, utc, ymd } from './kalender';

// in interface Naam:
  /** Sterfdag als 'JJJJ-MM-DD' (burgerlijke datum); alleen bij lijst 'ontslapenen' */
  sterfdag?: string;

// in schoonNamen, bij push:
const sterfdag = lijst === 'ontslapenen' ? geldigeSterfdag(o.sterfdag) : undefined;
uit.push({ id, lijst, groep, naam, notitie: tekst(o.notitie), ...(sterfdag ? { sterfdag } : {}) });

function geldigeSterfdag(x: unknown): string | undefined {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return;
  const d = parseYmd(x);
  if (ymd(d) !== x || d.getTime() > Date.now()) return;
  return x;
}

export type Gedenkdag = { soort: '3e' | '9e' | '40e' | 'jaardag'; naam: string } | { soort: 'zielenzaterdag' };

export function gedenkdagenOp(datum: Date, namen: Naam[]): Gedenkdag[] {
  const ontslapenen = namen.filter((n) => n.lijst === 'ontslapenen');
  const uit: Gedenkdag[] = [];
  const pascha = orthodoxPascha(datum.getUTCFullYear());
  if (ontslapenen.length && BEWEEGLIJKE_FEESTEN.some((f) => f.kort === 'Zielenzaterdag' && f.offset !== undefined && addDays(pascha, f.offset).getTime() === datum.getTime()))
    uit.push({ soort: 'zielenzaterdag' });
  for (const n of ontslapenen) {
    if (!n.sterfdag) continue;
    const s = parseYmd(n.sterfdag);
    const dag = ([['3e', 2], ['9e', 8], ['40e', 39]] as const).find(([, d]) => addDays(s, d).getTime() === datum.getTime());
    if (dag) uit.push({ soort: dag[0], naam: n.naam });
    else if (datum.getUTCFullYear() > s.getUTCFullYear() && jaardag(s, datum.getUTCFullYear()).getTime() === datum.getTime()) uit.push({ soort: 'jaardag', naam: n.naam });
  }
  return uit;
}

/** De sterfdag in een ander jaar; 29 februari valt in een gewoon jaar op 28 februari */
function jaardag(s: Date, jaar: number): Date {
  const m = s.getUTCMonth() + 1, d = s.getUTCDate();
  const r = utc(jaar, m, d);
  return r.getUTCMonth() + 1 === m ? r : utc(jaar, m, d - 1);
}

const SOORT = { '3e': '3e dag', '9e': '9e dag', '40e': '40e dag', jaardag: 'Jaardag' } as const;
export function gedenkTitel(g: Gedenkdag[]): { titel: string; onder: string } | null {
  const eigen = g.filter((x): x is Extract<Gedenkdag, { naam: string }> => 'naam' in x);
  const zielen = g.some((x) => x.soort === 'zielenzaterdag');
  if (!eigen.length) return zielen ? { titel: 'Zielenzaterdag', onder: 'Gedenk al je ontslapenen' } : null;
  const titel = eigen.length === 1 ? `${SOORT[eigen[0].soort]} van ${eigen[0].naam}` : `Gedenkdag van ${samenvoegen(eigen.map((x) => x.naam))}`;
  return { titel, onder: zielen ? 'Zielenzaterdag · bid voor de zielenrust' : 'Bid voor de zielenrust' };
}
```

- [ ] **Step 4: Draai `npm run check:gedachtenis` en `npx tsc --noEmit -p .`** — verwacht: geslaagd.

### Task 2: Sterfdagveld in Gedachtenis

**Files:**
- Modify: `src/components/Gedachtenis.tsx` (`NaamFormulier`, `Namen`)

**Interfaces:**
- Consumes: `Naam.sterfdag?: string`; `voegToe`/`wijzig` uit `gedachtenisOpslag.ts` (ongewijzigd; `wijzig(id, { sterfdag: undefined })` wist het veld via `schoonNamen`).

- [ ] **Step 1:** In `NaamFormulier` state `const [sterfdag, setSterfdag] = useState(naam?.sterfdag ?? '');`, en bij opslaan `sterfdag: lijst === 'ontslapenen' && sterfdag ? sterfdag : undefined` meegeven aan `wijzig` en `voegToe`; na toevoegen `setSterfdag('')`.
- [ ] **Step 2:** Na het notitieveld, alleen bij `lijst === 'ontslapenen'`:

```tsx
<label className="oh-veld">
  <span>Sterfdag (niet verplicht)</span>
  <input type="date" value={sterfdag} max={ymd(vandaag())} onChange={(e) => setSterfdag(e.target.value)} />
</label>
```

- [ ] **Step 3:** In `Namen` onder de naam: `{n.sterfdag && <span>† {formatLang(parseYmd(n.sterfdag))}</span>}` (formatLang geeft "3 november 2026"; controleer de vorm in `kalender.ts` en kies de functie die die vorm geeft).
- [ ] **Step 4:** `npx tsc --noEmit -p .` — geslaagd.

### Task 3: Gedachtenis-rij op Vandaag

**Files:**
- Modify: `src/components/Vandaag.tsx:136-138`, `src/components/VandaagMobiel.tsx:98-99, 245-252`

**Interfaces:**
- Consumes: `gedenkdagenOp`, `gedenkTitel` uit Task 1.
- Produces: prop `gedachtenis: { namen: string[]; zaterdag: boolean; gedenk: { titel: string; onder: string } | null }`.

- [ ] **Step 1:** In `Vandaag.tsx`: `const gedenk = gedenkTitel(gedenkdagenOp(parseYmd(dag.ymd), namen));` en `gedenk` in het object `gedachtenis`.
- [ ] **Step 2:** In `VandaagMobiel.tsx`: type uitbreiden; in de rij `href={gedachtenis.gedenk ? '#gedachtenis/ontslapenen' : '#gedachtenis'}`, titel `gedachtenis.gedenk?.titel ?? (zaterdag ? … : …)` en onderregel `gedachtenis.gedenk?.onder ?? <bestaande onderregel>`.
- [ ] **Step 3:** `npx tsc --noEmit -p .`; in de preview een ontslapene met sterfdag twee dagen geleden toevoegen; Vandaag toont "3e dag van …", tik opent het gebed voor de ontslapenen; licht en donker bekijken; de naam weer verwijderen.
