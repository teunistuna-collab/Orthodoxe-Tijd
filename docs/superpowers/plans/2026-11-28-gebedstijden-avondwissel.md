# Eigen gebedstijden en de liturgische dag vanaf de vespers — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eigen tijden per gebedsuur (ook voor herinneringen en de avondwissel), "Derde en zesde uur samen", en vanaf de vesperstijd de liturgische onderdelen van de volgende dag op Vandaag en in de gebedsweg.

**Architecture:** Eén nieuwe module `src/lib/gebedstijden.ts` met pure functies (`dienstOp`, `liturgischeDatum`, `schoonGebedstijden`) en een kleine store (patroon van `src/lib/leesvoorkeur.ts`). Componenten gebruiken de hooks `useDienstNu()` en `useLiturgischeDatum()`. De herinneringen krijgen de tijden mee in hun voorkeuren, zodat app en meldingenserver hetzelfde rekenen.

**Tech Stack:** React 19 + TypeScript + Vite; checks met `esbuild` + `node:assert` (`npm run check:*`).

**Spec:** `docs/superpowers/specs/2026-11-28-gebedstijden-avondwissel-design.md`

## Global Constraints

- Standaardtijden: Vespers 18:00, Completen 21:00, Middernachtdienst 00:00, Metten 03:00, Eerste Uur 06:00, Derde Uur 09:00, Zesde Uur 12:00, Negende Uur 15:00 (titels zoals in `serviceConfig`).
- Opslag: `localStorage`, sleutel `gebedstijden`; ongeldige waarden vallen terug op de standaard; vespers alleen tussen 12:00 en 23:59.
- Tijdformaat intern `HH:MM` (24 uur); in de tekst `18.00 uur`.
- De datum bovenaan Vandaag, de Kalender, de dagvensters en het vasten blijven bij de gewone (burgerlijke) datum.
- Label bij afwijking: `Vanaf de vespers: <weekdag> <dag> <maand>`; gebedsweg-blok: `De Kerk vanaf de vespers`.
- Werk in `ot17/` op `main`; commit-berichten eindigen met `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Een tijd na middernacht of vóór de vroegste dienst (bijv. Middernacht op 01:00, nu 00:30): het actuele uur is dan de laatste dienst van de avond ervoor, geen fout (Task 1, test `dienstOp 00.30`).
- Vespers op een onlogische tijd (09:00) gekozen: de standaard 18:00 geldt, de dag springt niet om 9 uur 's ochtends (Task 1, test `vespers te vroeg`).
- Jaarwisseling: 31 december na de vespers is liturgisch 1 januari; het rooster van het nieuwe kerkjaar moet dan geladen zijn (Task 1, test `31-12`; Task 4, stap preview).
- Samennemen aan en een herinnering voor het Zesde uur stond aan: geen dubbele melding om 12.00 uur (Task 2, test).
- Instellingen wijzigen terwijl Vandaag open is: het actuele uur en de liturgische dag passen zich direct aan, zonder herladen (Task 3, stap preview).

---

### Task 1: Gebedstijden: rekenen en opslaan

**Files:**
- Create: `src/lib/gebedstijden.ts`
- Create: `scripts/gebedstijden.check.ts`
- Modify: `package.json` (script `check:gebedstijden`)

**Interfaces:**
- Produces:
  - `type Gebedstijden = { tijden: Record<string, string>; derdeZesdeSamen: boolean }`
  - `STANDAARD_GEBEDSTIJDEN: Gebedstijden`
  - `schoonGebedstijden(v: unknown): Gebedstijden`
  - `tijdVan(titel: string, g: Gebedstijden): string` (`HH:MM`)
  - `dienstOp(nu: Date, g: Gebedstijden): ServiceMapping`
  - `liturgischeDatum(nu: Date, g: Gebedstijden): Date` (UTC-middernacht, zoals `utc()` in `lib/kalender.ts`)
  - store: `huidigeGebedstijden()`, `useGebedstijden()`, `zetTijd(titel, tijd)`, `zetSamen(aan)`, `herstelTijden()`
  - hooks: `useDienstNu(): ServiceMapping`, `useLiturgischeDatum(): Date`

- [ ] **Step 1: Write the failing test** — `scripts/gebedstijden.check.ts`:

```ts
// Controle van de gebedstijden (lib/gebedstijden.ts). Draaien: npm run check:gebedstijden
import assert from 'node:assert/strict';
import { STANDAARD_GEBEDSTIJDEN as S, dienstOp, liturgischeDatum, schoonGebedstijden, tijdVan } from '../src/lib/gebedstijden';
import { ymd } from '../src/lib/kalender';

