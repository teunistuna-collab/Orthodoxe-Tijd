# Donkere modus voor de hele app — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eén instelling (Systeem/Licht/Donker) maakt de hele mobiele app donker, met een maantje rechtsboven in de vijf kopbalken.

**Architecture:** `lib/leesvoorkeur.ts` beslist (puur, getest) of het donker is en zet `html.donker` + `html.lees-nacht` + `theme-color`. Een nieuw stylesheet `src/components/donker.css` (als laatste geïmporteerd) bevat alle donkere regels onder `html.donker`: eerst de gedeelde kleurvariabelen herdefiniëren, dan per pagina de vaste kleuren. Het lichte ontwerp verandert niet.

**Tech Stack:** React 19 + TypeScript + Vite; CSS; checks met `esbuild` + `node:assert`.

**Spec:** `docs/superpowers/specs/2026-11-29-donkere-modus-design.md` · Voorbeeld: `docs/mockups/donkere-modus/vandaag-donker.jpg`, `vandaag-donker-onder.jpg`

## Global Constraints

- Palet (letterlijk uit de spec): pagina `#17110d`; kaarten/rijen/velden `#2a1f17`; rand `rgba(201, 160, 82, .45)`; hoofdtekst `#efe4cc`; gedempt `#cdbd9c`; goud `#d9b56c`; onderbalk `#221913` → `#120d0a`, actief `#e6c072`, overige `rgba(230, 214, 182, .72)`; diepste vlak `#0e0a08`.
- Textuur: papyrus/perkament blijft zichtbaar via `background-color` + `background-blend-mode: multiply`.
- `theme-color`: licht `#160b08`, donker `#0e0a08`.
- Foto's, banners en iconen ongewijzigd; alleen lijniconen uit `public/images/vandaag/iconen/` lichter goud getint (`filter: sepia(.6) saturate(1.6) brightness(2.1) contrast(.9)`); lichte sfeerfoto's als achtergrond gedimd (`brightness(.42) sepia(.35) saturate(.9)`).
- Contrast: tekst ≥ 4,5:1, grote tekst en bediening ≥ 3:1.
- Geen nieuwe onderdelen behalve het maantje; geen zware randen of symbolen.
- Maantje: lucide `Moon`/`Sun`, ≥ 44 × 44 px, `aria-label="Donkere modus"` + `aria-pressed`.
- Instellingenscherm: titel "Licht of donker", uitleg "Voor de hele app".
- Selectorvoorvoegsel in donker.css (wint van de bestaande `#top#top…`-regels): `html.donker #top#top#top#top#top#top#top#top#top#top#top#top` (hierna **P**); gebruik `!important` alleen waar de lichte regel het ook heeft.
- Werk in `ot17/` op `main`; commits eindigen met `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Flits van licht bij het openen in donker: de klasse moet op `<html>` staan vóór de eerste weergave (inline script in `index.html`, Task 1).
- Telefoon schakelt tijdens gebruik naar donker terwijl de keuze `systeem` is: de app volgt direct (bestaande `matchMedia`-luisteraar, Task 1-test via `isDonker`).
- Wie ooit de tekstgrootte wijzigde, heeft `kleurweergave = 'licht'` opgeslagen en blijft licht (geen systeem): bedoeld (eigen keuze blijft); Task 1 test dat een opgeslagen waarde voorgaat.
- Avondweergave ("Aa") in een leesvenster terwijl de app al donker is: geen dubbele omkering (Task 5, de `invert`-regel geldt niet onder `html.donker`).
- Een pagina of venster met een vaste lichte kleur die nergens in de lijsten staat: de contrastscan per route (Task 6) moet hem vinden.

---

### Task 1: De voorkeur — Systeem als standaard, `html.donker` en `theme-color`

**Files:**
- Modify: `src/lib/leesvoorkeur.ts`
- Modify: `index.html` (inline script in `<head>`)
- Create: `scripts/leesvoorkeur.check.ts`
- Modify: `package.json` (script `check:leesvoorkeur`)

**Interfaces:**
- Produces: `kleurUitOpslag(opgeslagen: string | null, oudeNacht: string | null): Kleurweergave`; `isDonker(kleur: Kleurweergave, systeemDonker: boolean): boolean`; `naMaantje(nuDonker: boolean): Kleurweergave`; `wisselDonker(): void` (het maantje); `wisselNacht` blijft bestaan en doet hetzelfde.

- [ ] **Step 1: Write the failing test** — `scripts/leesvoorkeur.check.ts`:

```ts
// Controle van de kleurweergave (lib/leesvoorkeur.ts). Draaien: npm run check:leesvoorkeur
import assert from 'node:assert/strict';
import { isDonker, kleurUitOpslag, naMaantje } from '../src/lib/leesvoorkeur';

