# Psalmen beluisteren — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** De aangeleverde psalmopnames beluisteren in het Psalter, tijdens het bidden en als heel gebedsuur achter elkaar, met één speler die doorspeelt door de hele app.

**Architecture:** Eén `HTMLAudioElement` in een kleine store (`src/lib/speler.ts`, `useSyncExternalStore`, zelfde patroon als `src/lib/leesvoorkeur.ts`), met pure staatfuncties die in een check-script getest worden. Een spelerbalk (`src/components/Speler.tsx`) boven de onderbalk in `App.tsx`. De gebedsweg krijgt "Beluister dit uur" via een pure `luisterLijst()` in `src/lib/gebedsweg.ts`; Psalter en gebedsstappen krijgen een luisterknop.

**Tech Stack:** React 19 + TypeScript + Vite; checks met `esbuild` + `node:assert` (`npm run check:*`); `lucide-react` iconen.

**Spec:** `docs/superpowers/specs/2026-11-27-psalmaudio-design.md`

## Global Constraints

- Alleen echte, aangeleverde opnames; geen spraaksynthese of externe audio.
- Bestanden: `public/audio/psalmen/psalm-NNN.mp3` (Septuagint-nummer, drie cijfers); de WAV van Psalm 103 niet gebruiken.
- Opnames: 24, 37, 50, 62, 69, 83, 84, 85, 87, 89, 90, 100, 102, 103, 116, 120, 129, 140, 142, 148, 149 (21 stuks).
- Laden pas bij afspelen (`preload = 'none'`).
- Psalm met opname maar zonder tekst: wel te beluisteren, geen leestekst.
- Spelerbalk ± 56 px boven de onderbalk; tikgebieden minstens 44 px; aria-labels en `aria-live` bij wisseling van psalm.
- Kleuren van de onderbalk: `#1c4b68`, `#103b59`, `#09283d`, ivoor `#f6ead2`, goud `#f0c977`.
- Teksten in het Nederlands; codecommentaar in het Nederlands (stijl van de repo).
- Werk alleen in `ot17/` (eigen git-repo met remote); commit-berichten eindigen met `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Een tweede psalm of uur starten terwijl er al iets speelt: de nieuwe lijst vervangt de oude, nooit twee opnames tegelijk (Task 5, stap 4).
- De open spelerbalk bedekt geen inhoud: de laatste regel van een pagina en de knop "Verder"/"Amen" in de gebedsweg blijven zichtbaar (Task 3, stap 6).
- Een opname die niet laadt (offline, ontbrekend bestand): de speler gaat door naar de volgende en meldt het, hij blijft niet hangen (Task 2, test `naFout`).
- Op de laatste psalm "volgende": niets geks; na het einde "Opnieuw" start bij de eerste (Task 2, tests `volgende`/`opnieuw`).
- Sluiten midden in een lijst: het geluid stopt meteen en de ruimte voor de balk verdwijnt (Task 3, stap 6).

---

## File Structure

| Bestand | Verantwoordelijkheid |
|---|---|
| `public/audio/psalmen/psalm-NNN.mp3` (nieuw, 21×) | De opnames |
| `src/lib/psalmen.ts` (wijzigen) | `audio`-veld per psalm in `PSALM_BRONNEN` |
| `scripts/psalmen.check.ts` (wijzigen) | Naamgeving en aantal opnames |
| `src/lib/speler.ts` (nieuw) | Store, pure staatfuncties, audio-element, Media Session |
| `scripts/speler.check.ts` (nieuw) + `package.json` | Tests van de pure staatfuncties |
| `src/components/Speler.tsx` + `src/components/speler.css` (nieuw) | De spelerbalk |
| `src/App.tsx` (wijzigen) | Spelerbalk onder de onderbalk renderen |
| `src/lib/gebedsweg.ts` (wijzigen) | `luisterLijst()` |
| `scripts/gebedsweg.check.ts` (wijzigen) | Tests `luisterLijst` |
| `src/components/Gebedsweg.tsx` + `gebedsweg.css` (wijzigen) | "Beluister dit uur", luisterknop in psalmstappen |
| `src/components/PsalterMobiel.tsx` + `psalter-mobiel.css` (wijzigen) | Knop "Luister" in het Psalter |
| `src/lib/psalmAudio.ts` (wijzigen) | Oude hook laat de speler het werk doen |

---

### Task 1: Opnames in de site

**Files:**
- Create: `public/audio/psalmen/psalm-024.mp3` … `psalm-149.mp3` (21 bestanden)
- Modify: `src/lib/psalmen.ts:42-58` (`PSALM_BRONNEN`)
- Test: `scripts/psalmen.check.ts`

**Interfaces:**
- Produces: `PSALMEN[nr - 1].audioSrc === '/audio/psalmen/psalm-NNN.mp3'` voor de 21 psalmen; voor de rest `undefined`.

- [ ] **Step 1: Write the failing test** — voeg onderaan `scripts/psalmen.check.ts`, vóór de laatste `console.log`, toe:

```ts
// Opnames (aangeleverd 27-11-2026): naamgeving psalm-NNN.mp3 en precies deze 21 psalmen
const OPNAMES = [24, 37, 50, 62, 69, 83, 84, 85, 87, 89, 90, 100, 102, 103, 116, 120, 129, 140, 142, 148, 149];
assert.deepEqual(PSALMEN.filter((p) => p.audioSrc).map((p) => p.septuagintNumber), OPNAMES);
for (const p of PSALMEN.filter((x) => x.audioSrc)) assert.equal(p.audioSrc, `/audio/psalmen/psalm-${String(p.septuagintNumber).padStart(3, '0')}.mp3`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run -s check:psalmen`
Expected: FAIL (`AssertionError` op de deepEqual: lege lijst ≠ 21 nummers)

- [ ] **Step 3: Kopieer de bestanden** (zip uitpakken in een eigen map in de scratchpad, dan kopiëren met de nieuwe naam)

```bash
S="C:/Users/Beunis/AppData/Local/Temp/claude/eb1a0484650a9189/c5879b27-f533-4310-8aa4-080c2b79dcf1/scratchpad/audio-bron"
mkdir -p "$S" && unzip -o -q "C:/Users/Beunis/Downloads/Psalmen audio bestanden.zip" -d "$S"
mkdir -p public/audio/psalmen
for f in "$S/Psalmen audio bestanden"/*.mp3; do n=$(basename "$f" | cut -c1-3); cp "$f" "public/audio/psalmen/psalm-$n.mp3"; done
ls public/audio/psalmen | wc -l   # 21
```

- [ ] **Step 4: Voeg de `audio`-velden toe** in `PSALM_BRONNEN` (bestaande regels krijgen `audio`, nieuwe regels voor psalmen zonder tekst). Volledig resultaat van het object:

```ts
const A = (n: number) => `/audio/psalmen/psalm-${String(n).padStart(3, '0')}.mp3`;
export const PSALM_BRONNEN: Record<number, { tekst?: true; mt?: number; audio?: string; spotify?: string }> = {
  // Psalm 3, 37, 87 en 142: de tekst uit de Hexapsalm (parochie, 20-11-2026), zonder aanwijzingen (scripts/psalmen-uit-pdf.mjs)
  3: { tekst: true, mt: 3 },
  // Opnames: aangeleverd 27-11-2026 (public/audio/psalmen); psalmen met alleen een opname hebben geen "tekst"
  24: { tekst: true, mt: 25, audio: A(24), spotify: SPOTIFY + '0NKuEgEoj22Zh19LJezfgo' },
  37: { tekst: true, mt: 38, audio: A(37) },
  50: { tekst: true, mt: 51, audio: A(50), spotify: SPOTIFY + '4KurhPj7vA2GyMIz2fz077' },
  62: { tekst: true, mt: 63, audio: A(62), spotify: SPOTIFY + '5tq6vbtT4hJEyVW4z3Nu4D' },
  69: { mt: 70, audio: A(69) },
  83: { mt: 84, audio: A(83) },
  84: { tekst: true, mt: 85, audio: A(84), spotify: SPOTIFY + '4DShQW0DArd2zNMJ18gypx' },
  85: { mt: 86, audio: A(85) },
  87: { tekst: true, mt: 88, audio: A(87) },
  89: { tekst: true, mt: 90, audio: A(89), spotify: SPOTIFY + '4FgFvTxwWpFrED5Mh6Liud' },
  90: { tekst: true, mt: 91, audio: A(90), spotify: SPOTIFY + '5YMsHG3SUGN8Y7FrCDvdxo' },
  100: { mt: 101, audio: A(100) },
  102: { tekst: true, mt: 103, audio: A(102) },
  103: { tekst: true, mt: 104, audio: A(103), spotify: SPOTIFY + '14xz55Rz248tCs0V2kK6zY' },
  116: { mt: 117, audio: A(116) },
  118: { tekst: true, spotify: SPOTIFY + '3XVIwDOok000qHWsBRik2W' },
  120: { mt: 121, audio: A(120) },
  129: { mt: 130, audio: A(129) },
  140: { tekst: true, mt: 141, audio: A(140) },
  142: { tekst: true, mt: 143, audio: A(142) },
  148: { audio: A(148) },
  149: { audio: A(149) },
};
```

Controleer dat de bestaande regel `for (const [n, { mt }] of metTekst) assert.equal(mt, teksten[n].mt …)` alleen over psalmen mét `tekst` loopt (dat doet hij: `metTekst` filtert op `b.tekst`).

- [ ] **Step 5: Run test to verify it passes**

Run: `npm run -s check:psalmen`
Expected: `psalmen: alle controles geslaagd` (de bestaande controle "audiobestand bestaat" slaagt ook)

- [ ] **Step 6: Commit**

```bash
git add public/audio/psalmen src/lib/psalmen.ts scripts/psalmen.check.ts
git commit -m "Psalmopnames toegevoegd (21 psalmen, public/audio/psalmen)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: De speler (store en logica)

**Files:**
- Create: `src/lib/speler.ts`
- Create: `scripts/speler.check.ts`
- Modify: `package.json` (script `check:speler`)

**Interfaces:**
- Consumes: `PSALMEN` uit `src/lib/psalmen.ts` (`audioSrc`).
- Produces:
  - `type SpelerStaat = { lijst: number[]; index: number; speelt: boolean; titel: string; klaar: boolean; melding: string | null }`
  - pure: `naEinde(s): SpelerStaat`, `naFout(s): SpelerStaat`, `naVolgende(s): SpelerStaat`, `naVorige(s): SpelerStaat`, `opnieuw(s): SpelerStaat`
  - `bronVan(nr: number): string | null`, `heeftOpname(nr: number): boolean`
  - acties: `speel(lijst: number[], titel: string, start?: number): void`, `wissel(): void`, `volgende(): void`, `vorige(): void`, `sluit(): void`
  - hook: `useSpeler(): SpelerStaat`
  - zet `--speler-hoogte` op `<html>`: `'56px'` met een lijst, anders `'0px'`.

- [ ] **Step 1: Write the failing test** — `scripts/speler.check.ts`:

```ts
// Controle van de speler (lib/speler.ts): de pure staatfuncties. Draaien: npm run check:speler
import assert from 'node:assert/strict';
import { bronVan, heeftOpname, naEinde, naFout, naVolgende, naVorige, opnieuw, type SpelerStaat } from '../src/lib/speler';

const s = (index: number, lijst = [83, 84, 85]): SpelerStaat => ({ lijst, index, speelt: true, titel: 'Negende uur', klaar: false, melding: null });

// Na het einde van een opname de volgende; na de laatste klaar (niet meer spelend)
assert.equal(naEinde(s(0)).index, 1);
assert.deepEqual(naEinde(s(2)), { ...s(2), speelt: false, klaar: true });
// Een opname die niet laadt: door naar de volgende, met een melding
assert.equal(naFout(s(0)).index, 1);
assert.equal(naFout(s(0)).melding, 'Psalm 83 kon niet worden geladen');
assert.equal(naFout(s(2)).klaar, true);
// Volgende op de laatste: blijft staan; vorige op de eerste: blijft op de eerste
assert.deepEqual(naVolgende(s(2)), s(2));
assert.equal(naVolgende(s(1)).index, 2);
assert.equal(naVorige(s(0)).index, 0);
assert.equal(naVorige(s(2)).index, 1);
// Opnieuw na het einde: bij de eerste, niet klaar
assert.deepEqual(opnieuw({ ...s(2), klaar: true, speelt: false }), { ...s(0), speelt: false });
// Bronnen
assert.equal(bronVan(84), '/audio/psalmen/psalm-084.mp3');
assert.equal(bronVan(141), null);
assert.equal(heeftOpname(148), true);
assert.equal(heeftOpname(3), false);

console.log('speler: alle controles geslaagd');
```

En in `package.json` bij `scripts` (na `check:pushserver`):

```json
"check:speler": "esbuild scripts/speler.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/speler.check.mjs --log-level=warning && node node_modules/.cache/speler.check.mjs",
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run -s check:speler`
Expected: FAIL (esbuild: `Could not resolve "../src/lib/speler"`)

- [ ] **Step 3: Write the implementation** — `src/lib/speler.ts`:

```ts
import { useSyncExternalStore } from 'react';
import { PSALMEN } from './psalmen';

// De speler (spec: docs/superpowers/specs/2026-11-27-psalmaudio-design.md): één audio-element voor de hele app, zodat
// het afspelen doorgaat als je verder kijkt. Een lijst psalmnummers (een heel gebedsuur, of één psalm) speelt achter
// elkaar; de staat staat in een kleine store (zelfde patroon als lib/leesvoorkeur.ts). De staatfuncties zijn puur en
// los te controleren (scripts/speler.check.ts).

export interface SpelerStaat {
  lijst: number[];
  index: number;
  speelt: boolean;
  /** Waar de lijst bij hoort, bijv. "Negende uur" of "Psalter" */
  titel: string;
  /** De lijst is uitgespeeld */
  klaar: boolean;
  /** Korte melding, bijv. als een opname niet laadt */
  melding: string | null;
}
const LEEG: SpelerStaat = { lijst: [], index: 0, speelt: false, titel: '', klaar: false, melding: null };

