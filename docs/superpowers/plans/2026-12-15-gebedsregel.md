# Persoonlijke gebedsregel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Een eigen ochtend- en avondregel samenstellen uit de gebeden van de app, als uitnodiging op Vandaag, zonder iets bij te houden.

**Architecture:** Opschonen, moment en onderregel staan zonder React in `src/lib/gebedsregel.ts` (gecontroleerd door `scripts/gebedsregel.check.ts`); opslag in `src/lib/gebedsregelOpslag.ts` volgens het patroon van `gedachtenisOpslag.ts`. De pagina `#gebedsregel` (samenstellen) en `#gebedsregel/<moment>[/n]` (bidden, via `Gebedshoek`) staan in `src/components/Gebedsregel.tsx`.

**Tech Stack:** React 19, TypeScript, Vite; controles met `node:assert` via esbuild (`npm run check:gebedsregel`).

**Spec:** `docs/superpowers/specs/2026-12-15-gebedsregel-design.md`

## Global Constraints

- Geen vinkjes, reeksen, geschiedenis, meldingen; voortgang wordt nergens bewaard.
- Vaste zin: "Stel je regel samen met je biechtvader. Lukt het een dag niet, begin dan gewoon opnieuw."
- Zichtbaar alleen als `GEBEDEN_ZICHTBAAR || import.meta.env.DEV`.
- localStorage-sleutel `"gebedsregel"`; `MAX_ONDERDELEN = 12`; aantallen Jezusgebed 33, 50, 100 (standaard 33).
- Ochtend = lokaal uur 4 t/m 11, anders avond.

## Review Focus

- Opslag met een gebed-id dat later uit `gebeden.ts` verdwijnt: valt stil weg, de rest van de regel blijft.
- `#gebedsregel/avond` terwijl de avondregel leeg is: doorsturen naar `#gebedsregel`, geen leeg gebedsscherm.
- Laatste gebed weghalen terwijl Vandaag open staat in een ander tabblad: `storage`-event, de rij verdwijnt.
- Volgorde: Omhoog op het eerste en Omlaag op het laatste onderdeel zijn uitgeschakeld.
- Ontwikkelversie uit (`GEBEDEN_ZICHTBAAR` false in productie): geen rij op Vandaag, geen ingang op Bidden.

---

### Task 1: Gegevens en controle

**Files:**
- Create: `src/lib/gebedsregel.ts`, `scripts/gebedsregel.check.ts`
- Modify: `package.json` (script `check:gebedsregel`)

**Interfaces:**
- Produces: `Moment`, `Onderdeel = { gebed: string; aantal?: 33 | 50 | 100 }`, `Regel = Record<Moment, Onderdeel[]>`, `MAX_ONDERDELEN`, `AANTALLEN`, `LEEG: Regel`, `schoonRegel(x: unknown): Regel`, `momentVan(uur: number): Moment`, `regelOnder(o: Onderdeel[]): string`, `gebedVan(id: string): Gebed | undefined`.

- [ ] Checks schrijven (zie spec › Controle), draaien: faalt.
- [ ] `gebedsregel.ts` schrijven, checks en `tsc` draaien: slagen.

### Task 2: Opslag en pagina

**Files:**
- Create: `src/lib/gebedsregelOpslag.ts`, `src/components/Gebedsregel.tsx`
- Modify: `src/App.tsx` (PAGINAS, mobiel-only lijst, INHOUD, `blad`), `src/lib/navigatie.ts` (BIDDEN_PAGINAS), `src/components/Bidden.tsx` (rij "Mijn gebedsregel")

**Interfaces:**
- Consumes: Task 1; `Gebedshoek` (`Gebedshoek.tsx`), `Slotgebed` (`Gebedsweg.tsx`), `Kop`, `Sierlijn` (`MobielLaag.tsx`).
- Produces: `useGebedsregel(): Regel`, `bewaarRegel(r: Regel): void`; routes `#gebedsregel`, `#gebedsregel/<moment>`, `#gebedsregel/<moment>/<n>`.

- [ ] Opslag zoals `gedachtenisOpslag.ts`.
- [ ] Pagina: banner, vaste zin, per moment lijst met Omhoog/Omlaag/Weghalen, aantalknoppen bij Jezusgebed, toevoegen via keuzelijst; bidscherm met stappen + Slotgebed, terug `#vandaag`; leeg moment stuurt door.
- [ ] Routing en Bidden-rij; `tsc`.

### Task 3: Rij op Vandaag

**Files:**
- Modify: `src/components/Vandaag.tsx`, `src/components/VandaagMobiel.tsx`

**Interfaces:**
- Consumes: `useGebedsregel`, `momentVan`, `regelOnder`.
- Produces: prop `regel: { moment: Moment; onder: string } | null`.

- [ ] Vandaag rekent het moment uit het lokale uur; geen rij bij lege regel of als de gebeden uit staan.
- [ ] Rij bovenaan het gebedspaneel; preview in licht en donker, alle stappen doorlopen.
