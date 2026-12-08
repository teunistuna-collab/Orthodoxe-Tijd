# Gedachtenislijst Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Een pagina `#gedachtenis` onder Bidden (alleen mobiel) waar de gelovige namen van levenden en ontslapenen bijhoudt en het aangeleverde gebed bidt met die namen op de puntjes.

**Architecture:** Pure logica (groepen, gebedstekst invullen, opslag opschonen) in `src/lib/gedachtenis.ts`, los gecontroleerd door `scripts/gedachtenis.check.ts`. Opslag op het toestel in `src/lib/gedachtenisOpslag.ts` (zelfde patroon als `onzeHeiligenOpslag.ts`). De pagina `src/components/Gedachtenis.tsx` met twee standen (Bidden, Namen), aangesloten in `App.tsx`, `navigatie.ts` en de lijst op `Bidden.tsx`.

**Tech Stack:** React 19 + TypeScript + Vite; controles met esbuild + `node:assert` (`npm run check:*`).

**Spec:** `docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md`

## Global Constraints

- Werk in `ot17` op `main`. **Niet committen of pushen**: dat gebeurt pas als de gebruiker "commit en push" zegt. De commit-stappen hieronder zijn daarom "niet committen".
- Gebedstekst letterlijk uit de bron (`Gebed-voor-de-levenden-en-ontslapenen.txt`); geen andere gebedstekst toevoegen of verzinnen. Geen bronregel zolang de gebruiker het gebedenboek niet noemt.
- Alleen mobiel: op ≥768px bestaat de pagina niet (zoals `bidden`, `woordenlijst`).
- Niets verlaat het toestel: geen netwerk, geen herinneringen, geen pushserver. Opslag: `localStorage`, sleutel `gedachtenis`.
- `MAX_NAMEN = 100`, `MAX_TEKST = 80` (naam en notitie).
- Groepen levenden: geestelijk vader, ouders, familieleden, vrienden, meerderen, leraren, weldoeners. Ontslapenen: ouders, familieleden, vrienden, weldoeners. Volgorde van het gebed.
- Tikdoelen minstens 44px, zichtbare labels, `aria-pressed` op de standknoppen, bevestiging vóór verwijderen, donkere modus via `donker.css`.
- Geen verzonnen afbeeldingen: banner en ronde uitsnede gebruiken het bestaande `/images/bidden/banner-800.webp`.
- Teksten in de app in het Nederlands.

## Review Focus

1. **Opslag geweigerd of vol** (privévenster, `localStorage` gooit): de pagina blijft werken voor dit bezoek, geen witte pagina. Vastgelegd door het `try/catch`-patroon in Task 2 en `schoonNamen` op rommel in Task 1.
2. **Lijst vol (100 namen):** het formulier verdwijnt en er staat "De lijst is vol (100 namen)."; nooit stil een naam weggooien. Vastgelegd in Task 1 (`schoonNamen` kapt op 100) en de preview-stap van Task 2 (100 namen inladen).
3. **Naam van alleen spaties of heel lange naam zonder spaties:** spaties worden geweigerd ("Vul een naam in."); een lange naam breekt af binnen de pagina, geen horizontaal scrollen. Vastgelegd in Task 1 (spaties) en de preview-stap van Task 2 (lange naam).
4. **Twee tabbladen tegelijk open:** een wijziging in het ene verschijnt in het andere (via het `storage`-event). Patroon in Task 2.
5. **Groep die niet bij de lijst hoort** (bv. "meerderen" bij ontslapenen, uit oude of geknoeide opslag): wordt bij het inlezen weggelaten. Vastgelegd in Task 1.

---

### Task 1: Logica en controle (`lib/gedachtenis.ts`)

**Files:**
- Create: `src/lib/gedachtenis.ts`
- Create: `scripts/gedachtenis.check.ts`
- Modify: `package.json` (scripts, na `check:begrippen`)