export const bronVan = (nr: number): string | null => PSALMEN[nr - 1]?.audioSrc ?? null;
export const heeftOpname = (nr: number) => bronVan(nr) !== null;

export const naEinde = (s: SpelerStaat): SpelerStaat =>
  s.index + 1 < s.lijst.length ? { ...s, index: s.index + 1, melding: null } : { ...s, speelt: false, klaar: true };
export const naFout = (s: SpelerStaat): SpelerStaat => ({ ...naEinde(s), melding: `Psalm ${s.lijst[s.index]} kon niet worden geladen` });
export const naVolgende = (s: SpelerStaat): SpelerStaat => (s.index + 1 < s.lijst.length ? { ...s, index: s.index + 1, melding: null } : s);
export const naVorige = (s: SpelerStaat): SpelerStaat => ({ ...s, index: Math.max(0, s.index - 1), klaar: false, melding: null });
export const opnieuw = (s: SpelerStaat): SpelerStaat => ({ ...s, index: 0, klaar: false, melding: null });

let staat: SpelerStaat = LEEG;
const luisteraars = new Set<() => void>();
let audio: HTMLAudioElement | null = null;

function zet(nieuw: SpelerStaat) {
  staat = nieuw;
  if (typeof document !== 'undefined') document.documentElement.style.setProperty('--speler-hoogte', staat.lijst.length ? '56px' : '0px');
  werkMediaSessionBij();
  luisteraars.forEach((f) => f());
}

