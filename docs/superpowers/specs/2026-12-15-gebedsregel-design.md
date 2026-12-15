# Persoonlijke gebedsregel — ontwerp

Datum: 15-12-2026. Status: ter beoordeling.

## Doel

De gebruiker stelt een eigen ochtend- en avondregel samen uit de gebeden in de app. Vandaag nodigt uit om die regel te
bidden. De regel is een hulp, geen meetlat: de app houdt niets bij en niets kan "gemist" worden.

## Uitgangspunten

- Geen vinkjes, reeksen, percentages, geschiedenis of meldingen. De app onthoudt niet of en hoe ver je gebeden hebt.
- Eén vaste zin bij het samenstellen: "Stel je regel samen met je biechtvader. Lukt het een dag niet, begin dan gewoon
  opnieuw."
- Aan het eind alleen het slotgebed en een knop terug naar Vandaag; geen felicitatie.
- De regel staat alleen op dit toestel (localStorage), net als de gedachtenislijst.
- Zichtbaar onder dezelfde voorwaarde als Gebeden: `GEBEDEN_ZICHTBAAR || import.meta.env.DEV`. Zolang de gebeden uit staan,
  is de gebedsregel er alleen in de ontwikkelversie.

## Gegevens

`src/lib/gebedsregel.ts` (zonder React, testbaar):

```ts
export type Moment = 'ochtend' | 'avond';
export type Onderdeel = { gebed: string; aantal?: 33 | 50 | 100 }; // gebed = id uit lib/gebeden.ts
export type Regel = Record<Moment, Onderdeel[]>;

export const MAX_ONDERDELEN = 12;
export function schoonRegel(x: unknown): Regel;
export function momentVan(uur: number): Moment; // 4 t/m 11 → 'ochtend', anders 'avond'
export function regelOnder(onderdelen: Onderdeel[]): string; // "Morgengebeden · Psalm 50 · Jezusgebed (50)"
```

`schoonRegel`:
- onbekende gebed-ids vallen weg;
- hetzelfde gebed twee keer binnen één moment: alleen het eerste blijft;
- `aantal` alleen bij `jezusgebed`; een andere waarde dan 33, 50 of 100 wordt 33; bij andere gebeden valt `aantal` weg;
- per moment hoogstens `MAX_ONDERDELEN`;
- alles wat geen geldige regel is, wordt `{ ochtend: [], avond: [] }`.

`src/lib/gebedsregelOpslag.ts`: `useGebedsregel(): Regel` en `bewaarRegel(r: Regel)`, sleutel `"gebedsregel"`, zelfde
patroon als `gedachtenisOpslag.ts` (opschonen bij lezen en schrijven, `storage`-event).

## Samenstellen: `#gebedsregel`

Ingang op Bidden, onder "Gebed": titel "Mijn gebedsregel", onderregel "Ochtend en avond, samen met je biechtvader".

Pagina met de vaste zin bovenaan, dan twee blokken, Ochtend en Avond. Per blok:
- de gekozen gebeden in volgorde, elk met knoppen Omhoog, Omlaag en Weghalen;
- bij het Jezusgebed drie keuzeknoppen 33, 50 en 100;
- "+ Gebed toevoegen" opent een lijst van de gebeden uit `lib/gebeden.ts` die nog niet in dit blok staan.

Elke wijziging wordt meteen bewaard. Een leeg blok toont "Nog geen gebeden".

## Bidden: `#gebedsregel/<moment>`

Het bestaande gebedsscherm `Gebedshoek` met stappen, zoals bij de Gedachtenis: `#gebedsregel/ochtend` is stap 1,
daarna `/2`, `/3` enzovoort.
- Elke stap is één gebed uit de regel: titel en tekst uit `lib/gebeden.ts`.
- Jezusgebed: de tekst, daaronder "{aantal} keer" en een link "Tellen met het gebedssnoer" naar `#adem/bidden`.
- De laatste stap is `Slotgebed` (uit `Gebedsweg.tsx`) met een knop terug naar Vandaag.
- Stoppen kan altijd via Terug; er blijft niets bewaard over de voortgang.
- Een moment zonder gebeden: `#gebedsregel/<moment>` stuurt door naar `#gebedsregel`.

## Op Vandaag

Alleen als de regel voor het huidige moment niet leeg is, staat bovenaan het gebedspaneel (boven Pijlgebed) een rij:

| Moment | Label | Titel | Onderregel | Link |
|---|---|---|---|---|
| 4:00 – 11:59 | Gebedsregel | Je ochtendgebed | `regelOnder(ochtend)` | `#gebedsregel/ochtend` |
| 12:00 – 3:59 | Gebedsregel | Je avondgebed | `regelOnder(avond)` | `#gebedsregel/avond` |

Het moment volgt het lokale uur van het toestel.

## Buiten dit ontwerp

- De korte regel van de H. Serafim van Sarov: komt pas als de tekst "Moeder Gods en Maagd, verheug u" is aangeleverd.
  Dan een rustige link "Weinig tijd? Bid de korte regel" op de eerste stap.
- Meldingen, een middagmoment, kant-en-klare regels, de regel delen.

## Controle

`scripts/gebedsregel.check.ts` (`npm run check:gebedsregel`):
- `schoonRegel`: onbekend id weg, dubbel gebed weg, `aantal` 50 blijft, 70 wordt 33, `aantal` bij ander gebed weg,
  13 onderdelen worden 12, rommel wordt een lege regel;
- `momentVan`: 3 → avond, 4 → ochtend, 11 → ochtend, 12 → avond, 23 → avond;
- `regelOnder`: titels in volgorde met " · ", Jezusgebed met aantal.

Daarna in de preview: regel samenstellen, volgorde wijzigen, Vandaag toont de rij, alle stappen doorlopen tot het
slotgebed, licht en donker.