**Interfaces:**
- Consumes: niets.
- Produces:
  - `type Lijst = 'levenden' | 'ontslapenen'`
  - `type Groep = 'geestelijk-vader' | 'ouders' | 'familie' | 'vrienden' | 'meerderen' | 'leraren' | 'weldoeners'`
  - `interface Naam { id: string; lijst: Lijst; groep: Groep; naam: string; notitie: string }`
  - `MAX_NAMEN = 100`, `MAX_TEKST = 80`, `LIJSTEN: Lijst[]`
  - `GEBEDEN: Record<Lijst, { titel: string; begin: string; groepen: { groep: Groep; label: string; tekst: string }[]; slot: string }>`
  - `samenvoegen(namen: string[]): string`
  - `brontekst(lijst: Lijst): string`
  - `vulGebed(lijst: Lijst, namen: Naam[]): string`
  - `hoortBij(lijst: Lijst, groep: unknown): groep is Groep`
  - `schoonNamen(v: unknown): Naam[]`

- [ ] **Step 1: Schrijf de falende controle**

`scripts/gedachtenis.check.ts`:

```ts
// Controle van de gedachtenislijst (lib/gedachtenis.ts; spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md):
// de brontekst, het invullen van de namen en het opschonen van de opslag. Draaien: npm run check:gedachtenis
import assert from 'node:assert/strict';
import { MAX_NAMEN, brontekst, samenvoegen, schoonNamen, vulGebed, type Groep, type Lijst, type Naam } from '../src/lib/gedachtenis';

const N = (id: string, lijst: Lijst, groep: Groep, naam: string, notitie = ''): Naam => ({ id, lijst, groep, naam, notitie });

// De brontekst letterlijk (aangeleverd 7-12-2026)
const LEVENDEN =
  'Red, Heer, en ontferm U over mijn geestelijk vader ..., mijn ouders ..., familieleden ..., vrienden ..., meerderen ..., leraren ..., weldoeners ... en alle rechtgelovige christenen.';
const ONTSLAPENEN =
  'Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: mijn ouders ..., familieleden ..., vrienden ..., weldoeners ... en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw hemels Koninkrijk.';
assert.equal(brontekst('levenden'), LEVENDEN);
assert.equal(brontekst('ontslapenen'), ONTSLAPENEN);

// Namen samenvoegen
assert.equal(samenvoegen([]), '');
assert.equal(samenvoegen(['A']), 'A');
assert.equal(samenvoegen(['A', 'B']), 'A en B');
assert.equal(samenvoegen(['A', 'B', 'C']), 'A, B en C');

// Lege lijst: het gebed ongewijzigd met de puntjes; namen van de andere lijst tellen niet mee
assert.equal(vulGebed('levenden', []), LEVENDEN);
assert.equal(vulGebed('levenden', [N('1', 'ontslapenen', 'ouders', 'Nikolaas')]), LEVENDEN);

// Voorbeeld uit de spec; namen in volgorde van toevoegen, groepen in de volgorde van het gebed; notitie niet in het gebed
const namen = [N('1', 'levenden', 'ouders', 'Nikolaas'), N('2', 'levenden', 'vrienden', 'Petrus', 'reiziger'), N('3', 'levenden', 'ouders', 'Maria')];
assert.equal(vulGebed('levenden', namen), 'Red, Heer, en ontferm U over mijn ouders Nikolaas en Maria, vrienden Petrus en alle rechtgelovige christenen.');
assert.ok(!vulGebed('levenden', namen).includes('reiziger'));
assert.equal(
  vulGebed('levenden', [N('1', 'levenden', 'weldoeners', 'Jakob'), N('2', 'levenden', 'geestelijk-vader', 'Johannes')]),
  'Red, Heer, en ontferm U over mijn geestelijk vader Johannes, weldoeners Jakob en alle rechtgelovige christenen.',
);

// "mijn" vóór de eerste groep als die het zelf niet heeft
assert.equal(vulGebed('levenden', [N('1', 'levenden', 'familie', 'Anna')]), 'Red, Heer, en ontferm U over mijn familieleden Anna en alle rechtgelovige christenen.');

// Ontslapenen: drie namen, het slot blijft compleet
assert.equal(
  vulGebed('ontslapenen', [N('1', 'ontslapenen', 'vrienden', 'Sergej'), N('2', 'ontslapenen', 'vrienden', 'Olga'), N('3', 'ontslapenen', 'vrienden', 'Irina')]),
  'Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: mijn vrienden Sergej, Olga en Irina en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw hemels Koninkrijk.',
);

// Opschonen van de opslag: rommel
assert.deepEqual(schoonNamen(null), []);
assert.deepEqual(schoonNamen('x'), []);
assert.deepEqual(schoonNamen({}), []);
// Spaties weg, notitie mag ontbreken
assert.deepEqual(schoonNamen([N('1', 'levenden', 'ouders', '  Maria  ', ' ziek ')]), [N('1', 'levenden', 'ouders', 'Maria', 'ziek')]);
assert.deepEqual(schoonNamen([{ id: '1', lijst: 'levenden', groep: 'ouders', naam: 'A' }]), [N('1', 'levenden', 'ouders', 'A')]);
// Onbekende lijst of groep, groep die niet bij de lijst hoort, naam van alleen spaties, geen id, geen object
assert.deepEqual(
  schoonNamen([
    { id: '1', lijst: 'x', groep: 'ouders', naam: 'A', notitie: '' },
    { id: '2', lijst: 'levenden', groep: 'buren', naam: 'A', notitie: '' },
    { id: '3', lijst: 'ontslapenen', groep: 'meerderen', naam: 'A', notitie: '' },
    { id: '4', lijst: 'levenden', groep: 'ouders', naam: '   ', notitie: '' },
    { lijst: 'levenden', groep: 'ouders', naam: 'A', notitie: '' },
    5,
    null,
  ]),
  [],
);
// Te lange tekst afgekapt op 80
const lang = schoonNamen([N('1', 'levenden', 'ouders', 'x'.repeat(200), 'y'.repeat(200))])[0];
assert.equal(lang.naam.length, 80);
assert.equal(lang.notitie.length, 80);
// Dubbele id: de eerste telt
assert.deepEqual(schoonNamen([N('1', 'levenden', 'ouders', 'A'), N('1', 'levenden', 'ouders', 'B')]).map((n) => n.naam), ['A']);
// Hoogstens 100
assert.equal(schoonNamen(Array.from({ length: 150 }, (_, i) => N(String(i), 'levenden', 'vrienden', `N${i}`))).length, MAX_NAMEN);

console.log('check:gedachtenis in orde');
```

