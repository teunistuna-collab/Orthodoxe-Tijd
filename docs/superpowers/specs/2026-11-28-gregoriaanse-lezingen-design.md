# Schriftlezingen volgens de gregoriaanse (nieuwe) kalender

**Datum:** 28 november 2026 · **Status:** ontwerp, ter beoordeling

## Probleem

Bij de instelling "Gregoriaans" toont de app nu het juliaanse leesrooster (holytrinityorthodox.com, Russisch gebruik) op
dezelfde burgerlijke datum. Dat klopt niet (melding zr. Makrina, november 2026):

- de evangelielezingen lopen vanaf de maandag na de zondag na de Kruisverheffing niet meer gelijk op;
- de lezingen voor heiligen en vaste feesten staan 13 dagen verschoven.

## Doel

Bij "Gregoriaans" de lezingen tonen zoals het Grieks-orthodoxe aartsbisdom in de VS (goarch.org, typikon van
Constantinopel, nieuwe kalender) ze geeft, inclusief het Griekse gebruik van de "sprong" in de evangelielezingen.
Bron op aanwijzing van de parochie (28-11-2026).

## Aanpak: zelf berekenen, goarch als controle

goarch.org en onlinechapel.goarch.org verbieden geautomatiseerd verzamelen (robots.txt: `User-agent: * / Disallow: *`,
voorbehoud onder EU-richtlijn 2019/790). Daarom geen rooster van goarch overnemen, maar de gregoriaanse lezingen afleiden
uit het juliaanse rooster dat de app al heeft, en de uitkomst controleren tegen met de hand nageslagen data.

### Regels

Voor een burgerlijke datum `D` bij "Gregoriaans":

1. **Lezingen van de dag** (zonder heilige of feest, `groepeerLezingen` → "Lezingen van de dag"):
   - **Apostellezing:** gelijk aan het juliaanse rooster op `D` (de apostelreeks springt niet).
   - **Evangelie:** gelijk aan het juliaanse rooster op `D`, behalve in de **Lucas-periode**: dan het evangelie van de
     dag uit het juliaanse rooster op `D + Δ`.
     - Begin van de Lucas-periode: de maandag na de zondag na de gregoriaanse Kruisverheffing (14 september).
     - `Δ` = het verschil in dagen tussen het juliaanse en het gregoriaanse begin van de Lucas-periode in dat
       kerkjaar; altijd 7 of 14 (hele weken, omdat de reeks van maandag tot zondag loopt).
     - Einde: het punt waarop beide reeksen weer gelijk lopen; uiterlijk de zondag van Zacheüs (Pascha − 77). Het
       precieze einde in januari/februari volgt uit de controledata.
2. **Heiligen en vaste feesten** (groepen "Lezingen voor …", en de zondagen vóór/na de Geboorte en Theofanie): de
   lezingen van de kerkelijke datum, dus uit het juliaanse rooster op `D + 13`.
3. **Pascha-periode** (Triodion en Pentekostarion, van de Tollenaar en Farizeeër tot Allerheiligen): gelijk aan het
   juliaanse rooster op `D` (Pascha valt in beide kalenders op dezelfde dag).
4. **Grote feesten met eigen lezingen** (bijv. de Geboorte, Theofanie): volgen regel 2; de lezingen van de dag vervallen
   als het juliaanse rooster op `D + 13` er geen heeft.

### Gevonden steekproef (goarch, 27-11-2026, met de hand)

| Gregoriaans | goarch | In het juliaanse rooster op |
|---|---|---|
| ma 21 sep 2026 | Lucas 3:19-22 ("Monday of the 1st Week") | 5 okt 2026 (+14) |
| ma 5 okt 2026 | Lucas 6:24-30 ("Monday of the 3rd Week") | 19 okt 2026 (+14) |
| vr 27 nov 2026 | Lucas 19:12-28 / 1 Tim. 4:4-8, 16 | evangelie 11 dec (+14); apostellezing 27 nov (+0) |
| vr 25 dec 2026 | Matth. 1:18-25 (Metten), Gal. 4:4-7, Matth. 2:1-12 | 7 jan 2027 (+13) |
| zo 10 jan 2027 | Joh. 21:1-14 (Metten), Ef. 4:7-13, Matth. 4:12-17 ("Sunday after Epiphany") | zondag na Theofanie (regel 2) |

## Onderdelen

- `src/lib/gregoriaans.ts` (nieuw, zonder React): `gregoriaanseLezingen(ymd, rooster): HtcLezingRef[]` met de regels
  hierboven, plus `lucasPeriode(jaar)` → `{ start, eind, delta }`.
- De plekken die nu `rooster[dag.ymd]` lezen (leesvenster, dagvenster, Vandaag, Kalender) gaan via één functie
  `lezingenVan(ymd, mode, rooster)`: juliaans ongewijzigd, gregoriaans via `gregoriaanseLezingen`.
- De tekst van een lezing (LezingModal) wordt opgehaald met de juliaanse datum waar de lezing in het rooster staat, zodat
  de bestaande lezingenbestanden blijven werken.
- Het rooster van het volgende kerkjaar moet geladen zijn voor `D + 13` en `D + Δ` (laadt al voor het huidige en het
  volgende jaar; bij bladeren in de kalender `vraagRooster` ook voor `D + 14`).

## Controle

`npm run check:gregoriaans`: de steekproef hierboven plus een vaste set nageslagen data, per seizoen; moet slagen voordat
het live gaat. Een afwijking wordt per datum gemeld (verwacht ↔ berekend).

Benodigde controledata (met de hand op goarch na te slaan, niet geautomatiseerd): Kruisverheffing en de zondag erna;
de Lucas-start in een jaar met Δ = 14 (2026) en een met Δ = 7; half november; Nicolaas en Spyridon; de zondagen vóór en
na de Geboorte; Theofanie en de dagen erna; eind januari en begin februari; de zondag van Zacheüs, de dag erna en de
Tollenaar en Farizeeër; een dag in de Pinkstertijd; de Gedaanteverandering.

## Buiten deze opzet

- Lezingen uit goarch overnemen (alleen naslaan als controle).
- Russisch gebruik bij de nieuwe kalender.
- De avondwissel (vanaf de vespers de lezingen van de volgende dag): apart, samen met eigen diensttijden.

## Beperkingen

- goarch geeft soms minder lezingen per dag dan het juliaanse rooster (bijv. bij kleinere heiligen); de app toont wat de
  regels opleveren.
- Zonder volledige controledata blijft het einde van de Lucas-periode in januari/februari onzeker.