function maakAudio(): HTMLAudioElement {
  const a = new Audio();
  a.preload = 'none';
  a.addEventListener('play', () => zet({ ...staat, speelt: true }));
  a.addEventListener('pause', () => zet({ ...staat, speelt: false }));
  a.addEventListener('ended', () => {
    zet(naEinde(staat));
    if (!staat.klaar) laad();
  });
  a.addEventListener('error', () => {
    if (!staat.lijst.length || !a.getAttribute('src')) return; // na sluiten
    zet(naFout(staat));
    if (!staat.klaar) laad();
  });
  return a;
}

/** Laadt de psalm op de huidige plek in de lijst en speelt hem af. */
function laad() {
  const src = bronVan(staat.lijst[staat.index]);
  audio ??= maakAudio();
  if (!src) {
    zet(naFout(staat));
    if (!staat.klaar) laad();
    return;
  }
  audio.src = src;
  void audio.play().catch(() => zet({ ...staat, speelt: false }));
}

/** Start een nieuwe lijst; een lijst die al speelt wordt vervangen (nooit twee opnames tegelijk). */
export function speel(lijst: number[], titel: string, start = 0) {
  if (!lijst.length) return;
  audio?.pause();
  zet({ lijst, index: Math.min(start, lijst.length - 1), speelt: false, titel, klaar: false, melding: null });
  laad();
}
export function wissel() {
  if (!staat.lijst.length) return;
  if (staat.klaar) {
    zet(opnieuw(staat));
    laad();
    return;
  }
  if (!audio) return laad();
  if (audio.paused) void audio.play().catch(() => zet({ ...staat, speelt: false }));
  else audio.pause();
}
export function volgende() {
  const n = naVolgende(staat);
  if (n === staat) return;
  zet(n);
  laad();
}
export function vorige() {
  if (staat.index === 0 && audio) {
    audio.currentTime = 0;
    return;
  }
  zet(naVorige(staat));
  laad();
}
export function sluit() {
  if (audio) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  zet(LEEG);
}