In `package.json`, na de regel `"check:begrippen": …` (zet een komma achter die regel):

```json
    "check:gedachtenis": "esbuild scripts/gedachtenis.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/gedachtenis.check.mjs --log-level=warning && node node_modules/.cache/gedachtenis.check.mjs"
```

- [ ] **Step 2: Draai de controle, zie hem falen**

Run: `npm run check:gedachtenis`
Expected: FAIL — esbuild: `Could not resolve "../src/lib/gedachtenis"`.

- [ ] **Step 3: Schrijf `src/lib/gedachtenis.ts`**

```ts
// Gedachtenislijst (spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md): de namen van levenden en
// ontslapenen voor het gebed thuis, en het aangeleverde gebed met die namen op de puntjes. Zonder React of browser, zodat
// scripts/gedachtenis.check.ts het los kan controleren.

export type Lijst = 'levenden' | 'ontslapenen';
export type Groep = 'geestelijk-vader' | 'ouders' | 'familie' | 'vrienden' | 'meerderen' | 'leraren' | 'weldoeners';
export interface Naam {
  /** Eigen id, uniek in de lijst */
  id: string;
  lijst: Lijst;
  /** Hoort bij de lijst (ontslapenen: ouders, familie, vrienden, weldoeners) */
  groep: Groep;
  /** Doopnaam, 1-80 tekens */
  naam: string;
  /** Vrije notitie ("ziek", "reiziger"), 0-80 tekens; staat niet in het gebed */
  notitie: string;
}

export const MAX_NAMEN = 100;
export const MAX_TEKST = 80;
export const LIJSTEN: Lijst[] = ['levenden', 'ontslapenen'];

type GroepInGebed = { groep: Groep; label: string; tekst: string };
const G = (groep: Groep, label: string, tekst = label.toLowerCase()): GroepInGebed => ({ groep, label, tekst });

// Aangeleverd door de gebruiker (Gebed-voor-de-levenden-en-ontslapenen.txt, 7-12-2026). begin + de groepen met " ..."
// (gescheiden door ", ") + slot geeft letterlijk de brontekst; de controle bewaakt dat.
export const GEBEDEN: Record<Lijst, { titel: string; begin: string; groepen: GroepInGebed[]; slot: string }> = {
  levenden: {
    titel: 'Voor de levenden',
    begin: 'Red, Heer, en ontferm U over ',
    groepen: [
      G('geestelijk-vader', 'Geestelijk vader', 'mijn geestelijk vader'),
      G('ouders', 'Ouders', 'mijn ouders'),
      G('familie', 'Familieleden'),
      G('vrienden', 'Vrienden'),
      G('meerderen', 'Meerderen'),
      G('leraren', 'Leraren'),
      G('weldoeners', 'Weldoeners'),
    ],
    slot: ' en alle rechtgelovige christenen.',
  },
  ontslapenen: {
    titel: 'Voor de ontslapenen',
    begin: 'Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: ',
    groepen: [G('ouders', 'Ouders', 'mijn ouders'), G('familie', 'Familieleden'), G('vrienden', 'Vrienden'), G('weldoeners', 'Weldoeners')],
    slot: ' en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw hemels Koninkrijk.',
  },
};

/** "A", "A en B", "A, B en C" */
export const samenvoegen = (namen: string[]) => (namen.length < 2 ? (namen[0] ?? '') : `${namen.slice(0, -1).join(', ')} en ${namen[namen.length - 1]}`);

/** Het gebed zoals in de bron, met de puntjes */
export function brontekst(lijst: Lijst): string {
  const g = GEBEDEN[lijst];
  return g.begin + g.groepen.map((x) => `${x.tekst} ...`).join(', ') + g.slot;
}

/** Het gebed met de namen op de puntjes. Lege groepen vallen weg; de eerste groep krijgt "mijn"; zonder namen de brontekst. */
export function vulGebed(lijst: Lijst, namen: Naam[]): string {
  const g = GEBEDEN[lijst];
  const delen = g.groepen.flatMap((x) => {
    const n = namen.filter((m) => m.lijst === lijst && m.groep === x.groep).map((m) => m.naam);
    return n.length ? [`${x.tekst} ${samenvoegen(n)}`] : [];
  });
  if (!delen.length) return brontekst(lijst);
  if (!delen[0].startsWith('mijn ')) delen[0] = `mijn ${delen[0]}`;
  return g.begin + delen.join(', ') + g.slot;
}

export const hoortBij = (lijst: Lijst, groep: unknown): groep is Groep => GEBEDEN[lijst].groepen.some((x) => x.groep === groep);

const tekst = (x: unknown) => (typeof x === 'string' ? x.trim().slice(0, MAX_TEKST) : '');

/** De lijst uit een onbetrouwbare bron (opslag): alleen geldige namen, unieke id's, hoogstens MAX_NAMEN. */
export function schoonNamen(v: unknown): Naam[] {
  if (!Array.isArray(v)) return [];
  const uit: Naam[] = [];
  const ids = new Set<string>();
  for (const x of v) {
    if (uit.length >= MAX_NAMEN) break;
    const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : {};
    const lijst = LIJSTEN.find((l) => l === o.lijst);
    const groep = o.groep;
    const id = tekst(o.id);
    const naam = tekst(o.naam);
    if (!lijst || !hoortBij(lijst, groep) || !id || !naam || ids.has(id)) continue;
    ids.add(id);
    uit.push({ id, lijst, groep, naam, notitie: tekst(o.notitie) });
  }
  return uit;
}
```