const op = (u: number, m: number) => new Date(2026, 10, 28, u, m); // zaterdag 28 november 2026, lokale tijd
const titel = (d: { title: string }) => d.title;

// Standaardtijden
assert.equal(titel(dienstOp(op(17, 59), S)), 'Negende Uur');
assert.equal(titel(dienstOp(op(18, 0), S)), 'Vespers');
assert.equal(titel(dienstOp(op(2, 30), S)), 'Middernachtdienst');
// Eigen tijden: vespers om 20.00, om 19.00 nog het Negende uur
const laat = schoonGebedstijden({ tijden: { Vespers: '20:00' } });
assert.equal(tijdVan('Vespers', laat), '20:00');
assert.equal(titel(dienstOp(op(19, 0), laat)), 'Negende Uur');
// dienstOp 00.30: Middernacht op 01.00, dan nog de Completen van de avond ervoor
assert.equal(titel(dienstOp(op(0, 30), schoonGebedstijden({ tijden: { Middernachtdienst: '01:00' } }))), 'Completen');
// Samennemen: om 12.30 het Derde uur
assert.equal(titel(dienstOp(op(12, 30), schoonGebedstijden({ derdeZesdeSamen: true }))), 'Derde Uur');
// Ongeldige invoer valt terug op de standaard; vespers te vroeg: standaard
const raar = schoonGebedstijden({ tijden: { Vespers: '9:00', Metten: '25:00', Onbekend: '10:00' }, derdeZesdeSamen: 'ja' });
assert.deepEqual(raar, S);
assert.equal(tijdVan('Vespers', schoonGebedstijden({ tijden: { Vespers: '09:00' } })), '18:00');
// Liturgische datum
assert.equal(ymd(liturgischeDatum(op(17, 59), S)), '2026-11-28');
assert.equal(ymd(liturgischeDatum(op(18, 0), S)), '2026-11-29');
assert.equal(ymd(liturgischeDatum(op(19, 30), laat)), '2026-11-28');
assert.equal(ymd(liturgischeDatum(new Date(2026, 11, 31, 18, 0), S)), '2027-01-01');

console.log('gebedstijden: alle controles geslaagd');
```

`package.json`, bij `scripts`:

```json
"check:gebedstijden": "esbuild scripts/gebedstijden.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/gebedstijden.check.mjs --log-level=warning && node node_modules/.cache/gebedstijden.check.mjs",
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run -s check:gebedstijden`
Expected: FAIL (`Could not resolve "../src/lib/gebedstijden"`)

- [ ] **Step 3: Write the implementation** — `src/lib/gebedstijden.ts`:

```ts
import { useEffect, useState, useSyncExternalStore } from 'react';
import { serviceConfig, type ServiceMapping } from './etmaal';
import { utc } from './kalender';

// Eigen gebedstijden (spec: docs/superpowers/specs/2026-11-28-gebedstijden-avondwissel-design.md): per dienst een tijd,
// "Derde en zesde uur samen", en de liturgische dag die bij de vespers begint. Pure rekenfuncties (scripts/
// gebedstijden.check.ts) en een kleine store op het toestel (patroon van lib/leesvoorkeur.ts).

export interface Gebedstijden {
  /** Eigen tijd per dienst (titel uit serviceConfig → "HH:MM"); ontbreekt een dienst, dan de standaard */
  tijden: Record<string, string>;
  derdeZesdeSamen: boolean;
}
export const STANDAARD_GEBEDSTIJDEN: Gebedstijden = { tijden: {}, derdeZesdeSamen: false };

const TIJD = /^([01]\d|2[0-3]):[0-5]\d$/;
const TITELS = new Set(serviceConfig.map((s) => s.title));
const minuten = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const vespersGeldig = (t: string) => minuten(t) >= 12 * 60;