export const useSpeler = (): SpelerStaat =>
  useSyncExternalStore(
    (f) => {
      luisteraars.add(f);
      return () => luisteraars.delete(f);
    },
    () => staat,
  );

// Vergrendelscherm en meldingen (Media Session API): titel en de knoppen afspelen/pauze, vorige en volgende.
function werkMediaSessionBij() {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  const nr = staat.lijst[staat.index];
  navigator.mediaSession.metadata = nr ? new MediaMetadata({ title: `Psalm ${nr}`, artist: staat.titel, album: 'Orthodoxe Tijd' }) : null;
}
if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('play', wissel);
  navigator.mediaSession.setActionHandler('pause', wissel);
  navigator.mediaSession.setActionHandler('nexttrack', volgende);
  navigator.mediaSession.setActionHandler('previoustrack', vorige);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run -s check:speler`
Expected: `speler: alle controles geslaagd`

- [ ] **Step 5: Typecheck**

Run: `npx tsc -b`
Expected: geen uitvoer (exit 0)

- [ ] **Step 6: Commit**

```bash
git add src/lib/speler.ts scripts/speler.check.ts package.json
git commit -m "Speler: één audio-element en afspeellijst voor de hele app

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: De spelerbalk

**Files:**
- Create: `src/components/Speler.tsx`
- Create: `src/components/speler.css`
- Modify: `src/App.tsx` (import en `<Speler />` direct na `<BottomNav pagina={pagina} />`, regel ± 333)