- [ ] **Step 4: Draai de controle, zie hem slagen**

Run: `npm run check:gedachtenis && npx tsc -b`
Expected: `check:gedachtenis in orde`; `tsc` zonder uitvoer.

- [ ] **Step 5: Niet committen**

Wacht op "commit en push" van de gebruiker.

---

### Task 2: Opslag, pagina en aansluiting

**Files:**
- Create: `src/lib/gedachtenisOpslag.ts`
- Create: `src/components/Gedachtenis.tsx`
- Create: `src/components/gedachtenis.css`
- Modify: `src/components/donker.css` (onderaan toevoegen)
- Modify: `src/App.tsx:31` (import), `:67` (PAGINAS), `:73` (alleen mobiel), `:103` (INHOUD), `:332` (blad)
- Modify: `src/lib/navigatie.ts:11` (`BIDDEN_PAGINAS`)
- Modify: `src/components/Bidden.tsx:21-27` (`REGELS`)

**Interfaces:**
- Consumes (Task 1): `GEBEDEN`, `LIJSTEN`, `MAX_NAMEN`, `MAX_TEKST`, `hoortBij`, `schoonNamen`, `vulGebed`, `type Lijst`, `type Naam`.
- Produces: `useGedachtenis(): Naam[]`, `voegToe(n: Omit<Naam, 'id'>): void`, `wijzig(id: string, w: Partial<Omit<Naam, 'id'>>): void`, `verwijder(id: string): void`; default export `Gedachtenis` (pagina `#gedachtenis`).

