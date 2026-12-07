# Woordenlijst: begrippen uit de Orthodoxe Kerk

**Datum:** 7 december 2026 · **Status:** ontwerp, akkoord gebruiker op aanpak B en plaats onder Meer (7-12-2026)

## Doel

Gelovigen en zoekers kunnen zich verdiepen in de Orthodoxie zonder de app te verlaten: een woordenlijst met begrippen
(ikonostase, prosfora, tropaar, kathisma …), bereikbaar via **Meer**, en dezelfde begrippen aantikbaar in de verklarende
teksten van de app. Doelgroep: praktiserende Orthodoxen en zoekers/catechumenen gelijk; elk begrip heeft een korte en een
uitgebreidere uitleg.

Eerste deelproject van de verdieping (7-12-2026). Latere deelprojecten, elk met een eigen ontwerp: gedachtenislijst,
Communie en biecht, uitleg van de Liturgie, tonen en gezangen, gebedshoek thuis, leesplan.

## Inhoud en bron

- **Bron:** de uitleggen zijn concepten geschreven door Claude; de gebruiker controleert ze per begrip. Zolang een begrip niet
  is goedgekeurd, staat het als concept in de app (zie *Concept*). Geen liturgische details verzinnen die niet algemeen
  Orthodox zijn; bij twijfel (gebruik verschilt per traditie) dat in de uitleg zeggen of het begrip weglaten.
- **Eerste set:** ongeveer 40 begrippen in vijf groepen:
  - *Kerkgebouw en voorwerpen:* ikonostase, koninklijke deuren, altaar, proskomedie-tafel, lampada, wierook, epitrachelion …
  - *Liturgie en mysteriën:* Goddelijke Liturgie, prosfora, antidoron, Eucharistie, epiklese, mysterie …
  - *Gebedsuren en boeken:* Vespers, Metten, Completen, Psalter, kathisma, Hexapsalm, Horologion …
  - *Kerkjaar en vasten:* Triodion, Pentekostarion, voorfeest, nafeest, apodosis, vastenregel, Zielenzaterdag …
  - *Gezangen:* tropaar, kontakion, toon (Octoechos), irmos, stichera, prokeimenon …
- De begrippenlijst zelf ligt niet vast in dit ontwerp; de gebruiker kan begrippen toevoegen, schrappen of hernoemen.

### Gegevens

Eén bestand `src/lib/begrippen.ts` (geen React), zodat een controlescript het los kan lezen:

```ts
export type Begrip = {
  id: string;            // 'tropaar' (uniek, kleine letters, ook het adres #woordenlijst/tropaar)
  woord: string;         // 'Tropaar' (zoals getoond)
  vormen: string[];      // andere schrijfwijzen en verbuigingen die in teksten voorkomen: ['tropaar', 'troparen', 'troparion']
  kort: string;          // één zin, voor de uitklap in een tekst
  uitleg: string[];      // een paar alinea's, voor de woordenlijst
  zie?: string[];        // id's van verwante begrippen
  concept: boolean;      // true tot de gebruiker het begrip heeft goedgekeurd
};
export const BEGRIPPEN: Begrip[];
```

`woord` telt altijd mee als vorm. Een vorm hoort maar bij één begrip.

## De pagina in Meer

- **Ingang:** nieuwe regel in Meer (`Meer.tsx`), tussen Boeken en Instellingen: **"Woordenlijst"**, onderregel
  *"Begrippen uit de Orthodoxe Kerk"*.
- **Adres:** `#woordenlijst`, en `#woordenlijst/<id>` opent meteen dat begrip. Alleen mobiel, zoals Meer en Boeken: op het web
  opent de pagina niet en zijn begrippen in teksten niet aantikbaar (de desktopweergave blijft ongewijzigd). Terugknop naar `#meer`.
- **Opbouw:** dezelfde kop en hetzelfde perkament als Meer (`mm-kop`, `mm-papier`), dan:
  - een **zoekveld** (filtert op woord en vormen, hoofdletterongevoelig, zonder accenten te onderscheiden);
  - de begrippen **alfabetisch**, per beginletter een tussenkop, met een **A–Z-balk** om te springen (alleen letters die
    voorkomen);
  - per begrip een rij in de stijl van Meer (`ov-rij`): het woord en de korte zin.