/** Voorkeuren uit opslag (onbetrouwbaar): alleen bekende diensten met een geldige tijd; vespers alleen 12:00–23:59. */
export function schoonGebedstijden(v: unknown): Gebedstijden {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  const ruw = o.tijden && typeof o.tijden === 'object' ? (o.tijden as Record<string, unknown>) : {};
  const tijden: Record<string, string> = {};
  for (const [k, t] of Object.entries(ruw)) {
    if (!TITELS.has(k) || typeof t !== 'string' || !TIJD.test(t)) continue;
    if (k === 'Vespers' && !vespersGeldig(t)) continue;
    tijden[k] = t;
  }
  return { tijden, derdeZesdeSamen: o.derdeZesdeSamen === true };
}

export const tijdVan = (titel: string, g: Gebedstijden) => g.tijden[titel] ?? serviceConfig.find((s) => s.title === titel)?.time ?? '00:00';

/** De dienst die nu aan de beurt is: de laatste begintijd vóór of op nu; vóór de vroegste tijd de laatste van de avond
 *  ervoor. Bij samennemen geldt het Derde uur ook in de tijd van het Zesde uur. */
export function dienstOp(nu: Date, g: Gebedstijden): ServiceMapping {
  const m = nu.getHours() * 60 + nu.getMinutes();
  const met = serviceConfig.map((d) => ({ d, t: minuten(tijdVan(d.title, g)) })).sort((a, b) => b.t - a.t);
  const d = (met.find((x) => x.t <= m) ?? met[0]).d;
  return g.derdeZesdeSamen && d.title === 'Zesde Uur' ? serviceConfig.find((s) => s.title === 'Derde Uur')! : d;
}

/** De liturgische dag: de gewone datum, of vanaf de vesperstijd de volgende dag (als UTC-middernacht). */
export function liturgischeDatum(nu: Date, g: Gebedstijden): Date {
  const dag = utc(nu.getFullYear(), nu.getMonth() + 1, nu.getDate());
  const na = nu.getHours() * 60 + nu.getMinutes() >= minuten(tijdVan('Vespers', g));
  return na ? utc(nu.getFullYear(), nu.getMonth() + 1, nu.getDate() + 1) : dag;
}

/* ---------- Opslag ---------- */

const SLEUTEL = 'gebedstijden';
const lees = (): Gebedstijden => {
  try {
    return schoonGebedstijden(JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}'));
  } catch {
    return STANDAARD_GEBEDSTIJDEN;
  }
};
let huidig: Gebedstijden = typeof localStorage === 'undefined' ? STANDAARD_GEBEDSTIJDEN : lees();
const luisteraars = new Set<() => void>();
function zet(g: Gebedstijden) {
  huidig = schoonGebedstijden(g);
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(huidig));
  } catch {
    /* geen opslag: geldt alleen voor dit bezoek */
  }
  luisteraars.forEach((f) => f());
}
export const huidigeGebedstijden = () => huidig;
export const zetTijd = (titel: string, tijd: string) => zet({ ...huidig, tijden: { ...huidig.tijden, [titel]: tijd } });
export const zetSamen = (aan: boolean) => zet({ ...huidig, derdeZesdeSamen: aan });
export const herstelTijden = () => zet({ ...huidig, tijden: {} });
export const useGebedstijden = (): Gebedstijden =>
  useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => huidig,
  );