- [ ] **Step 1: RED — de pagina bestaat nog niet**

Start de preview (`preview_start` met de dev-server uit `.claude/launch.json`), stel mobiel in (`resize_window` preset `mobile`) en ga naar `#gedachtenis`.
Expected: geen pagina `gedachtenis` (de app valt terug op de standaardpagina; `document.querySelector('#gedachtenis')` is `null`).

- [ ] **Step 2: Schrijf `src/lib/gedachtenisOpslag.ts`**

```ts
import { useSyncExternalStore } from 'react';
import { MAX_NAMEN, schoonNamen, type Naam } from './gedachtenis';

// De gedachtenislijst op dit toestel (localStorage, sleutel "gedachtenis"); zelfde patroon als onzeHeiligenOpslag.ts. De
// namen gaan nergens heen: geen herinneringen, geen pushserver, geen netwerk.
const SLEUTEL = 'gedachtenis';

function lees(): Naam[] {
  try {
    return schoonNamen(JSON.parse(localStorage.getItem(SLEUTEL) ?? '[]'));
  } catch {
    return [];
  }
}
let huidig = lees();
const luisteraars = new Set<() => void>();
const meld = () => luisteraars.forEach((f) => f());
window.addEventListener('storage', (e) => {
  if (e.key !== SLEUTEL) return;
  huidig = lees();
  meld();
});
const abonneer = (f: () => void) => {
  luisteraars.add(f);
  return () => luisteraars.delete(f);
};
export const useGedachtenis = (): Naam[] => useSyncExternalStore(abonneer, () => huidig);

function bewaar(lijst: Naam[]) {
  huidig = schoonNamen(lijst);
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(huidig));
  } catch {
    /* geen opslag: de lijst geldt dan alleen voor dit bezoek */
  }
  meld();
}

let volgnummer = 0;
export function voegToe(n: Omit<Naam, 'id'>) {
  if (huidig.length >= MAX_NAMEN) return;
  bewaar([...huidig, { ...n, id: `${Date.now().toString(36)}-${volgnummer++}` }]);
}
export const wijzig = (id: string, w: Partial<Omit<Naam, 'id'>>) => bewaar(huidig.map((n) => (n.id === id ? { ...n, ...w } : n)));
export const verwijder = (id: string) => bewaar(huidig.filter((n) => n.id !== id));
```

- [ ] **Step 3: Schrijf `src/components/Gedachtenis.tsx`**

