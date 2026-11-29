# Donkere modus voor de hele app

**Datum:** 29 november 2026 · **Status:** ontwerp, akkoord gebruiker op beide delen (29-11-2026)

## Doel

De hele app (alle mobiele pagina's, lagen en pop-ups) kan in een donkere modus, met één tik te kiezen. Rustig, waardig en
passend bij de orthodoxe sfeer; de indeling, afmetingen, teksten, afbeeldingen en navigatie blijven gelijk. Voorbeeld:
`docs/mockups/donkere-modus/vandaag-donker.jpg` en `vandaag-donker-onder.jpg` (preview van 29-11-2026).

## Gedrag

### Eén instelling

- De bestaande **Kleurweergave** (`lib/leesvoorkeur.ts`: `systeem` | `licht` | `donker`) geldt voortaan voor de hele app,
  niet alleen voor de leesweergaven.
- **Standaard `systeem`**: de app volgt de donkere modus van de telefoon en wisselt mee als die verandert. Wie al een keuze
  heeft opgeslagen (ook de oude sleutel `lees-nacht`), houdt die.
- De knop **"Aa" → avondweergave** in de leesweergaven is dezelfde schakelaar: avond aan = de hele app donker.
- `<html>` krijgt de klasse `donker` (hele app) zolang de modus donker is; de klasse `lees-nacht` blijft gelijk lopen voor de
  bestaande leesweergaven.
- `<meta name="theme-color">` volgt mee: licht `#160b08` (zoals nu), donker `#0e0a08`.

### Het maantje

- Rechtsboven in de kopbalk van de vijf hoofdpagina's: Vandaag (naast het vergrootglas), Kalender, Bidden, Ontdek en Meer,
  steeds op dezelfde plek.
- Licht scherm: maan; donker scherm: zon (lucide `Moon` / `Sun`, zelfde lijndikte als het vergrootglas).
- Eén tik wisselt tussen licht en donker en zet de instelling op `licht` of `donker` (onthouden). Terug naar `systeem` kan in
  Instellingen.
- Minstens 44 × 44 px; schermlezer: knop "Donkere modus" met `aria-pressed`.

### Instellingen

- Scherm Kleurweergave heet **"Licht of donker"**, met de uitleg "Voor de hele app"; keuzes Systeem (standaard), Licht,
  Donker.

## Uitstraling

Palet (uit de preview):

| Onderdeel | Donker |
|---|---|
| Pagina-achtergrond | `#17110d`, papyrus-textuur er zacht doorheen (`background-blend-mode: multiply`) |
| Kaarten, rijen, velden | `#2a1f17` (zelfde textuurtechniek), rand `rgba(201, 160, 82, .45)` |
| Hoofdtekst | ivoor `#efe4cc` |
| Ondertitels, gedempte tekst | `#cdbd9c` |
| Labels, pijlen, verzen, links | goud `#d9b56c` |
| Onderbalk | warm donkerbruin (`#221913` → `#120d0a`), gouden lijn erboven, actief `#e6c072`, overige `rgba(230, 214, 182, .72)` |
| Diepste vlakken (statusbalk, kop zonder beeld) | `#0e0a08` |

- Foto's, banners en iconen (Christus, Pantocrator, heiligeniconen, feesticonen) blijven ongewijzigd.
- **Lijniconen** (bruine tekeningen op transparant, `public/images/vandaag/iconen/…`) worden lichter goud getint met een
  filter, zodat ze op donker zichtbaar blijven; het zijn dezelfde afbeeldingen.
- **Lichte sfeerfoto's als achtergrond** (bijv. de olijftak bij de lamp op Vandaag) worden gedimd tot avondlicht
  (`brightness` ± .45).
- Geen zware randen, geen extra symbolen of nieuwe onderdelen.
- Contrast: tekst ≥ 4,5:1, grote tekst en bediening ≥ 3:1.
- **Leesweergaven:** de huidige avondweergave keert het leesvlak om (`filter: invert(1) hue-rotate(180deg)` in index.css,
  Bouw 74). Onder `html.donker` vervangt het palet hierboven die omkering, zodat lezen dezelfde warme kleuren heeft als de
  rest van de app.

## Onderdelen

- `src/lib/leesvoorkeur.ts`: standaard `systeem`; klasse `donker` en `theme-color` bijwerken; `wisselDonker()` voor het
  maantje (licht ↔ donker, gebaseerd op wat nu zichtbaar is).
- `src/components/DonkerKnop.tsx` (nieuw): het maantje/zonnetje, gebruikt in de vijf kopbalken.
- `src/components/donker.css` (nieuw): alle donkere regels onder `html.donker`, gegroepeerd per pagina; het lichte ontwerp
  blijft onaangeroerd.
- `src/components/InstellingenMobiel.tsx`: titel en uitleg van het scherm.

## Volgorde

1. Basis: instelling, maantje, `theme-color`, en Vandaag.
2. Hoofdpagina's: Kalender, Bidden, Ontdek, Meer.
3. De rest: Etmaal, gebedsweg, Psalter, Instellingen, Feesten, Heiligen, Vasten, Week, Jaar, Geboorte- en Paschacyclus,
   Adem/Jezusgebed, Gebeden, Boeken, Onze heiligen, de pop-ups (Modal), Zoeken, de spelerbalk en het intro/offline-scherm.

Na elke stap een controle op telefoonformaat (390 en 320 px).

## Controles

- `check:leesvoorkeur` (nieuw): standaard `systeem`; `systeem` volgt de telefoon; het maantje zet `licht`/`donker` en
  onthoudt; oude sleutel `lees-nacht` blijft werken; ongeldige opgeslagen waarden vallen terug op `systeem`.
- Per pagina in donker: contrastscan (tekst ≥ 4,5:1) en schermafbeeldingen; geen lichte vlakken die blijven staan.
- Licht ontwerp ongewijzigd: schermafbeeldingen van de hoofdpagina's vóór en na vergelijken.

## Buiten deze opzet

- Automatisch donker vanaf de vespers.
- Een donkere variant van de desktopweergave buiten de mobiele kolom.
- Nieuwe afbeeldingen of donkere varianten van foto's.