**Interfaces:**
- Consumes: `useSpeler`, `wissel`, `volgende`, `vorige`, `sluit` uit `src/lib/speler.ts`; CSS-variabele `--speler-hoogte`.
- Produces: `<Speler />` (default export), geen props.

- [ ] **Step 1: Write the component** — `src/components/Speler.tsx`:

```tsx
import { Pause, Play, RotateCcw, SkipBack, SkipForward, X } from 'lucide-react';
import { sluit, useSpeler, volgende, vorige, wissel } from '../lib/speler';
import './speler.css';

// De spelerbalk (spec psalmaudio): smal, direct boven de onderbalk, alleen als er iets in de speler staat. Titel van de
// psalm en van de lijst, vorige/volgende (alleen bij een lijst), afspelen/pauze en sluiten.
export default function Speler() {
  const s = useSpeler();
  if (!s.lijst.length) return null;
  const nr = s.lijst[s.index];
  const lijst = s.lijst.length > 1;
  const onder = s.melding ?? (lijst ? `${s.titel} · ${s.index + 1} van ${s.lijst.length}` : s.titel);
  return (
    <section className="speler" aria-label="Speler">
      <div className="speler-tekst">
        <b>Psalm {nr}</b>
        <span>{onder}</span>
      </div>
      <p className="sr-only" aria-live="polite">{`Psalm ${nr}${s.klaar ? ', afgelopen' : ''}`}</p>
      {lijst && (
        <button type="button" onClick={vorige} aria-label="Vorige psalm">
          <SkipBack aria-hidden="true" />
        </button>
      )}
      <button type="button" className="speler-hoofd" onClick={wissel} aria-label={s.klaar ? 'Opnieuw afspelen' : s.speelt ? 'Pauzeren' : 'Afspelen'}>
        {s.klaar ? <RotateCcw aria-hidden="true" /> : s.speelt ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
      {lijst && (
        <button type="button" onClick={volgende} disabled={s.index >= s.lijst.length - 1} aria-label="Volgende psalm">
          <SkipForward aria-hidden="true" />
        </button>
      )}
      <button type="button" onClick={sluit} aria-label="Speler sluiten">
        <X aria-hidden="true" />
      </button>
    </section>
  );
}
```

- [ ] **Step 2: Write the styles** — `src/components/speler.css`:

```css
/* Spelerbalk (Speler.tsx): direct boven de onderbalk, in de kleuren van de onderbalk. --speler-hoogte (lib/speler.ts)
   schuift pagina's en lagen op, zodat de balk niets bedekt. */
:root { --speler-hoogte: 0px; }
.speler { position: fixed; left: 0; right: 0; bottom: calc(60px + env(safe-area-inset-bottom)); z-index: 140; display: flex; align-items: center; gap: 2px; height: 56px; padding: 0 4px 0 14px; border-top: 1px solid rgba(216, 173, 99, .45); background: linear-gradient(180deg, #1c4b68, #103b59 60%, #09283d); box-shadow: 0 -4px 14px rgba(5, 18, 28, .35); color: #f6ead2; }
.speler-tekst { display: flex; flex: 1; flex-direction: column; min-width: 0; line-height: 1.2; }
.speler-tekst b { overflow: hidden; font-family: var(--font-lees); font-size: 17px; font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
.speler-tekst span { overflow: hidden; font-family: var(--font-lees); font-size: 14px; white-space: nowrap; text-overflow: ellipsis; color: rgba(246, 234, 210, .85); }
#top .speler button, .speler button { display: grid; flex: none; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; color: #f0c977; cursor: pointer; }
.speler button svg { width: 22px; height: 22px; stroke-width: 1.8; }
.speler .speler-hoofd svg { width: 26px; height: 26px; }
.speler button:disabled { opacity: .35; cursor: default; }
.speler button:focus-visible { outline: 3px solid #e8cf7a; outline-offset: -3px; }

/* Ruimte voor de balk: onderaan de pagina's, de lagen boven de onderbalk (Etmaal) en de volledige lagen (gebed, Psalter) */
@media (max-width: 767.98px) {
  #top#top { padding-bottom: calc(60px + var(--speler-hoogte) + env(safe-area-inset-bottom)) !important; }
  #top .em-laag { bottom: calc(60px + var(--speler-hoogte) + env(safe-area-inset-bottom)) !important; }
  .am-laag:not(.em-laag) { padding-bottom: var(--speler-hoogte); }
  /* In een volledige laag (die de onderbalk bedekt) zit de balk helemaal onderaan */
  html:has(.am-laag:not(.em-laag)) .speler { bottom: env(safe-area-inset-bottom); }
}
```

- [ ] **Step 3: Render the bar** — in `src/App.tsx`:

```tsx
import Speler from './components/Speler';
```

en direct na `<BottomNav pagina={pagina} />`:

