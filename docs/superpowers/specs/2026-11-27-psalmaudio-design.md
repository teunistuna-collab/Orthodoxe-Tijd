# Psalmen beluisteren: één speler voor de hele app

**Datum:** 27 november 2026 · **Status:** ontwerp, ter beoordeling

## Doel

De aangeleverde opnames van de psalmen (zip "Psalmen audio bestanden", 27-11-2026) bruikbaar maken:

- een psalm los beluisteren, in het Psalter en tijdens het bidden;
- een heel gebedsuur achter elkaar beluisteren ("Beluister dit uur"), bijvoorbeeld onderweg.

Het afspelen gaat door als je verder kijkt in de app. Niet alle psalmen hebben al een opname; nieuwe opnames moeten later
eenvoudig toe te voegen zijn.

## Uitgangspunten

- Alleen echte, aangeleverde opnames; geen spraaksynthese of externe audio.
- Een psalm met opname maar zonder tekst is wel te beluisteren, maar krijgt geen leestekst.
- Bestaande routes, gebedsweg en Psalter blijven werken; de speler is een toevoeging.
- Mobiele vormgeving: perkament, klassieke letters, nachtblauwe onderbalk.

## Bestanden

- De 21 mp3's komen in `public/audio/psalmen/` als `psalm-NNN.mp3` (Septuagint-nummer, drie cijfers): 24, 37, 50, 62, 69,
  83, 84, 85, 87, 89, 90, 100, 102, 103, 116, 120, 129, 140, 142, 148, 149. De WAV van Psalm 103 wordt niet gebruikt.
- Per psalm het bestaande veld `audio` in `PSALM_BRONNEN` (lib/psalmen.ts). Psalmen met alleen een opname krijgen een
  regel zonder `tekst`.
- Samen ± 38 MB; de bestanden worden alleen geladen als iemand afspeelt (`preload="none"`).

## Onderdelen

### 1. De speler (`lib/speler.ts`)

Eén `HTMLAudioElement` voor de hele app, met een kleine store (zelfde patroon als `lib/leesvoorkeur.ts`:
`useSyncExternalStore`).

- Staat: `lijst` (psalmnummers met opname, in volgorde), `index`, `speelt`, `titel` van de lijst (bijv. "Negende uur"
  of "Psalm 84").
- Acties: `speel(lijst, titel, start = 0)`, `pauze()`, `hervat()`, `volgende()`, `vorige()`, `sluit()`.
- Na het einde van een opname start automatisch de volgende; na de laatste stopt de speler (de balk blijft staan, met
  "Opnieuw").
- **Media Session API**: titel ("Psalm 84 · Negende uur"), afspelen/pauze, volgende en vorige op het vergrendelscherm en
  in de meldingen. Afspelen met het scherm uit volgt het gedrag van de browser (iOS: zolang het tabblad of de
  beginschermapp actief was).
- Mislukt het laden van een bestand, dan gaat de speler naar de volgende psalm en meldt dat kort in de balk.
- `usePsalmAudio` (lib/psalmAudio.ts) gaat op in de speler: een losse psalm wordt een lijst van één.

### 2. De spelerbalk (`components/Speler.tsx`)

- Een smalle balk (± 56 px) direct boven de onderbalk, alleen zichtbaar als er iets in de speler staat.
- Inhoud: titel van de psalm en van de lijst ("Psalm 84 · Negende uur, 2 van 3"), knoppen vorige, afspelen/pauze,
  volgende en sluiten (×). Tikgebieden minstens 44 px; toetsenbord en schermlezer (aria-labels, `aria-live` voor de
  wisseling van psalm).
- Zichtbaar boven pagina's én boven de lagen van de gebedsweg; een CSS-variabele `--speler-hoogte` (0 of de hoogte van de
  balk) schuift de onderkant van pagina's en lagen (`#top`, `.em-laag`, `.gw`) mee op, zodat niets onder de balk
  verdwijnt.
- Kleuren in de stijl van de onderbalk (nachtblauw, ivoor, goud); in de leesweergave "donker" gelijk.

### 3. Beluister dit uur (gebedsweg)

- Aan het begin van een gebedsuur (Gebedsweg.tsx, UurBegin) een derde keuze onder "Bid het hele uur" en "Bid kort":
  **"Beluister dit uur"**, met eronder "3 van 3 psalmen als opname" of "4 van 5 psalmen als opname".
- De lijst: de psalmen van het uur (uurbestand, inclusief de Hexapsalm en de psalmen alleen op zon- en feestdagen
  volgens de dag) in de volgorde van het uur, alleen die met een opname.
- Geen opname in dit uur: de keuze verschijnt niet.
- Functie zonder React in `lib/gebedsweg.ts`: `luisterLijst(onderdelen, heeftOpname) → number[]`.

### 4. Een losse psalm

- **Psalter** (PsalterMobiel.tsx): een duidelijk zichtbare knop "Luister" naast de titel van de psalm (niet meer alleen
  achter "Aa"). Ook voor psalmen met alleen een opname: dan een pagina met titel, de knop en de melding dat de tekst nog
  volgt.
- **Gebedsweg**, stap met een psalm of Hexapsalm-psalm: een kleine luisterknop bij de titel.
- Beide starten de speler met een lijst van één psalm.

## Controles

- `check:psalmen`: elk `audio`-pad bestaat in `public/` (bestaat al) en volgt de naamgeving `psalm-NNN.mp3`.
- `check:gebedsweg`: `luisterLijst` voor Negende uur (83, 84, 85), Vespers (103, 140, 129, 116; 141 overgeslagen) en
  Metten op een gewone dag en op zondag.
- Preview: "Beluister dit uur" starten, volgende, doorspelen bij het wisselen van pagina, sluiten; de balk bedekt geen
  inhoud (laatste regel, de knop "Verder" in de gebedsweg); 320 px en vergrote tekst.

## Buiten deze opzet

- Een lijst "Alle psalmen met opname" (kan later met dezelfde speler).
- Afspeelsnelheid, herhalen, onthouden van de positie na sluiten.
- Opnames van andere onderdelen dan psalmen.

## Beperkingen

- Afspelen met het scherm uit en de knoppen op het vergrendelscherm zijn alleen op een echte telefoon te controleren,
  niet in de preview.
- De repository groeit met ± 38 MB aan audio.