```tsx
import { useState, type FormEvent } from 'react';
import { GEBEDEN, LIJSTEN, MAX_NAMEN, MAX_TEKST, hoortBij, vulGebed, type Lijst, type Naam } from '../lib/gedachtenis';
import { useGedachtenis, verwijder, voegToe, wijzig } from '../lib/gedachtenisOpslag';
import { Kop, Sierlijn } from './MobielLaag';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './meer-mobiel.css';
import './gedachtenis.css';

// Gedachtenislijst (#gedachtenis; spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md): onder Bidden, alleen
// mobiel. Stand Bidden: het aangeleverde gebed voor de levenden en voor de ontslapenen, met de namen op de puntjes.
// Stand Namen: de namen per groep toevoegen, wijzigen en verwijderen. Alles blijft op dit toestel.

type Stand = 'bidden' | 'namen';

function NaamFormulier({ lijst, naam, onKlaar }: { lijst: Lijst; naam?: Naam; onKlaar?: () => void }) {
  const [tekst, setTekst] = useState(naam?.naam ?? '');
  const [groep, setGroep] = useState<string>(naam?.groep ?? '');
  const [notitie, setNotitie] = useState(naam?.notitie ?? '');
  const [fout, setFout] = useState('');
  const opslaan = (e: FormEvent) => {
    e.preventDefault();
    if (!tekst.trim()) return setFout('Vul een naam in.');
    if (!hoortBij(lijst, groep)) return setFout('Kies een groep.');
    if (naam) wijzig(naam.id, { naam: tekst, groep, notitie });
    else {
      voegToe({ lijst, groep, naam: tekst, notitie });
      // De groep blijft staan: vaak volgen meer namen in dezelfde groep
      setTekst('');
      setNotitie('');
    }
    setFout('');
    onKlaar?.();
  };
  return (
    <form className="oh-form" onSubmit={opslaan} noValidate>
      <label className="oh-veld">
        <span>Naam</span>
        <input value={tekst} onChange={(e) => setTekst(e.target.value)} maxLength={MAX_TEKST} autoComplete="off" />
      </label>
      <label className="oh-veld">
        <span>Groep</span>
        <select value={groep} onChange={(e) => setGroep(e.target.value)}>
          <option value="">Kies een groep</option>
          {GEBEDEN[lijst].groepen.map((g) => (
            <option key={g.groep} value={g.groep}>
              {g.label}
            </option>
          ))}
        </select>
      </label>
      <label className="oh-veld">
        <span>Notitie (niet verplicht)</span>
        <input value={notitie} onChange={(e) => setNotitie(e.target.value)} maxLength={MAX_TEKST} placeholder="bijvoorbeeld ziek, reiziger" autoComplete="off" />
      </label>
      {fout && (
        <p className="oh-fout" role="alert">
          {fout}
        </p>
      )}
      <div className="gd-knoppen">
        <button type="submit" className="oh-knop">
          {naam ? 'Opslaan' : 'Toevoegen'}
        </button>
        {naam && (
          <button type="button" className="oh-bewerk" onClick={onKlaar}>
            Annuleren
          </button>
        )}
      </div>
      {naam && (
        <button
          type="button"
          className="oh-verwijder"
          onClick={() => {
            if (!window.confirm(`${naam.naam} verwijderen uit de gedachtenislijst?`)) return;
            verwijder(naam.id);
            onKlaar?.();
          }}
        >
          Verwijderen
        </button>
      )}
    </form>
  );
}

function Namen({ namen }: { namen: Naam[] }) {
  const [bewerk, setBewerk] = useState('');
  const vol = namen.length >= MAX_NAMEN;
  return (
    <>
      {LIJSTEN.map((l) => (
        <section key={l} className="gd-lijst" aria-labelledby={`gd-namen-${l}`}>
          <h2 id={`gd-namen-${l}`} className="gd-kop">
            {GEBEDEN[l].titel}
          </h2>
          {GEBEDEN[l].groepen.map(({ groep, label }) => {
            const inGroep = namen.filter((n) => n.lijst === l && n.groep === groep);
            if (!inGroep.length) return null;
            return (
              <div key={groep} className="gd-groep">
                <h3>{label}</h3>
                <ul className="oh-lijst">
                  {inGroep.map((n) =>
                    bewerk === n.id ? (
                      <li key={n.id} className="gd-bewerk">
                        <NaamFormulier lijst={l} naam={n} onKlaar={() => setBewerk('')} />
                      </li>
                    ) : (
                      <li key={n.id} className="oh-rij">
                        <span className="gd-naam">
                          <b>{n.naam}</b>
                          {n.notitie && <span>{n.notitie}</span>}
                        </span>
                        <button type="button" className="oh-bewerk" aria-label={`Wijzig ${n.naam}`} onClick={() => setBewerk(n.id)}>
                          Wijzig
                        </button>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            );
          })}
          <h3 className="gd-toevoegen">Naam toevoegen</h3>
          {vol ? <p className="oh-leeg">De lijst is vol ({MAX_NAMEN} namen).</p> : <NaamFormulier lijst={l} />}
        </section>
      ))}
      <p className="gd-opslag">De namen staan alleen op dit toestel. Wis je de browsergegevens of gebruik je een ander toestel, dan is de lijst er niet.</p>
    </>
  );
}

export default function Gedachtenis() {
  const namen = useGedachtenis();
  // Zonder namen begint de pagina bij het invullen
  const [stand, setStand] = useState<Stand>(() => (namen.length ? 'bidden' : 'namen'));
  return (
    <section id="gedachtenis" className="am mm gd">
      <header className="em-banner vg-ontdek-banner">
        <img src="/images/bidden/banner-800.webp" alt="" width={800} height={737} decoding="async" />
        <Kop terug="#bidden" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Gedachtenis</h1>
          <Sierlijn />
          <p className="am-onder">Voor de levenden en de ontslapenen</p>
        </div>
      </header>
      <div className="mm-papier gd-papier">
        <div className="gd-stand" role="group" aria-label="Weergave">
          {(['bidden', 'namen'] as const).map((s) => (
            <button key={s} type="button" aria-pressed={stand === s} onClick={() => setStand(s)}>
              {s === 'bidden' ? 'Bidden' : 'Namen'}
            </button>
          ))}
        </div>
        {stand === 'bidden' ? (
          LIJSTEN.map((l) => (
            <section key={l} className="gd-gebed" aria-labelledby={`gd-gebed-${l}`}>
              <h2 id={`gd-gebed-${l}`} className="gd-kop">
                {GEBEDEN[l].titel}
              </h2>
              <p>{vulGebed(l, namen)}</p>
              {!namen.some((n) => n.lijst === l) && (
                <button type="button" className="oh-bewerk gd-voeg" onClick={() => setStand('namen')}>
                  Voeg namen toe
                </button>
              )}
            </section>
          ))
        ) : (
          <Namen namen={namen} />
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Schrijf `src/components/gedachtenis.css`**

```css
/* Gedachtenislijst (#gedachtenis, spec 2026-12-08). Formuliervelden, knoppen en rijen komen uit heiligen-mobiel.css
   (.oh-*); #top-voorvoegsel: de knop- en tekstopmaak van index.css en ontwerp.css zijn zeer specifiek. */