```tsx
        <Speler />
```

- [ ] **Step 4: Typecheck and lint**

Run: `npx tsc -b && npx eslint src/components/Speler.tsx src/App.tsx`
Expected: geen fouten

- [ ] **Step 5: Tijdelijk starten om de balk te zien** — in de preview (390×844) in de browserconsole van de pagina:

```js
const m = await import('/src/lib/speler.ts'); m.speel([83, 84, 85], 'Negende uur');
```

Expected: balk boven de onderbalk met "Psalm 83" en "Negende uur · 1 van 3", geluid speelt.

- [ ] **Step 6: Controleer dat de balk niets bedekt** — in de console:

```js
scrollTo(0, 1e6); const nav = document.querySelector('.bottom-nav').getBoundingClientRect().top; const balk = document.querySelector('.speler').getBoundingClientRect(); ({ balkOnder: balk.bottom, nav, padding: getComputedStyle(document.getElementById('top')).paddingBottom })
```

Expected: `balkOnder === nav`, padding ± `116px`. Daarna op ✕: geluid stopt, balk weg, `getComputedStyle(document.documentElement).getPropertyValue('--speler-hoogte')` is `0px`.

- [ ] **Step 7: Commit**

```bash
git add src/components/Speler.tsx src/components/speler.css src/App.tsx
git commit -m "Spelerbalk boven de onderbalk

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Beluister dit uur

**Files:**
- Modify: `src/lib/gebedsweg.ts` (nieuwe export `luisterLijst`)
- Modify: `scripts/gebedsweg.check.ts`
- Modify: `src/components/Gebedsweg.tsx` (UurBegin, onder de keuze "Bid kort")
- Modify: `src/components/gebedsweg.css`

**Interfaces:**
- Consumes: `Onderdeel` (`src/lib/gebedsweg.ts`), `heeftOpname`, `speel` (`src/lib/speler.ts`), `naamVan` (`src/lib/etmaal.ts`).
- Produces: `luisterLijst(onderdelen: Onderdeel[], heeftOpname: (nr: number) => boolean): number[]`

- [ ] **Step 1: Write the failing test** — onderaan `scripts/gebedsweg.check.ts`, vóór `console.log`; voeg `luisterLijst` toe aan de import uit `../src/lib/gebedsweg` en importeer `heeftOpname` uit `../src/lib/speler`:

```ts
// Beluister dit uur: de psalmen met een opname, in de volgorde van het uur
assert.deepEqual(luisterLijst(uurMet('Negende Uur', 'negende-uur'), heeftOpname), [83, 84, 85]);
assert.deepEqual(luisterLijst(uurMet('Vespers', 'vespers'), heeftOpname), [103, 140, 129, 116]); // 141 zonder opname
assert.deepEqual(luisterLijst(onderdelenVan(uur('Metten'), mettenBestand, alles, true, false), heeftOpname), [37, 62, 87, 102, 142, 148, 149]);
assert.deepEqual(luisterLijst(onderdelenVan(uur('Metten'), mettenBestand, alles, true, true), heeftOpname), [37, 62, 87, 102, 142, 148, 149]); // 134/135 op zondag: geen opname
assert.deepEqual(luisterLijst([], heeftOpname), []);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run -s check:gebedsweg`
Expected: FAIL (`No matching export … "luisterLijst"`)

- [ ] **Step 3: Implement** — in `src/lib/gebedsweg.ts`, na `heelUurLabel`:

```ts
/** "Beluister dit uur" (spec psalmaudio): de psalmen van het uur (ook de Hexapsalm) die een opname hebben, in de volgorde
 *  van het uur. */