// Standaard: de telefoon volgen
assert.equal(kleurUitOpslag(null, null), 'systeem');
// Een opgeslagen keuze gaat voor (ook 'licht' van wie ooit de tekstgrootte wijzigde)
assert.equal(kleurUitOpslag('licht', null), 'licht');
assert.equal(kleurUitOpslag('donker', null), 'donker');
assert.equal(kleurUitOpslag('systeem', '1'), 'systeem');
// Oude sleutel lees-nacht zonder kleurweergave: donker
assert.equal(kleurUitOpslag(null, '1'), 'donker');
// Onzin valt terug op systeem
assert.equal(kleurUitOpslag('paars', null), 'systeem');
// Systeem volgt de telefoon
assert.equal(isDonker('systeem', true), true);
assert.equal(isDonker('systeem', false), false);
assert.equal(isDonker('licht', true), false);
assert.equal(isDonker('donker', false), true);
// Het maantje: van wat nu zichtbaar is naar het andere
assert.equal(naMaantje(true), 'licht');
assert.equal(naMaantje(false), 'donker');

console.log('leesvoorkeur: alle controles geslaagd');
```

`package.json`:

```json
"check:leesvoorkeur": "esbuild scripts/leesvoorkeur.check.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/leesvoorkeur.check.mjs --log-level=warning && node node_modules/.cache/leesvoorkeur.check.mjs",
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run -s check:leesvoorkeur`
Expected: FAIL (`No matching export … "isDonker"` of een `document is not defined`).

- [ ] **Step 3: Implement** — in `src/lib/leesvoorkeur.ts`:
  - Header-commentaar aanpassen: de kleurweergave geldt voor de hele app (klasse `donker`), standaard `systeem`.
  - Pure functies toevoegen en gebruiken:

```ts
export const kleurUitOpslag = (opgeslagen: string | null, oudeNacht: string | null): Kleurweergave =>
  opgeslagen === 'systeem' || opgeslagen === 'licht' || opgeslagen === 'donker' ? opgeslagen : oudeNacht ? 'donker' : 'systeem';
export const isDonker = (kleur: Kleurweergave, systeemDonker: boolean) => (kleur === 'systeem' ? systeemDonker : kleur === 'donker');
export const naMaantje = (nuDonker: boolean): Kleurweergave => (nuDonker ? 'licht' : 'donker');
```

  - `nachtVoor` wordt `(kleur) => isDonker(kleur, systeemDonker())`; in `lees()`: `const kleur = kleurUitOpslag(localStorage.getItem('kleurweergave'), localStorage.getItem('lees-nacht'));`; de `catch` geeft `kleur: 'systeem', nacht: systeemDonker()`.
  - `pasToe()` alleen als `document` bestaat (node-checks), en ook:

```ts
  html.classList.toggle('donker', voorkeur.nacht);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', voorkeur.nacht ? '#0e0a08' : '#160b08');
```

  - `export const wisselDonker = () => zetKleur(naMaantje(voorkeur.nacht));` en `export const wisselNacht = wisselDonker;`.
  - `index.html`, direct na `<meta name="theme-color" …>`: een inline script dat vóór de eerste weergave hetzelfde beslist (geen flits):

```html
    <script>try{var k=localStorage.getItem('kleurweergave'),n=localStorage.getItem('lees-nacht');k=k==='systeem'||k==='licht'||k==='donker'?k:n?'donker':'systeem';var d=k==='donker'||(k==='systeem'&&matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('donker','lees-nacht');document.querySelector('meta[name=theme-color]').setAttribute('content','#0e0a08')}}catch(e){}</script>
```

- [ ] **Step 4: Run tests**

Run: `npm run -s check:leesvoorkeur && npx tsc -b && npx eslint src/lib/leesvoorkeur.ts scripts/leesvoorkeur.check.ts`
Expected: "leesvoorkeur: alle controles geslaagd", geen fouten.

- [ ] **Step 5: Commit**

```bash
git add src/lib/leesvoorkeur.ts index.html scripts/leesvoorkeur.check.ts package.json
git commit -m "Kleurweergave voor de hele app: standaard systeem, html.donker en theme-color

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Het maantje in de vijf kopbalken en de tekst in Instellingen

