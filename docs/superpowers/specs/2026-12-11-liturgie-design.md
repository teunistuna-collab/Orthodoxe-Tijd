# Goddelijke Liturgie: wat gebeurt er en wat betekent het (ontwerp)

Datum: 11-12-2026. Deelproject van de verdieping (zie `2026-12-07-woordenlijst-design.md`, "uitleg van de Liturgie").

## Doel

Gelovigen en zoekers begrijpen de Goddelijke Liturgie: per onderdeel van de dienst, in volgorde, wat er gebeurt en wat
het betekent. Om thuis te lezen (keuze A); niet om tijdens de dienst de tekst mee te lezen.

## Bron

- Uitsluitend de aangeleverde tekst *De Goddelijke Liturgie: wat gebeurt er en wat betekent het*
  (`C:\Users\Beunis\Downloads\De Goddelijke Liturgie wat gebeurt er en wat betekent het.docx`, ± 2.750 woorden).
- Letterlijk overnemen: geen eigen toevoegingen, inkortingen of herformuleringen. Alleen de opmaak (kopjes, opsommingen)
  volgt de app.
- Geen concept-label: het is een aangeleverde bron.
- De woordenlijst uit het document staat al in `lib/begrippen.ts` (11-12-2026). De termen in de tekst worden daardoor
  vanzelf aantikbaar (bestaande `PopupTekst`/begrippen-markering).
- Bronvermelding (laatste twee alinea's van het document, letterlijk) alleen op Over de app en bronnen (11-12-2026: van de pagina gehaald).

## Indeling van de inhoud

Volgens het document:

- **Inleiding:** de twee alinea's onder de hoofdtitel.
- **Waar gebeurt wat in de kerk:** twee alinea's (een eigen leeslaag).
- **De tien stappen**, in drie groepen (indeling uit de alinea onder "De dienst in één oogopslag"):
  - Los, vóór de groepen: 1 De oorsprong: het Laatste Avondmaal; daarna de alinea "Na de voorbereiding (nummer 2 en 3)…"
  - *De voorbereiding:* 2 De voorbereiding van priester en diaken · 3 De proskomidie: brood en wijn voorbereiden
  - *De dienst van het Woord:* 4 De grote litanie · 5 De antifonen en de kleine intocht · 6 De lezingen en het evangelie
  - *De dienst van de Eucharistie:* 7 De grote intocht · 8 De anafora · 9 Het mysterie: de woorden van Christus en de
    epiklese · 10 De communie en het slot
- Per stap twee delen, met de kopjes uit het document: het eerste deel ("Wat er gebeurt." of bij stap 1 "Waar het op
  teruggaat.") als alinea, eventueel gevolgd door een opsomming; "Wat het betekent." als alinea of opsomming.
- De korte regels uit "De dienst in één oogopslag" dienen als onderregel van elke stap in het overzicht.

## Gegevens

`src/lib/liturgie.ts` (zonder React):

```ts
type Deel = { kop: string; alinea?: string; punten?: string[] };
type Stap = { id: string; nr: number; titel: string; kort: string; delen: Deel[] };
export const LITURGIE_INLEIDING: string[];
export const WAAR_IN_DE_KERK: { titel: string; alineas: string[] };
export const GROEPEN: { titel: string; stappen: string[] }[]; // ids
export const STAPPEN: Stap[];
export const LITURGIE_BRON: string[];
```

Ids: `oorsprong`, `voorbereiding`, `proskomidie`, `grote-litanie`, `kleine-intocht`, `lezingen`, `grote-intocht`,
`anafora`, `mysterie`, `communie`; plus `kerk` voor "Waar gebeurt wat in de kerk".

## Pagina

Route `#liturgie` (nieuwe pagina in `App.tsx`), component `LiturgieMobiel.tsx` in het patroon van Week/Etmaal/Jaar:

- **Banner:** aangeleverd beeld (iconostase met kaars, Moeder Gods, Christus, het Lam en de kelk op de heilige tafel),
  `public/images/liturgie/banner-800.webp` en `-1672.webp` (nieuw beeld 11-12-2026), op mobiel vullend zoals Week en
  Etmaal (object-position 90 %: gordijn, Christus, Lam en kelk); het volledige brede beeld was op een telefoon te klein. Titel "Goddelijke Liturgie", onderregel "Wat er gebeurt en wat
  het betekent", Terug naar Ontdek. Uitsnede op mobiel rond het midden.
- **Perkament** (huisstijl van Week/Etmaal/Jaar, 11-12-2026: alleen rijen): groep "Vooraf" met de rijen Inleiding (leeslaag:
  de twee inleidende alinea's en de alinea over de indeling van de dienst), "Waar gebeurt wat in de kerk" en stap 1; dan de
  drie groepen met de stappen als `em-lijst`-rijen (titel, chevron).
- **Leeslaag** `#liturgie/lees/<id>`: bestaande `LeesWeergave` (van rechts, Terug, Aa, Delen, terugvegen), titel = stap,
  bovenregel "Stap N", de delen met hun kopjes, en onderaan "Volgende: <stap>" (`volgendeVan`). Na stap 10 in plaats
  daarvan een verwijzing "Verder: Communie en biecht" naar `#communie`.
- **Onderaan de pagina:** geen bronvermelding (11-12-2026); de leeslagen hebben elk een aangeleverde banner (public/images/liturgie/stappen/<id>.webp, stap 1 het Laatste Avondmaal).
- Donkere weergave en avondweergave via de bestaande leeslaag- en paginastijlen.

## Ingang

- **Ontdek** (`Cycli.tsx`): nieuwe vierde groep **"De Kerk"** met de rij **Goddelijke Liturgie** · *Wat er gebeurt en wat
  het betekent*, rond beeld = uitsnede van de banner (het Lam en de kelk).
- **APP-MAPPING.md** bijwerken met de nieuwe groep en pagina.
- **Over de app en bronnen:** de bron toevoegen.

## Controle

- `scripts/liturgie.check.ts` (+ `npm run check:liturgie`): tien stappen, unieke ids, elke stap heeft titel, kort en
  minstens één deel met tekst, elke id in `GROEPEN` bestaat, elke stap staat in precies één groep.
- tsc, eslint op gewijzigde bestanden, `check:grid`, `check:begrippen`.
- Preview op 375 px, licht en donker: Ontdek → Liturgie → stap 1 → "Volgende" t/m stap 10 → Communie en biecht;
  terugvegen; begrip aantikken in een stap.

## Buiten scope

De tekst van de dienst om mee te lezen, audio, een melding op Vandaag op zondag, een desktopontwerp anders dan de
bestaande brede weergave van de leeslagen.