- **Tik op een begrip:** opent het bestaande uitlegvenster (`LiturgicalPopup`): titel = woord, alinea's = `uitleg`, onderaan
  **"Zie ook"** met de verwante begrippen (tik opent dat begrip in hetzelfde venster).
- **Leeg zoekresultaat:** *"Geen begrip gevonden voor ‘…’."*

## Aantikbaar in uitlegteksten

- **Waar wel:** in de twee onderdelen waar de verklarende teksten doorheen lopen:
  - `LiturgicalPopup` (`CycleSections.tsx`): het uitlegvenster ("Lees meer", feesten, heiligen, Vandaag);
  - `PopupTekst` (`MobielLaag.tsx`): de verdiepingslagen (Pascha, Geboorte, Etmaal, Week, Jaar, Adem).

  Alleen in alinea's (`paragraphs`, `sections[].paragraphs`, `after`, lijstitems); niet in titels, koppen, het citaat
  (`highlight`, vaak een tropaar), noten en tabellen.
- **Waar niet:** gebedsteksten. `LiturgicalPopup` krijgt een eigenschap `begrippen` (standaard aan); **Gebeden** en
  **Zoeken** (bij een gebed) zetten hem uit. De gebedsweg, het Psalter, de Hexapsalm, het Jezusgebed en het pijlgebed
  gebruiken deze onderdelen niet en blijven ongemoeid.
- **Herkennen:** hele woorden, hoofdletterongevoelig, langste vorm eerst ("koninklijke deuren" vóór "deuren"). Alleen de
  **eerste keer per tekst** (per venster of laag), niet het begrip waarvan het venster zelf gaat.
- **Uiterlijk:** het woord zelf blijft gelijk, met een fijne gouden stippellijn eronder (licht en donker); het is een knop
  (toetsenbord en schermlezer: *"tropaar, uitleg tonen"*, `aria-expanded`).
- **Tik:** de korte uitleg klapt open **direct onder de alinea** (geen tweede venster): het woord vet, de zin, en een link
  **"Meer in de woordenlijst ›"** naar `#woordenlijst/<id>`. Nog een tik op het woord, of op een ander begrip, sluit hem.
  Concepten tonen ook hier *"Concept"*.

## Concept

- Begrip met `concept: true`: in de lijst en de uitklap het label **"Concept"**; in het uitlegvenster als bovenregel
  *"Concept · Woordenlijst"* en onderaan *"Deze uitleg is een concept en wordt nog gecontroleerd."* (zoals bij "Liturgie van
  vandaag").
- Goedkeuren = `concept: false` zetten; dan verdwijnen de labels. De gebruiker keurt per begrip goed (in de chat of door een
  lijst aan te leveren).

## Donker, toegankelijkheid, delen

- Volgt de bestaande donkere modus (`donker.css`): perkament, tekst en stippellijn in de goudtint van de donkere modus.
- Zoekveld met zichtbaar label; A–Z-balk als navigatie met `aria-label`; elke letter een knop die naar zijn tussenkop scrolt (een #-link zou de
  pagina wisselen).
- Tekstgrootte volgt de bestaande leesinstellingen.

## Controle

- Nieuw script `scripts/begrippen.check.ts` (`npm run check:begrippen`), zoals de andere checks (esbuild + node:assert):
  - elke `id` uniek; elk begrip heeft `woord`, `kort` en minstens één alinea `uitleg`;
  - elke `zie`-verwijzing bestaat en verwijst niet naar zichzelf; geen vorm bij twee begrippen;
  - het herkennen (een losse functie in `lib/begrippen.ts`, zonder React): hele woorden ("toon" niet in "tonen" tenzij als
    vorm opgegeven), hoofdletters, langste vorm eerst, alleen de eerste keer, overslaan van het eigen begrip.
- Build, lint en alle bestaande checks groen.
- Preview op 375 px, licht en donker: de pagina in Meer, zoeken, een begrip openen, een aantikbaar woord in een uitlegvenster
  en in een verdiepingslaag; een gebed in Gebeden heeft géén aantikbare woorden. Geen horizontaal scrollen.

## Buiten dit ontwerp

- Begrippen aantikbaar in gebeden, psalmen of de gebedsweg.
- Uitspraak of audio, afbeeldingen bij begrippen, Grieks/Slavisch naast het Nederlands.
- De andere deelprojecten van de verdieping (zie *Doel*).