**Files:**
- Create: `src/components/DonkerKnop.tsx`
- Create: `src/components/donker.css` (alleen de knop; Task 3 vult aan)
- Modify: `src/App.tsx` (import `./components/donker.css` als láátste stylesheet, na `ontwerp.css`)
- Modify: `src/components/Vandaag.tsx` (in `.vg-balk`, vóór de zoekknop), `Kalender.tsx` (`.km-banner`), `Bidden.tsx` (`.bd-banner`), `Cycli.tsx` (banner met `.vg-ontdek-merk`), `Meer.tsx` (banner met `.mm-merk`)
- Modify: `src/components/InstellingenMobiel.tsx` (scherm `Kleur` en de regel in het overzicht)

**Interfaces:**
- Consumes: `wisselDonker`, `useLeesvoorkeur().nacht` (Task 1).
- Produces: `<DonkerKnop className?: string />`.

- [ ] **Step 1: Component** — `src/components/DonkerKnop.tsx`:

```tsx
import { Moon, Sun } from 'lucide-react';
import { useLeesvoorkeur, wisselDonker } from '../lib/leesvoorkeur';

// Het maantje (spec donkere-modus): rechtsboven in de kopbalk van de hoofdpagina's; één tik wisselt licht en donker voor
// de hele app en onthoudt dat (terug naar "Systeem" in Instellingen).
export default function DonkerKnop({ className = '' }: { className?: string }) {
  const { nacht } = useLeesvoorkeur();
  return (
    <button type="button" className={`donker-knop ${className}`} onClick={wisselDonker} aria-label="Donkere modus" aria-pressed={nacht}>
      {nacht ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}
```

`src/components/donker.css` (begin):

```css
/* Donkere modus voor de hele app (spec docs/superpowers/specs/2026-11-29-donkere-modus-design.md). Alles onder html.donker;
   P = html.donker #top×12 (wint van de bestaande #top#top…-regels). Het lichte ontwerp staat elders en verandert niet. */

/* Het maantje: zelfde maat en schaduw als het zoekvergrootglas op Vandaag (.vg-zoek) */
.donker-knop { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--am-ivoor, #f4e6c8); cursor: pointer; }
.donker-knop svg { width: 22px; height: 22px; stroke-width: 1.6; filter: drop-shadow(0 1px 4px rgba(0, 0, 0, .6)); }
.donker-knop:focus-visible { outline: 3px solid #e0b95a; outline-offset: 2px; }
/* In een banner (Kalender, Bidden, Ontdek, Meer): rechtsboven, op de hoogte van "Orthodoxe Tijd" */
.donker-knop.is-hoek { position: absolute; top: 4px; right: 6px; z-index: 4; }
```

- [ ] **Step 2: Plaatsen** — Vandaag: in `.vg-balk` een groepje rechts:

```tsx
          <span className="vg-balk-rechts"><DonkerKnop /><button type="button" onClick={openZoeken} className="vg-zoek" aria-label="Zoeken"><Search aria-hidden="true" /></button></span>
```

met in donker.css `.vg-balk-rechts { display: inline-flex; align-items: center; }`. Kalender, Bidden, Ontdek, Meer: direct na de `am-merk`-regel `<DonkerKnop className="is-hoek" />` (de banners zijn `position: relative`; controleer dat met `getComputedStyle` en zet anders in donker.css de betreffende banner op `position: relative`). Stem `top` per banner af zodat het pictogram op één lijn staat met "Orthodoxe Tijd" (`.am-merk` staat op 14–30 px).

- [ ] **Step 3: Instellingen** — in `Kleur()`: `<Scherm titel="Licht of donker" onder="Voor de hele app" label="Licht of donker" …>`; in het overzicht de regel `titel="Licht of donker"`. Keuzevolgorde `KLEUREN`: Systeem (bovenaan, label "Systeem (standaard)"), Licht, Donker.

- [ ] **Step 4: Verify**

Run: `npx tsc -b && npx eslint src/components/DonkerKnop.tsx src/components/Vandaag.tsx src/components/Kalender.tsx src/components/Bidden.tsx src/components/Cycli.tsx src/components/Meer.tsx src/components/InstellingenMobiel.tsx`
Expected: geen fouten.
Preview (390×844): op alle vijf hoofdpagina's staat rechtsboven een maan (44×44); een tik zet `html.donker` aan (`aria-pressed="true"`, nu een zon), nog een tik uit; na herladen blijft de keuze. Instellingen → "Licht of donker" toont de gekozen stand.

- [ ] **Step 5: Commit**