export function luisterLijst(onderdelen: Onderdeel[], heeftOpname: (nr: number) => boolean): number[] {
  return onderdelen.flatMap((o) => ((o.soort === 'psalm' || o.soort === 'hexapsalm') && heeftOpname(o.nr) ? [o.nr] : []));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run -s check:gebedsweg`
Expected: `gebedsweg: alle controles geslaagd`

- [ ] **Step 5: De keuze in de gebedsweg** — in `src/components/Gebedsweg.tsx`: voeg `Headphones` toe aan de `lucide-react`-import, `luisterLijst` aan de import uit `../lib/gebedsweg`, en `import { heeftOpname, speel } from '../lib/speler';`. In `UurBegin`, direct na de `<a className="gw-keuze is-sober" … Bid kort …</a>`:

```tsx
          {/* Beluister dit uur: de psalmen van dit uur met een opname achter elkaar (spelerbalk onderaan) */}
          {luister.length > 0 && (
            <button type="button" className="gw-keuze is-sober gw-luister" onClick={() => speel(luister, naamVan(d))}>
              <b>Beluister dit uur</b>
              <span className="gw-keuze-onder">{`${luister.length} van ${aantalPsalmen} psalmen als opname`}</span>
              <Headphones className="gw-keuze-pijl" aria-hidden="true" />
            </button>
          )}
```

en bovenin `UurBegin` (na `const kort = …`):

```tsx
  const luister = delen ? luisterLijst(delen, heeftOpname) : [];
  const aantalPsalmen = delen?.filter((o) => o.soort === 'psalm' || o.soort === 'hexapsalm').length ?? 0;
```

- [ ] **Step 6: Knopstijl** — onderaan `src/components/gebedsweg.css`:

```css
/* "Beluister dit uur" is een knop (geen link): dezelfde vorm als de andere keuzes */
#top#top#top#top#top#top#top#top#top button.gw-keuze { width: 100%; font: inherit; color: inherit; cursor: pointer; }
```

- [ ] **Step 7: Controleer in de preview** — `http://localhost:5173/#etmaal/negende-uur/bid` op 390×844:

Expected: derde keuze "Beluister dit uur" met "3 van 3 psalmen als opname"; tik → balk "Psalm 83 · Negende uur · 1 van 3"; op `#etmaal/zesde-uur/bid` staat "1 van 3 psalmen als opname".

- [ ] **Step 8: Commit**

```bash
git add src/lib/gebedsweg.ts scripts/gebedsweg.check.ts src/components/Gebedsweg.tsx src/components/gebedsweg.css
git commit -m "Gebedsweg: Beluister dit uur

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Luisterknoppen bij een losse psalm

**Files:**
- Modify: `src/components/PsalterMobiel.tsx` (`LeesKop` en `PsalterLezer`)
- Modify: `src/components/psalter-mobiel.css`
- Modify: `src/components/Gebedsweg.tsx` (`PsalmStap`, `HexapsalmStap`)
- Modify: `src/components/gebedsweg.css`
- Modify: `src/lib/psalmAudio.ts`

**Interfaces:**
- Consumes: `speel`, `wissel`, `useSpeler`, `heeftOpname` uit `src/lib/speler.ts`; `PSALMEN` (`audioSrc`).
- Produces: `LuisterKnop` (named export uit `src/components/Speler.tsx`): `({ nr, titel }: { nr: number; titel: string }) => JSX.Element | null`.

- [ ] **Step 1: De knop** — voeg toe aan `src/components/Speler.tsx` (en `Headphones` aan de import):

```tsx
/** "Luister" bij een losse psalm: start de speler met alleen deze psalm; speelt hij al, dan pauzeren/hervatten. */
export function LuisterKnop({ nr, titel }: { nr: number; titel: string }) {
  const s = useSpeler();
  if (!heeftOpname(nr)) return null;
  const deze = s.lijst.length === 1 && s.lijst[0] === nr;
  const speelt = deze && s.speelt;
  return (
    <button type="button" className="luister-knop" aria-pressed={speelt} onClick={() => (deze ? wissel() : speel([nr], titel))}>
      {speelt ? <Pause aria-hidden="true" /> : <Headphones aria-hidden="true" />}
      <span>{speelt ? 'Pauzeer' : `Luister naar Psalm ${nr}`}</span>
    </button>
  );
}
```

De imports bovenaan `Speler.tsx` worden:

```tsx
import { Headphones, Pause, Play, RotateCcw, SkipBack, SkipForward, X } from 'lucide-react';
import { heeftOpname, sluit, speel, useSpeler, volgende, vorige, wissel } from '../lib/speler';
``` Stijl in `src/components/speler.css`:

```css
/* "Luister naar Psalm …" (Psalter en gebed): een rustige knop in de stijl van de keuzes */
#top .luister-knop, .luister-knop { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin: 6px auto 12px; padding: 0 16px; border: 1px solid rgba(176, 126, 37, .6); border-radius: 999px; background: rgba(255, 249, 235, .55); font-family: var(--font-lees); font-size: 16px; color: #6e4a20; cursor: pointer; }
.luister-knop svg { width: 18px; height: 18px; color: #7d5218; }
html.lees-nacht .luister-knop, .gw.is-nacht .luister-knop { border-color: rgba(217, 181, 110, .5); background: rgba(255, 250, 238, .06); color: #e9dcc0; }
.luister-knop:focus-visible { outline: 3px solid #7d5218; outline-offset: 2px; }
```

- [ ] **Step 2: Psalter** — in `PsalterLezer` (`src/components/PsalterMobiel.tsx`): na `<Sierlijn />` in de `<header className="pm-lees-kop">`:

```tsx
          <LuisterKnop nr={psalm.septuagintNumber} titel="Psalter" />
```

Importeer `import { LuisterKnop } from './Speler';`. In `LeesKop`: geef geen `audioSrc` meer door aan `Leesbediening` (één speler) en pas het label aan:

```tsx
            <button type="button" className="am-knopje am-aa" aria-expanded={bediening} aria-label="Tekstgrootte en avondweergave" onClick={() => setBediening((b) => !b)}>
```

```tsx
      {bediening && <Leesbediening className="am-lb" />}
```

en verwijder de prop `audioSrc` uit de aanroep `<LeesKop … audioSrc={…} />` en uit de props van `LeesKop`.

- [ ] **Step 3: Gebedsweg** — in `PsalmStap` en `HexapsalmStap` (`src/components/Gebedsweg.tsx`), direct na `<Sierlijn />`:

```tsx
      <LuisterKnop nr={nr} titel={naamVan(d)} />
```

`PsalmStap` en `HexapsalmStap` kennen `d` niet: geef `d` mee vanuit `StapInhoud` (`<PsalmStap nr={stap.nr} titel={stap.titel} d={d} />`, `<HexapsalmStap nr={stap.nr} d={d} />`) en laat `StapInhoud` `d` ontvangen (`<StapInhoud stap={stappen…} d={d} />` in `Stap`). Typen: `{ nr: number; titel: string; d: ServiceMapping }` en `{ nr: number; d: ServiceMapping }`. Importeer `LuisterKnop` uit `./Speler`.

- [ ] **Step 4: De oude hook gebruikt de speler** — vervang de inhoud van `src/lib/psalmAudio.ts`:

```ts
import { PSALMEN } from './psalmen';
import { speel, useSpeler, wissel } from './speler';

// Afspelen van een psalm-opname via de ene speler van de app (lib/speler.ts): nooit twee opnames tegelijk.
// Voor plekken die nog een bron (audioSrc) doorgeven in plaats van een psalmnummer.
export function usePsalmAudio(src: string | undefined) {
  const s = useSpeler();
  const nr = src ? PSALMEN.find((p) => p.audioSrc === src)?.septuagintNumber : undefined;
  const deze = !!nr && s.lijst.length === 1 && s.lijst[0] === nr;
  return {
    beschikbaar: !!nr,
    speelt: deze && s.speelt,
    positie: 0,
    duur: 0,
    wissel: () => {
      if (!nr) return;
      if (deze) wissel();
      else speel([nr], 'Psalter');
    },
  };
}
```

- [ ] **Step 5: Typecheck, lint, checks**

Run: `npx tsc -b && npx eslint src/components/Speler.tsx src/components/PsalterMobiel.tsx src/components/Gebedsweg.tsx src/lib/psalmAudio.ts && npm run -s check:speler && npm run -s check:gebedsweg && npm run -s check:psalmen`
Expected: geen fouten; drie keer "alle controles geslaagd"

- [ ] **Step 6: Controleer in de preview** (390×844):
  1. `#psalmen/84`: knop "Luister naar Psalm 84" onder de titel → balk "Psalm 84 · Psalter"; nogmaals tikken: pauze.
  2. `#psalmen/69` (alleen opname): knop staat er, de melding dat de tekst nog volgt ook.
  3. Start "Beluister dit uur" in het Negende uur en tik daarna in het Psalter op "Luister naar Psalm 50": de balk toont nu alleen "Psalm 50 · Psalter" en er is maar één opname te horen (de lijst van het uur is vervangen).
  4. `#etmaal/negende-uur/bid/heel/1`: knop bij Psalm 84; met de balk open blijft de knop "Amen" boven de balk (meet `document.querySelector('.gw-verder').getBoundingClientRect().bottom < document.querySelector('.speler').getBoundingClientRect().top`).

- [ ] **Step 7: Commit**

```bash
git add src/components/Speler.tsx src/components/speler.css src/components/PsalterMobiel.tsx src/components/Gebedsweg.tsx src/components/gebedsweg.css src/lib/psalmAudio.ts
git commit -m "Luisterknop bij een psalm in het Psalter en in het gebed

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Eindcontrole en push

**Files:** geen nieuwe.

- [ ] **Step 1: Alle checks en de build**

Run: `for c in speler gebedsweg psalmen zoeken dagthema; do npm run -s check:$c | tail -1; done; npm run -s build | tail -1`
Expected: vijf keer "geslaagd"; `✓ built`

- [ ] **Step 2: Preview op 320×640 en met 150% zoom** — op `#etmaal/negende-uur/bid` "Beluister dit uur" starten:

Expected: balk past (titel afgekapt met "…", knoppen 44 px), geen horizontale scroll (`document.documentElement.scrollWidth <= clientWidth`), laatste regel van de pagina boven de balk.

- [ ] **Step 3: Doorspelen bij wisselen van pagina** — tijdens het afspelen naar `#vandaag` en `#kalender`:

Expected: geluid gaat door, balk blijft staan.

- [ ] **Step 4: Push**

```bash
git push
```

- [ ] **Step 5: Melden wat alleen op een telefoon te controleren is** — afspelen met het scherm uit en de knoppen op het vergrendelscherm (Media Session).