/** De klok, per minuut bijgewerkt (voor het actuele uur en de liturgische dag). */
function useKlok() {
  const [nu, setNu] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNu(new Date()), 60_000);
    const zicht = () => document.visibilityState === 'visible' && setNu(new Date());
    document.addEventListener('visibilitychange', zicht);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', zicht);
    };
  }, []);
  return nu;
}
export function useDienstNu(): ServiceMapping {
  const g = useGebedstijden();
  return dienstOp(useKlok(), g);
}
export function useLiturgischeDatum(): Date {
  const g = useGebedstijden();
  return liturgischeDatum(useKlok(), g);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run -s check:gebedstijden`
Expected: `gebedstijden: alle controles geslaagd`

- [ ] **Step 5: Typecheck and commit**

Run: `npx tsc -b && npx eslint src/lib/gebedstijden.ts scripts/gebedstijden.check.ts`
Expected: geen uitvoer

```bash
git add src/lib/gebedstijden.ts scripts/gebedstijden.check.ts package.json
git commit -m "Gebedstijden: eigen tijden, samennemen en de liturgische dag (rekenen en opslaan)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Herinneringen met de eigen tijden

**Files:**
- Modify: `src/lib/herinneringPlanning.ts` (`Herinneringen`, `STANDAARD`, `schoonVoorkeuren`, `meldingenRond`)
- Modify: `src/lib/herinneringen.ts` (tijden meegeven)
- Test: `scripts/herinneringen.check.ts`

**Interfaces:**
- Consumes: `huidigeGebedstijden()`, `useGebedstijden()` (Task 1).
- Produces: `Herinneringen.tijden: Record<string, string>`, `Herinneringen.derdeZesdeSamen: boolean`.

- [ ] **Step 1: Write the failing test** — onderaan `scripts/herinneringen.check.ts`, vóór `console.log`:

```ts
// Eigen gebedstijden: de melding volgt de eigen tijd; bij samennemen geen aparte melding voor het Zesde uur
const eigen = meldingenRond(utc(2026, 11, 28), { ...STANDAARD, uren: ['Vespers', 'Zesde Uur'], tijden: { Vespers: '20:00' }, derdeZesdeSamen: false }, 'oud').filter((m) => m.id.endsWith('2026-11-28'));
assert.equal(eigen.find((m) => m.id.startsWith('uur:Vespers'))!.tijd.getHours(), 20);
const samen = meldingenRond(utc(2026, 11, 28), { ...STANDAARD, uren: ['Zesde Uur'], derdeZesdeSamen: true }, 'oud');
assert.equal(samen.filter((m) => m.id.startsWith('uur:Zesde Uur')).length, 0);
assert.deepEqual(schoonVoorkeuren({ tijden: { Vespers: '20:00', Metten: 'x' }, derdeZesdeSamen: true }).tijden, { Vespers: '20:00' });
```

(voeg `schoonVoorkeuren` toe aan de import uit `../src/lib/herinneringPlanning` als die er nog niet staat)

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run -s check:herinneringen`
Expected: FAIL (TypeScript-veld onbekend wordt door esbuild genegeerd; de assert op `getHours()` faalt met 18 ≠ 20)

- [ ] **Step 3: Implement** — in `src/lib/herinneringPlanning.ts`:
  - In `interface Herinneringen` na `naamdagLijst`:

```ts
  /** Eigen gebedstijden (lib/gebedstijden.ts), zodat app en meldingenserver dezelfde tijden gebruiken */
  tijden: Record<string, string>;
  /** Derde en zesde uur samen: dan geen aparte melding voor het Zesde uur */
  derdeZesdeSamen: boolean;
```

  - `STANDAARD` krijgt `tijden: {}, derdeZesdeSamen: false`.
  - In `schoonVoorkeuren` (return-object, na `naamdagLijst`):

```ts
    tijden: Object.fromEntries(Object.entries(o.tijden && typeof o.tijden === 'object' ? (o.tijden as Record<string, unknown>) : {}).filter((e): e is [string, string] => UREN.has(e[0]) && typeof e[1] === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(e[1]))),
    derdeZesdeSamen: o.derdeZesdeSamen === true,
```

  - In `meldingenRond`, in de lus over `serviceConfig`:

```ts
      if (!h.uren.includes(s.title)) continue;
      if (h.derdeZesdeSamen && s.title === 'Zesde Uur') continue;
      const [uur, minuut] = (h.tijden[s.title] ?? s.time).split(':').map(Number);
```

  In `src/lib/herinneringen.ts`: importeer `huidigeGebedstijden, useGebedstijden` uit `./gebedstijden` en voeg toe:

```ts
/** De voorkeuren met de huidige gebedstijden erbij (lib/gebedstijden.ts). */
const metTijden = (h: Herinneringen): Herinneringen => {
  const g = huidigeGebedstijden();
  return { ...h, tijden: g.tijden, derdeZesdeSamen: g.derdeZesdeSamen };
};
```

  Gebruik `metTijden(h)` in `synchroniseer` (`voorkeuren: voorDeServer(metTijden(h))`), in `volgendeMelding` (`meldingenRond(vandaagIn(), metTijden(h), mode)`) en in `controleer` (`aanDeBeurt(metTijden(huidig), mode, verstuurd, nu)`). In `useHerinneringPlanner`: `const g = useGebedstijden();` en voeg `g` toe aan de afhankelijkheden van het eerste `useEffect` (`[h, g, mode]`), zodat de server na een tijdswijziging wordt bijgewerkt.

- [ ] **Step 4: Run tests**

Run: `npm run -s check:herinneringen && npm run -s check:pushserver && npx tsc -b`
Expected: twee keer "alle controles geslaagd", geen tsc-fouten

- [ ] **Step 5: Commit**

```bash
git add src/lib/herinneringPlanning.ts src/lib/herinneringen.ts scripts/herinneringen.check.ts
git commit -m "Herinneringen volgen de eigen gebedstijden

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Het actuele uur en de instellingen

**Files:**
- Modify: `src/components/Bidden.tsx`, `src/components/EtmaalMobiel.tsx`, `src/components/Vandaag.tsx`, `src/components/UrenCyclus.tsx`, `src/lib/psalmen.ts` (het actuele uur)
- Modify: `src/components/InstellingenMobiel.tsx` (scherm Gebedsuren; tijden in de herinneringenlijst)
- Modify: `src/components/instellingen-mobiel.css`

**Interfaces:**
- Consumes: `useDienstNu`, `useGebedstijden`, `zetTijd`, `zetSamen`, `herstelTijden`, `tijdVan` (Task 1).

- [ ] **Step 1: Actuele uur via de hook**
  - `Bidden.tsx`: vervang de `useState`/`useEffect` voor `uur` door `const uur = useDienstNu();` (import uit `../lib/gebedstijden`; `dienstVanHetUur` uit de import halen).
  - `EtmaalMobiel.tsx`: `function useNuDienst() { return useDienstNu(); }` (of vervang de aanroepen door `useDienstNu()` en verwijder `useNuDienst`).
  - `Vandaag.tsx`: vervang `const [uurMoment, setUurMoment] = useState(…)` en het bijbehorende `useEffect` door `const uurMoment = useDienstNu();`.
  - `UrenCyclus.tsx:146`: `const nuDienst = dienstOp(nu, g);` met `const g = useGebedstijden();` bovenin de component.
  - `lib/psalmen.ts:212`: `dienstOp(nu, huidigeGebedstijden())` in plaats van `dienstVanHetUur(nu)` (de store leest `localStorage` alleen als die bestaat, dus de node-checks blijven werken).
  - `dienstVanHetUur` in `lib/etmaal.ts` blijft bestaan (EtmaalOverzicht-commentaar, standaardtijden); geen nieuwe aanroepen.

- [ ] **Step 2: Scherm Gebedsuren** — vervang de functie `Gebedsuren` in `InstellingenMobiel.tsx`:

```tsx
function Gebedsuren() {
  const g = useGebedstijden();
  return (
    <Scherm titel="Gebedsuren" onder="Tijden en herinneringen" label="Gebedsuren" beeld="80% 40%">
      <p className="ism-uitleg">Kies de tijden die bij je leven passen. Ze bepalen het actuele gebedsuur op Vandaag en Bidden en je herinneringen. Vanaf de tijd van de Vespers begint liturgisch de volgende dag: dan staan de lezingen en de heiligen van morgen klaar.</p>
      <ul className="ism-tijden">
        {serviceConfig.map((s) => (
          <li key={s.title}>
            <label>
              <span>{naamVan(s)}</span>
              <input type="time" value={tijdVan(s.title, g)} min={s.title === 'Vespers' ? '12:00' : undefined} onChange={(e) => e.target.value && zetTijd(s.title, e.target.value)} />
            </label>
          </li>
        ))}
      </ul>
      <ul className="ism-lijst">
        <Schakel titel="Derde en zesde uur samen" onder="Eén gebedsuur van het Derde tot het Negende uur" aan={g.derdeZesdeSamen} onWissel={() => zetSamen(!g.derdeZesdeSamen)} />
      </ul>
      <button type="button" className="ism-herstel" onClick={herstelTijden}>Standaardtijden herstellen</button>
      <ul className="ism-lijst">
        <Regel href="#instellingen/herinneringen" symbool={<Bell strokeWidth={1.4} />} titel="Herinneringen" onder="Een melding bij de gebedsuren" />
      </ul>
    </Scherm>
  );
}
```

  `Schakel` is in hetzelfde bestand gedefinieerd (onder `Gebedsuren`); verplaats `Gebedsuren` daarom ná `Schakel` of laat de volgorde staan (functies worden gehoist). Importeer `herstelTijden, tijdVan, useGebedstijden, zetSamen, zetTijd` uit `../lib/gebedstijden`. Maak het scherm bereikbaar vanuit het overzicht: in `Overzicht()` direct vóór de regel Herinneringen:

```tsx
          <Regel href="#instellingen/gebedsuren" symbool={<Clock strokeWidth={1.4} />} titel="Gebedstijden" onder={`Vespers ${tijdVan('Vespers', gt).replace(':', '.')} uur${gt.derdeZesdeSamen ? ' · derde en zesde uur samen' : ''}`} />
```

  met `const gt = useGebedstijden();` bovenin `Overzicht`. In `HerinneringScherm` toont de lijst `onder={`${tijdVan(s.title, gt).replace(':', '.')} uur`}` in plaats van `s.time` (met `const gt = useGebedstijden();`).

- [ ] **Step 3: Stijl** — onderaan `src/components/instellingen-mobiel.css`:

```css
/* Gebedstijden (InstellingenMobiel Gebedsuren): per dienst een tijdveld op een rustige regel */
.ism-tijden { margin: 8px 0 12px; padding: 0; list-style: none; border-top: 1px solid rgba(185, 148, 85, .6); }
.ism-tijden li { border-bottom: 1px solid rgba(185, 148, 85, .6); }
.ism-tijden label { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; padding: 6px 4px; font-family: var(--font-lees); font-size: 19px; color: #2b1d12; }
.ism-tijden input { min-height: 44px; padding: 0 10px; border: 1px solid rgba(176, 126, 37, .6); border-radius: 6px; background: rgba(255, 249, 235, .7); font: inherit; font-size: 18px; color: #2b1d12; }
.ism-tijden input:focus-visible { outline: 3px solid #7d5218; outline-offset: 2px; }
#top .ism-herstel, .ism-herstel { display: block; min-height: 44px; margin: 4px auto 16px; padding: 0 16px; border: 0; background: none; font-family: var(--font-lees); font-size: 16px; color: #6e4a20; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
```

- [ ] **Step 4: Typecheck, lint, checks**

Run: `npx tsc -b && npx eslint src/components/Bidden.tsx src/components/EtmaalMobiel.tsx src/components/Vandaag.tsx src/components/InstellingenMobiel.tsx && npm run -s check:gebedstijden && npm run -s check:herinneringen`
Expected: geen fouten; twee keer "geslaagd"

- [ ] **Step 5: Preview** (390×844): `#instellingen/gebedsuren`, zet Vespers op een tijd vóór nu (bijv. nu − 1 minuut). Expected: op `#bidden` is direct (zonder herladen) "Vespers" het actuele uur; "Standaardtijden herstellen" zet alles terug.

- [ ] **Step 6: Commit**

```bash
git add src/components/Bidden.tsx src/components/EtmaalMobiel.tsx src/components/Vandaag.tsx src/components/UrenCyclus.tsx src/lib/psalmen.ts src/components/InstellingenMobiel.tsx src/components/instellingen-mobiel.css
git commit -m "Gebedstijden instellen; het actuele uur volgt de eigen tijden

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: De liturgische dag op Vandaag en in de gebedsweg

**Files:**
- Modify: `src/components/Vandaag.tsx`
- Modify: `src/components/VandaagMobiel.tsx` (prop `kerkDag`, label)
- Modify: `src/components/vandaag-mobiel.css`
- Modify: `src/components/Gebedsweg.tsx` (UurBegin "De Kerk vandaag")

**Interfaces:**
- Consumes: `useLiturgischeDatum` (Task 1); `dagInfo`, `ymd`, `formatDag`, `WEEKDAGEN` uit `lib/kalender.ts`.
- Produces: `VandaagMobielProps.kerkDag: DagInfo`, `VandaagMobielProps.kerkLabel: string | null`.

- [ ] **Step 1: Vandaag** — in `Vandaag.tsx`, na `const dag = useMemo(…)`:

```tsx
  // De liturgische dag (spec gebedstijden-avondwissel): vanaf de vespers de volgende dag voor de feesten, heiligen,
  // lezingen en de toon; de datum bovenaan en het vasten blijven bij de gewone dag.
  const litDatum = useLiturgischeDatum();
  const kerkDag = useMemo(() => (ymd(litDatum) === dag.ymd ? dag : dagInfo(litDatum, mode, vandaagYmd)), [litDatum, dag, mode, vandaagYmd]);
  const kerkLabel = kerkDag === dag ? null : `Vanaf de vespers: ${kerkDag.weekdagNaam} ${formatDag(kerkDag.civil)}`;
  useEffect(() => vraagRooster(kerkDag.ymd), [kerkDag.ymd, vraagRooster]);
```

  (haal `vraagRooster` uit `useApp()`; importeer `useLiturgischeDatum` uit `../lib/gebedstijden` en `ymd` uit `../lib/kalender`)

  Vervang daarna in `Vandaag.tsx` `dag` door `kerkDag` bij: `lezingen` (`rooster?.[kerkDag.ymd]`), `hoofdFeest` (`kerkDag.feesten[0]`), `heilige` (`kerkDag.kerkKey`), `aantalHeiligen` (`kerkDag.kerkKey`), `alleLezingen` (`rooster?.[kerkDag.ymd]`), `feestIcoon` (`feestIcoonVanDag(litDatum, mode)`), `naamdagen` (`naamdagenOp(onze, litDatum, mode)`), en in de props van `VandaagMobiel`: `lezingen.open` (`openDagLezingen(kerkDag.ymd)`) en `feest.open` (`openDag(kerkDag.ymd)` / `openDagHeiligen(kerkDag.ymd)`). Geef `kerkDag={kerkDag}` en `kerkLabel={kerkLabel}` mee aan `VandaagMobiel`. Laat `dag` staan bij de kop (datum), `vasten`, `thema`, `feest` (feesttijd) en `aftelling`.

- [ ] **Step 2: VandaagMobiel** — voeg aan `VandaagMobielProps` toe:

```ts
  /** De liturgische dag (vanaf de vespers de volgende): voor de toon, de periode en de melding bij de lezingen */
  kerkDag: DagInfo;
  /** "Vanaf de vespers: zondag 30 november", of null als de liturgische dag de gewone dag is */
  kerkLabel: string | null;
```

  Neem ze op in de destructuring; vervang `roosterMelding(dag.ymd)` door `roosterMelding(kerkDag.ymd)`, `dag.seizoen` door `kerkDag.seizoen` en `dag.toon` door `kerkDag.toon` (twee keer). Direct vóór `<ul className="vm2-rijen">`:

```tsx
      {kerkLabel && <p className="vm2-kerklabel">{kerkLabel}</p>}
```

  Stijl in `vandaag-mobiel.css`:

```css
/* Vanaf de vespers: de liturgische dag wijkt af van de datum bovenaan (Vandaag.tsx, kerkLabel) */
.vm2-kerklabel { margin: -2px 0 4px; font-family: var(--font-lees); font-size: 15px; text-align: center; color: #6a4a24; }
```

- [ ] **Step 3: Gebedsweg** — in `UurBegin` (`Gebedsweg.tsx`): vervang `const dag = useMemo(() => dagInfo(vandaag, mode, vandaagYmd), [vandaag, mode, vandaagYmd]);` door:

```tsx
  // De Kerk vandaag volgt de liturgische dag: vanaf de vespers de volgende dag
  const litDatum = useLiturgischeDatum();
  const dag = useMemo(() => dagInfo(litDatum, mode, vandaagYmd), [litDatum, mode, vandaagYmd]);
  const vanafVespers = dag.ymd !== vandaagYmd;
```

  en het label: `<p className="gw-label">{vanafVespers ? 'De Kerk vanaf de vespers' : 'De Kerk vandaag'}</p>`. Haal `vandaag` uit de `useApp()`-destructuring als die niet meer gebruikt wordt.

- [ ] **Step 4: Typecheck, lint, checks**

Run: `npx tsc -b && npx eslint src/components/Vandaag.tsx src/components/VandaagMobiel.tsx src/components/Gebedsweg.tsx && npm run -s check:gebedstijden && npm run -s check:dagthema`
Expected: geen fouten; "geslaagd"

- [ ] **Step 5: Preview** (390×844): zet in Instellingen de Vespers op een tijd vóór nu. Expected op `#vandaag`: label "Vanaf de vespers: <morgen>", de Schriftlezingen en Feesten & heiligen van morgen, de datum bovenaan en Vasten van vandaag; op `#etmaal/vespers/bid` het blok "De Kerk vanaf de vespers" met de dag van morgen. Zet de Vespers daarna terug (Standaardtijden herstellen). Controleer ook, door de klok in de console te verzetten (`Date` overschrijven zoals eerder) op 31-12-2026 18.30: lezingen van 1 januari 2027 verschijnen (rooster van het nieuwe jaar geladen).

- [ ] **Step 6: Commit**

```bash
git add src/components/Vandaag.tsx src/components/VandaagMobiel.tsx src/components/vandaag-mobiel.css src/components/Gebedsweg.tsx
git commit -m "Vanaf de vespers: lezingen, feesten en heiligen van de volgende dag

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Derde en zesde uur samen in de gebedsweg

**Files:**
- Modify: `src/components/Gebedsweg.tsx` (`Afsluiting`, `UurBegin`)
- Modify: `src/components/Bidden.tsx` (onderregel bij samen)

**Interfaces:**
- Consumes: `useGebedstijden` (Task 1); `luisterLijst`, `useOnderdelen` (bestaand in Gebedsweg.tsx); `serviceConfig`, `slugVan`.

- [ ] **Step 1: Afsluiting** — in `Afsluiting`, vóór de bestaande `gw-verder`-link:

```tsx
      {/* Derde en zesde uur samen: verder met het Zesde uur */}
      {samen && d.title === 'Derde Uur' && (
        <a className="gw-verder" href={bidPad('zesde-uur', 'heel', 1)}>Verder met het Zesde uur</a>
      )}
```

  met bovenin `const samen = useGebedstijden().derdeZesdeSamen;`.

- [ ] **Step 2: Beluister beide uren** — in `UurBegin`:

```tsx
  const samen = useGebedstijden().derdeZesdeSamen;
  const zesde = serviceConfig.find((s) => s.title === 'Zesde Uur')!;
  const zesdeDelen = useOnderdelen(zesde);
  const metZesde = samen && d.title === 'Derde Uur' && zesdeDelen ? zesdeDelen : [];
  const luister = delen ? [...luisterLijst(delen, heeftOpname), ...luisterLijst(metZesde, heeftOpname)] : [];
  const aantalPsalmen = [...(delen ?? []), ...metZesde].filter((o) => o.soort === 'psalm' || o.soort === 'hexapsalm').length;
```

  (vervangt de bestaande `luister`- en `aantalPsalmen`-regels; `speel(luister, samen && d.title === 'Derde Uur' ? 'Derde en zesde uur' : naamVan(d))`)

- [ ] **Step 3: Bidden** — onder de naam van het actuele uur, als samen aan staat en het uur het Derde uur is:

```tsx
              <span>{samen && uur.title === 'Derde Uur' ? `${uur.hoofdgedachtenis} · samen met het Zesde uur` : uur.hoofdgedachtenis}</span>
```

  met `const samen = useGebedstijden().derdeZesdeSamen;`.

- [ ] **Step 4: Typecheck en checks**

Run: `npx tsc -b && npx eslint src/components/Gebedsweg.tsx src/components/Bidden.tsx && npm run -s check:gebedsweg`
Expected: geen fouten; "geslaagd"

- [ ] **Step 5: Preview**: zet "Derde en zesde uur samen" aan. Expected: `#etmaal/derde-uur/bid` toont "Beluister dit uur" met "6 van 6 psalmen als opname"; `#etmaal/derde-uur/bid/einde` heeft "Verder met het Zesde uur". Zet het daarna weer uit.

- [ ] **Step 6: Commit**

```bash
git add src/components/Gebedsweg.tsx src/components/Bidden.tsx
git commit -m "Derde en zesde uur samen: verder met het Zesde uur en samen beluisteren

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Eindcontrole en push

- [ ] **Step 1:** Alle checks en de build:

Run: `for c in $(node -e "console.log(Object.keys(require('./package.json').scripts).filter(k=>k.startsWith('check:')).join(' '))"); do npm run -s $c >/dev/null 2>&1 || echo "FAIL $c"; done; npm run -s build | tail -1`
Expected: geen `FAIL`-regels; `✓ built`

- [ ] **Step 2:** Preview op 320×640: scherm Gebedstijden past (tijdvelden naast de namen), geen horizontale scroll; label "Vanaf de vespers" breekt netjes af.

- [ ] **Step 3:** `git push`