```bash
git add src/components/DonkerKnop.tsx src/components/donker.css src/App.tsx src/components/Vandaag.tsx src/components/Kalender.tsx src/components/Bidden.tsx src/components/Cycli.tsx src/components/Meer.tsx src/components/InstellingenMobiel.tsx
git commit -m "Maantje in de kopbalken; Instellingen: Licht of donker voor de hele app

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Donkere basis en Vandaag

**Files:**
- Modify: `src/components/donker.css`

**Interfaces:**
- Consumes: `html.donker` (Task 1), import-volgorde (Task 2).

- [ ] **Step 1: Kleurvariabelen herdefiniëren** (dekt de ~500 plekken die variabelen gebruiken):

```css
html.donker { color-scheme: dark; background: #120d0a; }
html.donker :is(:root, body, .vg, .vm2, .am, .am-lees, .ism, .ism-laag, .pm, .pm .psalm-controls, .km, .bd, .mm, .gm, .gw, .em, .em-laag) {
  --inkt: #efe4cc; --pc-ink: #efe4cc; --gedempt: #cdbd9c; --goud-pijl: #d9b56c; --papyrus: #17110d; --ivoor: #efe4cc;
  --color-ink: #efe4cc; --color-ink-soft: #cdbd9c; --color-gold-deep: #d9b56c; --ot-ink: #efe4cc; --lijn: rgba(201, 160, 82, .45); --lijn-zacht: rgba(201, 160, 82, .25); --kaartrand: rgba(201, 160, 82, .45); --focus: #e0b95a; --gw-accent: #d9b56c;
  --knop-vlak: linear-gradient(rgba(42, 31, 23, .92), rgba(42, 31, 23, .92)), url(/images/ui/perkament.webp) center/cover;
}
html.donker body { background-color: #17110d; color: #efe4cc; }
html.donker ::selection { background: rgba(217, 181, 108, .35); color: inherit; }
html.donker { caret-color: #d9b56c; }
```

- [ ] **Step 2: Vlakken met papyrus/perkament** (achtergrond van alle pagina's en kaarten):

```css
P .min-h-screen::before, P .vg, P .vg-papier::before { background-color: #17110d !important; background-blend-mode: multiply !important; }
P .vm2-kaart, P .vm2-pijlgebed::before { background-color: #2a1f17 !important; background-blend-mode: multiply !important; }
P .vm2-kaart { border-color: rgba(201, 160, 82, .45) !important; }
```

(schrijf **P** voluit als `html.donker #top#top#top#top#top#top#top#top#top#top#top#top`).

- [ ] **Step 3: Vandaag-specifiek** — tekst die vaste kleuren gebruikt (zie de hexwaarden `#2b1d12`, `#4a3826`, `#3d2c1c`, `#7a6248`, `#6a4a24`, `#7d5218` in `vandaag-mobiel.css`/`Vandaag.css`):

```css
P .vm2 :is(.vm2-tekst b, .vm2-groot, .vm2-pijlgebed b, .vg-sub, .bv-rij b) { color: #efe4cc !important; }
P .vm2 :is(.vm2-tekst > span, .vm2-kernvers, .vm2-uur .vm2-tekst > span:not(.vm2-label)) { color: #cdbd9c !important; }
P .vm2 :is(h2.vm2-label, .vm2-kader-label, .vm2-kerklabel, .vm2-scheiding p, .vm2-pijl, .vm2-kader-actie, .bv-meer, .bv-fase-label) { color: #d9b56c !important; }
P .vm2-rijen li + li, P .vm2-kerklabel { border-color: rgba(201, 160, 82, .35) !important; }
P img[src*="/images/vandaag/iconen/"] { filter: sepia(.6) saturate(1.6) brightness(2.1) contrast(.9); }
P .vg-stilte-achter { filter: brightness(.42) sepia(.35) saturate(.9); }
P .vg-stilte-tekst { color: #e3c787 !important; }
```

- [ ] **Step 4: Onderbalk, focus en schuifbalk (overal)**:

```css
P .bottom-nav { background: #14100d linear-gradient(180deg, #221913, #120d0a) !important; border-top-color: rgba(201, 160, 82, .4) !important; }
P .bottom-nav a { color: rgba(230, 214, 182, .72) !important; }
P .bottom-nav a.is-actief { color: #e6c072 !important; }
P :is(a, button, [role="switch"], input):focus-visible { outline-color: #e0b95a !important; }
html.donker { scrollbar-color: #5a4630 #17110d; }
```

- [ ] **Step 5: Contrastscan Vandaag** — in de preview (390×844, `html.donker` aan via het maantje) deze scan draaien (javascript-tool) en elke gemelde regel in donker.css oplossen tot de lijst leeg is (hoofd- en kaarttekst; tekst op foto's mag wegvallen uit de scan):

```js
const p=c=>{const m=c.match(/rgba?\(([^)]+)\)/);const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return{r:v[0],g:v[1],b:v[2],a:v[3]??1}};
const L=({r,g,b})=>{const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const achter=e=>{for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage.includes('url(')&&!/papyrus|perkament/.test(s.backgroundImage))return null;const b=p(s.backgroundColor);if(b.a>.5)return b;}return{r:23,g:17,b:13}};
const fout=[];const w=document.createTreeWalker(document.querySelector('#top'),NodeFilter.SHOW_TEXT);
while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.textContent.trim()||!e.getClientRects().length||e.closest('.sr-only,[aria-hidden=true],.vg-kop,.am-banner,.km-banner,.bd-banner'))continue;const bg=achter(e);if(!bg)continue;const c=p(getComputedStyle(e).color);const r=(Math.max(L(c),L(bg))+.05)/(Math.min(L(c),L(bg))+.05);const groot=parseFloat(getComputedStyle(e).fontSize)>=24;if(r<(groot?3:4.5))fout.push([t.textContent.trim().slice(0,30),e.className.toString().slice(0,40),getComputedStyle(e).color,r.toFixed(2)]);}
fout
```

Expected: `[]` voor `#vandaag` (boven en na scrollen), ook met "Vanaf de vespers" en een open spelerbalk.

- [ ] **Step 6: Schermafbeeldingen** van Vandaag boven en onder in donker naast `docs/mockups/donkere-modus/vandaag-donker*.jpg`; licht ongewijzigd (maantje uit: zelfde beeld als vóór deze taak).

- [ ] **Step 7: Commit**

```bash
git add src/components/donker.css
git commit -m "Donkere modus: basis (kleuren, onderbalk) en Vandaag

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Kalender, Bidden, Ontdek en Meer

**Files:**
- Modify: `src/components/donker.css` (een blok per pagina, met kopcommentaar)

- [ ] **Step 1: Kalender** — bekende vaste kleuren in `kalender-mobiel.css`: `.km` (`#f3e4c6` + papyrus), `.km-maand, .km-dag` (rand `rgba(185,148,85,.7)`, papyrus-achtergrond), `.km-regel-beeld` (`rgba(226,204,166,.55)`, tekst `#5d4630`), dagcellen en weekdagen. Begin:

```css
/* Kalender */
P .km { background-color: #17110d !important; background-blend-mode: multiply !important; }
P :is(.km-maand, .km-dag) { background-color: #2a1f17 !important; background-blend-mode: multiply !important; border-color: rgba(201, 160, 82, .45) !important; }
P .km-regel-beeld { background: rgba(217, 181, 108, .1) !important; border-color: rgba(201, 160, 82, .45) !important; color: #d9b56c !important; }
```

Daarna de contrastscan (Task 3, Step 5) op `#kalender` (ook na een andere dag en maand kiezen) en elke melding oplossen. Let op: de gekozen dag (donkere cirkel) en zondagen (rood) moeten herkenbaar blijven; rood op donker lichter maken tot ≥ 4,5:1 (bijv. `#e07a6e`).

- [ ] **Step 2: Bidden** — `.bd` en `.bd-kaarten` (papyrus), de kaart Huidige gebedsuur (`.vm2-kaart`, al gedekt), de rijen `.ov-rij` (gedeeld met Ontdek, `ontwerp.css`):

```css
/* Bidden en Ontdek: de gedeelde rijen */
P :is(.bd, .bd-kaarten) { background-color: #17110d !important; background-blend-mode: multiply !important; }
P .ov-rij { color: #efe4cc !important; border-color: rgba(201, 160, 82, .35) !important; }
P .ov-rij .ov-tekst > span { color: #cdbd9c !important; }
P :is(.ov-pijl, .bd-ander) { color: #d9b56c !important; }
```

Contrastscan op `#bidden`.

- [ ] **Step 3: Ontdek** (`#cycli`, `Cycli.tsx`/`ontwerp.css`: groepen met ronde beelden en infoproza) en **Meer** (`#meer`, `meer-mobiel.css`: `.mm` papyrus). Per pagina: achtergrond `#17110d` + multiply, regels/kaarten `#2a1f17`, tekst via de scan. Ronde beelden blijven ongewijzigd.

- [ ] **Step 4: Verify** — contrastscan leeg op `#kalender`, `#bidden`, `#cycli`, `#meer` (390 en 320 px); schermafbeeldingen; licht ongewijzigd.

- [ ] **Step 5: Commit**

```bash
git add src/components/donker.css
git commit -m "Donkere modus: Kalender, Bidden, Ontdek en Meer

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Lagen, leesweergaven, pop-ups en de rest

**Files:**
- Modify: `src/components/donker.css`

- [ ] **Step 1: Leesweergaven** — de bestaande avondweergave keert `.lees-vlak` om (`index.css`, Bouw 74). Onder `html.donker` die omkering uitschakelen en het palet gebruiken:

```css
/* Leesweergaven: geen omkering maar het warme palet */
P .lees-vlak, P .lees-vlak :is(img, .leesbediening) { filter: none !important; }
P :is(.am-lees, .am-lees-vlak, .pm-lees, .gw, .exact-modal-paper) { background-color: #17110d !important; background-blend-mode: multiply !important; color: #efe4cc; }
```

Controleer gebedsweg (`#etmaal/vespers/bid`, `…/bid/heel/1`, `…/bid/einde`, kort), Psalter-lezer (`#psalmen/50`, kathisma), Jezusgebed (`#adem/bidden`, `#adem/lees/jezusgebed`) en gebeden: tekst ivoor, versnummers en initialen goud, de Hexapsalm-aanwijzingen leesbaar.

- [ ] **Step 2: Lagen boven de onderbalk** (`.em-laag`): Etmaal-dienst, Week/Jaar-dag, Feesten, Heiligen (en Onze heiligen), Vasten, Geboorte- en Paschacyclus, Gebeden, Boeken, Instellingen (`.ism`, schakelaars en keuzes zichtbaar in aan/uit-stand), het pijlgebed. Per laag: achtergrond, kaarten, tekst via de scan.

- [ ] **Step 3: Pop-ups en overig** — `Modal` (dagvensters, lezingen, heiligen, icoon van de dag, `.exact-modal-paper`), Zoeken (`.zoek-paneel`, `.zoek-achtergrond`), de spelerbalk en de keuzelijst gebedsuren (al donker: alleen nakijken), het intro- en offline-scherm (al donker), de meldingen in Instellingen.

- [ ] **Step 4: Verify** — voor elke route uit de lijst in Task 6 in donker de contrastscan leeg; geen lichte vlakken (perkament) zichtbaar; avondweergave via "Aa" schakelt de hele app (geen dubbele omkering).

- [ ] **Step 5: Commit**

```bash
git add src/components/donker.css
git commit -m "Donkere modus: leesweergaven, lagen, pop-ups en overige schermen

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Eindcontrole

- [ ] **Step 1:** Alle checks en de build:

Run: `for c in $(node -e "console.log(Object.keys(require('./package.json').scripts).filter(k=>k.startsWith('check:')).join(' '))"); do npm run -s $c >/dev/null 2>&1 || echo "FAIL $c"; done; npx eslint . ; npm run -s build | tail -1`
Expected: geen `FAIL`, geen lintfouten, `✓ built`.

- [ ] **Step 2:** Routes in donker (390×844), per route de contrastscan uit Task 3 Step 5 → leeg:
`vandaag, vandaag/pijlgebed, kalender, bidden, cycli, meer, adem, adem/bidden, adem/vormen, adem/lees/jezusgebed, etmaal, etmaal/vespers, etmaal/vespers/bid, etmaal/vespers/bid/heel/1, etmaal/vespers/bid/einde, week, week/maandag, jaar, pascha, pascha/cyclus, geboorte, geboorte/cyclus, feesten, feesten/groot, heiligen, heiligen/onze/toevoegen, vasten, vasten/wekelijks, psalmen, psalmen/50, psalmen/kathisma/3, gebeden, boeken, instellingen, instellingen/kleur, instellingen/gebedsuren, instellingen/herinneringen, bronnen`.

- [ ] **Step 3:** Licht ongewijzigd: schermafbeeldingen van de vijf hoofdpagina's in licht vergelijken met de stand vóór Task 1 (alleen het maantje erbij).

- [ ] **Step 4:** Systeem: met `resize_window colorScheme: 'dark'` en keuze Systeem is de app donker zonder tik; met `light` licht; geen lichte flits bij herladen in donker.

- [ ] **Step 5:** `git push` — alleen na "push" van de gebruiker.