.gd-papier { text-align: left; }
.gd-stand { display: grid; grid-template-columns: 1fr 1fr; margin: 6px 0 10px; border: 1px solid #b99455; border-radius: 8px; overflow: hidden; }
#top#top#top#top#top#top#top#top#top .gd-stand button { min-height: 46px; margin: 0; padding: 0 12px; border: 0; border-radius: 0; background: transparent; box-shadow: none; font-family: var(--font-lees); font-size: 17px; font-weight: 400; color: #5d4630; }
#top#top#top#top#top#top#top#top#top .gd-stand button[aria-pressed="true"] { background: rgba(184, 134, 47, .22); font-weight: 600; color: #2b1d12; }
#top#top#top#top#top#top .gd-kop { margin: 18px 4px 6px; font-family: var(--font-titel); font-size: 15px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #7d5218; }
.gd-gebed p { margin: 0 4px; font-family: var(--font-lees); font-size: 19px; line-height: 1.6; color: var(--inkt); overflow-wrap: anywhere; }
.gd-groep h3, .gd-toevoegen { margin: 14px 4px 4px; font-family: var(--font-lees); font-size: 16px; font-weight: 600; color: #5d4630; }
.gd-naam { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 2px; min-width: 0; min-height: 52px; padding: 6px 4px 6px 12px; font-family: var(--font-lees); overflow-wrap: anywhere; }
.gd-naam b { font-size: 18px; font-weight: 500; color: var(--inkt); }
.gd-naam span { font-size: 15px; color: #5d4630; }
.gd-bewerk { padding: 8px 4px 14px; border-bottom: 1px solid rgba(172, 121, 47, .4); }
.gd .oh-veld select { min-height: 48px; padding: 0 12px; border: 1px solid #b99455; border-radius: 6px; background: rgba(255, 250, 238, .8); font-family: var(--font-lees); font-size: 18px; color: #2b1d12; }
.gd-knoppen { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.gd-opslag { margin: 22px 4px 0; font-family: var(--font-lees); font-size: 14px; font-style: italic; color: #6a5a48; }
#top#top#top#top#top#top#top#top#top .gd :is(a, button, input, select):focus-visible { outline: 3px solid #7d5218; outline-offset: 2px; }
```

- [ ] **Step 5: Donkere modus — onderaan `src/components/donker.css`**

```css
/* Gedachtenislijst */
html.donker #top#top#top#top#top#top#top#top#top#top#top#top :is(.gd-kop) { color: #d9b56c !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top :is(.gd-groep h3, .gd-toevoegen, .gd-naam span, .gd-opslag, .gd .oh-veld) { color: #cdbd9c !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top .gd-stand button { color: #cdbd9c !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top .gd-stand button[aria-pressed="true"] { background: rgba(217, 181, 108, .2) !important; color: #efe4cc !important; }
html.donker #top#top#top#top#top#top#top#top#top#top#top#top .gd :is(.oh-veld input, .oh-veld select) { background: #221912 !important; border-color: #7a6040 !important; color: #efe4cc !important; }
```

- [ ] **Step 6: Aansluiten**

`src/App.tsx`:
- na regel 31 (`import Woordenlijst …`): `import Gedachtenis from './components/Gedachtenis';`
- regel 67, `PAGINAS`: `'woordenlijst'` → `'woordenlijst', 'gedachtenis'`
- regel 73: `|| id === 'woordenlijst')` → `|| id === 'woordenlijst' || id === 'gedachtenis')`
- `INHOUD`, na `woordenlijst: <Woordenlijst />,`: `gedachtenis: <Gedachtenis />,`
- na `{blad('woordenlijst', INHOUD.woordenlijst)}`: `{blad('gedachtenis', INHOUD.gedachtenis)}`

`src/lib/navigatie.ts` regel 11:

```ts
export const BIDDEN_PAGINAS = ['bidden', 'gebeden', 'psalmen', 'gedachtenis'];
```

`src/components/Bidden.tsx`, in `REGELS` na de regel van het Jezusgebed:

```ts
  { href: '#gedachtenis', titel: 'Gedachtenis', onder: 'Bid voor levenden en ontslapenen', beeld: '/images/bidden/banner-800.webp', positie: '50% 40%' },
```

- [ ] **Step 7: Controles**

Run: `npx tsc -b && npm run check:gedachtenis && npm run check:begrippen`, en daarna alle `check:*` (bv. `for c in $(node -e "console.log(Object.keys(require('./package.json').scripts).filter(k=>k.startsWith('check:')).join(' '))"); do npm run -s $c >/dev/null 2>&1 || echo "FAIL $c"; done`).
Expected: `tsc` zonder uitvoer; geen `FAIL`-regels.

- [ ] **Step 8: GREEN — preview nalopen (mobiel)**

In de preview op `#bidden`, mobiel:
1. Rij "Gedachtenis" staat in de lijst; tik → `#gedachtenis`, stand *Namen* (lege lijst), `aria-pressed="true"` op Namen.
2. Levenden: "Toevoegen" zonder naam → "Vul een naam in."; naam `   ` → zelfde; naam zonder groep → "Kies een groep.".
3. Voeg toe: Nikolaas (Ouders), Maria (Ouders), Petrus (Vrienden, notitie "reiziger"). Stand *Bidden* → levenden-tekst exact "Red, Heer, en ontferm U over mijn ouders Nikolaas en Maria, vrienden Petrus en alle rechtgelovige christenen."; ontslapenen toont de brontekst met puntjes en de knop "Voeg namen toe".
4. Wijzig Petrus → groep Weldoeners, Opslaan; Annuleren sluit zonder wijziging; Verwijderen vraagt bevestiging.
5. Herlaad de pagina: namen staan er nog, stand *Bidden*.
6. Lange naam (`'X'.repeat(80)`): geen horizontaal scrollen (`document.documentElement.scrollWidth <= innerWidth`).
7. Vol: zet via `javascript_tool` 100 namen in `localStorage.gedachtenis` en herlaad → "De lijst is vol (100 namen)." en geen formulier. Zet daarna de oude lijst terug (`localStorage.removeItem('gedachtenis')`).
8. Donkere modus (`html.donker`): koppen, velden en standknoppen leesbaar.
9. Terug-knop in de banner → `#bidden`; onderbalk markeert Bidden.
10. Desktopbreedte (≥768px): `#gedachtenis` toont geen eigen pagina.
11. Geen fouten in `read_console_messages`.

Expected: alle punten kloppen. Maak één screenshot van de stand *Bidden* met namen als bewijs.

- [ ] **Step 9: Niet committen**

Wacht op "commit en push" van de gebruiker. Meld kort wat er staat en dat de bron van het gebed nog open is.
