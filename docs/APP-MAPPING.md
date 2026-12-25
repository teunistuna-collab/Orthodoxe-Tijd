# Orthodoxe Tijd — App-mapping en functionele structuur

**Versie:** 1.0 — 24 oktober 2026  
**Gebruik:** functionele en navigatie-specificatie voor de ontwikkeling in **Claude**, rechtstreeks in het bestaande Expo/React Native-project.  
**Wijziging 19 november 2026 (met de gebruiker afgesproken):** Feesten, Heiligen, Vasten en Boeken staan onder **Ontdek** (groepen: De kerkelijke kalender · De ritmes van het leven · Gebed uitgelegd · Lezen). **Meer** bevat alleen Instellingen en Over de app en bronnen. Bidden opent het gebed zelf; Ontdek opent de uitleg (Over het Jezusgebed, Over de gebedsuren). Bestaande adressen (`#feesten`, `#heiligen`, `#vasten`, `#boeken`) blijven werken. Waar de boom hieronder iets anders zegt, geldt deze wijziging. Uitgevoerd in `ot17/` (Cycli.tsx, Meer.tsx, lib/navigatie.ts).  
**Wijziging 11 december 2026:** Ontdek krijgt een vierde groep **De Kerk** met **Goddelijke Liturgie** (`#liturgie`; per stap een leeslaag `#liturgie/lees/<id>`, alleen mobiel). Uitgevoerd in `ot17/` (LiturgieMobiel.tsx, lib/liturgie.ts, Cycli.tsx).  
**Wijziging 17 december 2026 (met de gebruiker afgesproken):** het **bidden van de uren** staat op **Bidden**: een rij *Gebedsuren* (`#bidden/uren`) opent een eigen scherm met vier blokken (Bidden in de avond · in de nacht · in de ochtend · overdag) en alle diensten, waaronder het Korter alternatief voor de Vespers en voor de Metten. Eén tik opent het gebed (`#etmaal/<dienst>/bid`). **Ontdek** houdt alleen de achtergrond: *Over de gebedsuren* (`#etmaal`) met per uur *Over dit moment* (`#etmaal/<dienst>/over`) en de Verdieping. Geen tijden bij de diensten. Dit document staat sinds deze wijziging in `ot17/docs/`; waar de tekst hieronder iets anders zegt, geldt deze wijziging. Uitgevoerd in `ot17/` (Bidden.tsx, EtmaalMobiel.tsx, Cycli.tsx).  
**Status:** consolidatie van de met de gebruiker vastgelegde afspraken. De meest recent goedgekeurde visuele mock-up blijft leidend voor vormgeving. Dit document introduceert geen nieuwe liturgische regels.

---

## 1. Uitgangspunten

- **Website `ot17/` is de enige inhoudelijke bron** voor liturgische kalender, heiligen, feesten, vastenregels, kleuren, Schriftlezingen, psalmen, gebeden, cyclusgegevens en actuele gebedsuren. Geen liturgische informatie verzinnen of overnemen uit voorbeeldmock-ups.
- **Native app:** `mobile/` (Expo + React Native + Expo Router). De verouderde webkopie `app/` is **niet** de ontwikkelbasis.
- **Vijf vaste hoofdtabs:** Vandaag · Kalender · Bidden · Ontdek · Meer.
- **Eén pagina, meerdere ingangen:** *Adem* is vanuit Bidden én Ontdek bereikbaar; gebruik dezelfde onderliggende schermcomponenten, geen duplicaten. De gebedsuren: bidden op Bidden, achtergrond op Ontdek (17-12-2026).
- **Goedgekeurde vormgeving is definitief.** Geen nieuwe iconen, decoraties, banners of kaartstijlen bedenken wanneer een goedgekeurde referentie bestaat.
- **Religieuze afbeeldingen:** voor Christus en heiligen uitsluitend de **authentieke, originele door de gebruiker aangeleverde beelden**. Nooit AI-verbeeldingen, vervangende portretten of herinterpretaties. Het originele Sinaï-Pantocrator-icoon mag als beeldlaag worden geschaald/bijgesneden maar inhoudelijk nooit worden gewijzigd.
- **Kleur- en stijlafspraak voor Vandaag:** warme chocoladebruine achtergrond, verouderde perkamentkaarten, verstilde kloostersfeer, en een **warm donkerbruine navigatiebalk** met de actieve tab in een kleine verlichte nis (gekozen 22-12-2026; vervangt het eerdere blauwgrijs). Geen glanzende of bronzen 3D-iconen. Hergebruik exact dezelfde bottom-navigation op elke pagina.
- **Alle inhoud dynamisch en toegankelijk:** tekst, datums, knoppen en interactieve elementen zijn echte React Native-componenten, niet in afbeeldingen ingebakken.
- **Licht en donker**, consistente tekstgrootte/leesinstellingen (Aa-paneel en Instellingen › Tekstgrootte, met *Herhalingen uitschrijven*, standaard uit), delen waar passend, en bronverantwoording.

## 2. Navigatiekaart

**Adressen op de website (23-12-2026):** elke pagina heeft een echt adres (`/psalmen/50`, `/feesten/pinksteren`, `/ontdek`); oude links met `#` blijven werken. In de code houden links de vorm `#psalmen/50` (`src/lib/adres.ts` vertaalt). `scripts/paginas.ts` maakt bij het bouwen per pagina de titel en omschrijving voor zoekmachines en de sitemap: een nieuwe pagina ook daar toevoegen, en een nieuwe hoofdpagina ook in `vercel.json`.

```text
ORTHODOXE TIJD
│
├─ VANDAAG
│  ├─ Kerkelijke datum / liturgische week / toon
│  ├─ Pijlgebed ───────────────────────────────→ Meer > Instellingen > Pijlgebed
│  ├─ Actueel gebedsuur ─────────────────────→ Etmaal > actuele dienst
│  ├─ Vasten vandaag ────────────────────────→ Meer > Vasten [datum=vandaag]
│  ├─ Feesten & Heiligen ────────────────────→ Meer > Heiligen / Feesten [datum=vandaag]
│  ├─ Schriftlezingen ───────────────────────→ Daglezingen / lezingdetail [datum=vandaag]
│  ├─ Leef vandaag met de Kerk ──────────────→ Uitgebreide bestaande daginhoud
│  └─ Het kerkelijk ritme ───────────────────→ Ontdek > relevante cyclus
│
├─ KALENDER
│  ├─ Maandoverzicht (datum kiezen; details INLINE onder de kalender)
│  └─ Geselecteerde dag
│     ├─ Heiligen & feesten ──────────────────→ relevante detailpagina
│     ├─ Vasten ─────────────────────────────→ Meer > Vasten [geselecteerde datum]
│     └─ Schriftlezingen ────────────────────→ lezingdetail [geselecteerde datum]
│
├─ BIDDEN
│  ├─ Actueel gebedsuur ────────────────────→ gebed van dit uur
│  ├─ Gebedsuren (eigen scherm #bidden/uren; vier blokken, één tik opent het gebed)
│  │  ├─ Bidden in de avond: Vespers · Korter alternatief voor de Vespers · Completen
│  │  ├─ Bidden in de nacht: Middernachtsdienst
│  │  ├─ Bidden in de ochtend: Metten · Korter alternatief voor de Metten · Eerste uur
│  │  └─ Bidden overdag: Derde uur · Zesde uur · Negende uur
│  ├─ Gebeden
│  │  ├─ Gebedenoverzicht / zoeken / categorieën
│  │  └─ Gebed lezen (favorieten, delen, tekstgrootte, licht/donker, stiltemodus)
│  ├─ Psalter
│  │  ├─ Kathisma's / stasen / psalmindex
│  │  └─ Psalm lezen (nummering volgens bron, bladwijzers, delen, leesinstellingen)
│  ├─ Adem [gedeeld scherm]
│  │  ├─ Het Jezusgebed / stiltemodus / chotki
│  │  └─ Verdieping: Wat is de ademcyclus? · Het Jezusgebed ·
│  │                 Het gebedskoord · Gebed van het hart
│  └─ Adem: zie hierboven
│
├─ ONTDEK
│  ├─ Adem ─────────────────────────────────→ zelfde scherm als Bidden > Adem
│  ├─ Over de gebedsuren (Etmaal, alleen achtergrond)
│  │  ├─ De uren: per uur Over dit moment (kernvers, psalmen → Psalter, diensttekst)
│  │  └─ Verdieping: Wat is het etmaal? · De liturgische diensten ·
│  │                 De betekenis in ons leven · Praktisch
│  ├─ Week
│  │  ├─ Vandaag in de kerkelijke week
│  │  └─ Zondag · Maandag · Dinsdag · Woensdag · Donderdag · Vrijdag · Zaterdag
│  │     └─ Dagdetail: betekenis en bestaande uitleg
│  ├─ Jaar
│  │  ├─ Actuele periode (subtiel gemarkeerd)
│  │  └─ Zes perioden (compacte horizontale kaarten)
│  │     ├─ Kersttijd
│  │     ├─ Openbaringstijd
│  │     ├─ Vastentijd
│  │     ├─ Passietijd
│  │     ├─ Paschatijd
│  │     └─ Pinkstertijd
│  │        └─ Periode-detail: betekenis, wanneer, verdieping, gerelateerde cyclus
│  ├─ Pascha
│  │  ├─ Teller tot Pascha / Pascha-begroeting / fase na Pascha
│  │  ├─ Vandaag in de Paascyclus: dagnaam, kleur, vastenstatus
│  │  ├─ Volledige cyclus met alle dagen en correcte dagbenamingen
│  │  └─ Verdieping: Wat is Pascha? · De Paascyclus ·
│  │                 De betekenis in ons leven · Tradities en viering
│  └─ Geboorte
│     ├─ Teller tot Geboorte / feestbegroeting / fase na Geboorte
│     ├─ Vandaag in de Geboortecyclus: dagnaam, kleur, vastenstatus
│     ├─ Volledige cyclus met correcte dagbenamingen
│     └─ Relevante bestaande verdieping uit de website
│
└─ MEER
   ├─ Vasten
   │  ├─ Vasten vandaag / op geselecteerde datum
   │  ├─ Uitklapbaar 'Wat mag ik vandaag eten?' (3×3)
   │  ├─ Huidige vastenperiode (waar toepasselijk)
   │  └─ Verdieping: Het wekelijkse vasten · De vastenperioden ·
   │                 De betekenis van vasten
   ├─ Heiligen
   │  ├─ Heiligen van de dag / datumselectie
   │  ├─ Zoeken op naam
   │  ├─ Heiligen van de Lage Landen (NL+BE+LUX als één geheel)
   │  └─ Heiligendetail
   ├─ Feesten
   │  ├─ Feesten van de dag / zoeken
   │  └─ Feestdetail / oorspronkelijke authentieke iconen
   ├─ Instellingen
   │  ├─ Licht / donker / systeem
   │  ├─ Tekstgrootte, lees- en gebedsvoorkeuren
   │  ├─ Pijlgebed bewerken
   │  └─ Optionele herinneringen / gebedsuren (indien geïmplementeerd)
   └─ Bronnen
      └─ Bronverantwoording, vertalingen, kalenderinformatie, beeldherkomst
```

## 3. Hoofdschermen en interacties

### Vandaag — definitief goedgekeurde volgorde

1. **Banner** met het originele, onveranderde Sinaï-Pantocrator-icoon, kaarslicht en echte dynamische datumtekst (weekdag, burgerlijke datum, kerkelijke aanduiding/toon en Juliaanse datum waar van toepassing).
2. **Pijlgebed** prominent; aanpassen via Meer > Instellingen.
3. **Het actuele gebedsuur** als brede kaart met zelfstandige, sfeervolle **olielampafbeelding**; opent de relevante Etmaal-dienst.
4. **Vasten vandaag** en **Feesten & Heiligen** als twee compacte kaarten naast elkaar.
5. **Schriftlezingen van vandaag**.
6. **Leef vandaag met de Kerk**; bestaande website-inhoud voor overweging / gebed / praktijk.
7. **Het kerkelijk ritme**; koppeling naar de toepasselijke week- of jaarcyclus.

De ondernavigatie is **warm donkerbruin en dekkend** (22-12-2026; vervangt het eerdere blauwgrijs), zonder scheidingslijnen. De actieve tab staat in een kleine verlichte nis, dezelfde boogvorm als de nis van Christus, die naar de aangetikte tab glijdt. Niet-actieve iconen en labels zijn crème, de actieve goud. De achterliggende content blijft diep chocoladebruin; kaarten zijn warm, verweerd perkament. De bestaande mock-up is bepalend voor exacte verhoudingen en iconen. De datum en overige voorbeeldinhoud in afbeeldingen zijn *niet* normatief: altijd vullen uit `ot17`.

### Kalender

- Compacte banner; maandraster en dagselectie. Een tik op de maandnaam toont het hele jaar (twaalf kleine maanden); een tik op een maand opent die maand (25-12-2026).
- **Bij het tikken op een datum verschijnen dagdetails direct onder de kalender**; geen verplichte overstap naar een nieuwe pagina.
- De geselecteerde dag blijft bewaard bij terugnavigatie.
- Dagdetails: heiligen en feesten, vastenregel, Schriftlezingen.
- **Alle verwijzingen naar details nemen de geselecteerde datum mee**, in plaats van automatisch terug te springen naar vandaag.

### Bidden

- Sfeervolle kloosterbanner met olielamp en uitsluitend het originele Christusicoon als Christus wordt afgebeeld.
- Actueel gebedsuur opent direct het gebed van dit uur.
- Elke dag: Gebedsuren, Gebeden, Psalter, Jezusgebed; daarna Bij bijzondere momenten.
- Gebedsuren opent een eigen scherm met de vier blokken (avond, nacht, ochtend, overdag); elke dienst opent direct het gebed. Geen tijden.

### Gebeden

- Stille orthodoxe gebedshoeksfeer met kaarslicht.
- Zoeken, lezen, favorieten, delen, tekstgrootte, stille leesweergave, lichte/donkere modus.
- Zoekknop (vergrootglas) rechtsboven op Vandaag, Kalender, Bidden, Ontdek en Meer; het maantje linksboven (23-12-2026). Naamvarianten en gewone woorden (avondgebed, kerst) staan in `src/lib/zoekwoorden.ts` en zijn daar aan te vullen.
- Tekstgrootte: één knop Aa rechtsboven in elk leesscherm (kleiner, groter, licht of donker), dezelfde vijf standen als bij Instellingen. Alle tekst volgt ook de tekstgrootte van telefoon of browser (23-12-2026).
- Alleen gebedsteksten die daadwerkelijk in `ot17` beschikbaar zijn.

### Psalter

- Boekachtige leesweergave op warm ivoor/perkament (donkere modus beschikbaar).
- Klassiek schreeflettertype; donkerrode opschriften/beginletters en versnummers rechts, overeenkomstig het aangeleverde psaltervoorbeeld.
- Kathisma-/stase-/psalmnavigatie vanuit bestaande gegevens.
- **Geen verzonnen historische marginale illustraties:** gebruiker kan authentieke illustraties later aanleveren; houd daar ruimte voor.

### Adem

- Gebruik de **eerste, door de gebruiker goedgekeurde Adem-mock-up** en uniforme knoppenstijl.
- Praktijk van het Jezusgebed; toegang tot de vier bestaande inhoudelijke onderwerpen.
- Traditionele chotki als beeld waar beschikbaar, zonder AI-heiligenbeelden.

### Etmaal (Ontdek > Over de gebedsuren)

- Alleen achtergrond; het bidden zelf staat op Bidden (17-12-2026).
- De acht uren in de volgorde van de blokken: Vespers, Completen, Middernachtsdienst, Metten, Eerste, Derde, Zesde, Negende uur; elk opent *Over dit moment*.
- Per dienst: **uitleg over de liturgische dienst** uit websitegegevens en **psalmen** die naar het Psalter verwijzen.
- **Geen ontbrekende gebedsteksten verzinnen** en geen zelfstandig samengestelde dienst aanbieden.
- Een psalm openen behoudt terugkeer naar dezelfde dienst en leespositie waar mogelijk.
- Vier bestaande verdiepingsonderwerpen zijn beschikbaar.

### Week

- Sobere horizontale kaarten voor zeven dagen, zonder extra zelfverzonnen dagiconen.
- Geselecteerde weekdag opent rechtstreeks de bestaande uitleg; actuele dag subtiel gemarkeerd.
- Originele `Week.webp` gebruiken als authentieke afbeelding waar voorzien.

### Jaar

- **Geen verticale tijdlijn.** Gebruik zes compacte horizontale kaarten, overeenkomstig Week/Etmaal.
- Kersttijd — Van het kerkelijk nieuwjaar naar Kerstmis.
- Openbaringstijd — Christus wordt geopenbaard aan alle volken.
- Vastentijd — Voorbereiding op het heilige Pascha (beweeglijk).
- Passietijd — Het lijden van de Heer (beweeglijk).
- Paschatijd — De Verrijzenis van Christus (beweeglijk).
- Pinkstertijd — De gave van de Heilige Geest (beweeglijk).
- Actuele periode volgt bronlogica; originele **`jaar.jpg`** is het iconenraster dat de gebruiker aanleverde, geen AI-vervangende voorstelling.

### Pascha

- Hele paascyclus, inclusief **elke afzonderlijke dag** met correcte naam, kleur, vastenregel en betekenis uit `ot17`.
- Overzichtsfasen: Voorbereidende zondagen; Grote Vasten; Lazaruszaterdag; Palmzondag; Goede Week; Pascha; Lichte Week; Paastijd; Hemelvaart; Pinksteren.
- **Tellerkaart in dezelfde visuele stijl als Geboorte** (groot aantal dagen, geen seconden).
- Op Pascha zelf vervangt **“Christus is opgestaan!” / “Hij is waarlijk opgestaan!”** de teller; daarna de positie in de Paastijd.
- Vier bestaande verdiepingen: Wat is Pascha?; De Paascyclus; De betekenis in ons leven; Tradities en viering.
- Liturgische kleur en vastenregel per dag tonen vanuit bestaande gegevens; geen aannames over kleuren of voedselregels.

### Geboorte

- Zelfde UX-structuur, tellerkaart en kaartstijl als Pascha; wel eigen, goedgekeurde Geboortesfeer.
- De **twaalf onderdelen** uit de bestaande bron: Geboortevasten; Zondag van de Voorouders; Zondag van de Heilige Vaders; Voorfeest van de Geboorte; Vooravond van de Geboorte; Geboorte van Christus; Nafeest van de Geboorte; Besnijdenis des Heren; Voorfeest van Theofanie; Vooravond van Theofanie; Theofanie; Nafeest van Theofanie.
- Op Geboorte van Christus: **“Christus wordt geboren! Verheerlijk Hem!”** in plaats van aftellen.
- Erken overlappende perioden; daginformatie mag meerdere toepasselijke onderdelen bevatten.
- Exacte datums komen uit de website (voorbeelddata uit screenshots niet vastcoderen).

### Vasten

- Compacte banner met kloostersfeer en dagelijkse status.
- Uitklapbaar 3×3-overzicht **Vlees, Eieren, Zuivel, Vis, Olie, Wijn, Groenten, Peulvruchten, Graan**.
- Gebruikers zien toegestaan/niet toegestaan volgens `ot17`; details/uitzonderingen volgens bestaande regels.
- Verweerde, monastieke voedselafbeeldingen in plaats van moderne productfoto's.
- Bij doorgang vanuit Kalender: geselecteerde datum handhaven.

### Heiligen

- Verticale lijst met **alleen authentieke heiligeniconen**; zoeken op naam en datumselectie.
- Apart onderdeel **Heiligen van de Lage Landen**, Nederland, België en Luxemburg **als één geheel**, zonder landenfilters.
- Ontbreekt een origineel icoon: neutraal verweerd **kruiskader** (geen AI-gezicht, geen initials als eerste keuze).
- Banner gebruikt origineel icoon van het **Concilie van Nicea** waar afgesproken.

### Feesten

- Dagoverzicht, zoekfunctie en feestdetails.
- Alleen aangeleverde authentieke iconen gebruiken; het authentieke Laatste Avondmaal voor de juiste feestcontext.
- Geen placeholder-heiligen of AI-religieuze voorstellingen.

### Instellingen / Bronnen

- Instellingen voor thema, lezen, pijlgebed, voorkeuren en optionele herinneringen; bereikbaar via Meer (geen extra verplicht instellingenicoon op Vandaag).
- Bronnen: tekstherkomst, liturgische berekeningen, vertalingen, iconen en rechten.

## 4. Gedeelde functionele modules

| Module | Gebruikt door | Gedrag |
|---|---|---|
| `DagContext` | Vandaag, Kalender, Vasten, Heiligen, Feesten, lezingen, Pascha, Geboorte | Geeft geselecteerde datum door; onthoudt herkomst en terugkeercontext. |
| `LiturgischeData` | Alle dynamische schermen | Haalt exacte gegevens uit gesynchroniseerde `ot17`-kern en data; geen afwijkende berekeningen. |
| `Gebedsuur` | Vandaag, Bidden, Etmaal (Ontdek) | Eén bron voor actuele dienst; rechtstreekse navigatie. |
| `PsalterLink` | Etmaal, Psalter | Eenduidige psalm-ID/nummering en terugkeer naar aanroepende dienst. |
| `Thema` | Alle pagina's | Licht / donker / systeem; voorkeur bewaren. |
| `Leesvoorkeuren` | Gebeden, Psalter, dienstuitleg, verdieping | Tekstgrootte en rustige leesweergave. |
| `Delen` | Gebeden, Psalter, geschikte detailpagina's | Systeemeigen delen, zonder tekstvervorming. |
| `PijlgebedVoorkeur` | Vandaag, Instellingen | Gebruiker past tekst aan; wijzigingen direct zichtbaar. |
| `Favorieten` | Gebeden, Psalter waar afgesproken | Bewaren en terugvinden. |
| `Herinneringen` | Etmaal, Instellingen | Optioneel; pas na native test en toestemming. |
| `DesignTokens` | Alle schermen | Eén vast systeem voor kleuren, typografie, spatiëring, kaarten, ondernavigatie en iconen. |

## 5. Routing: technische richtlijn voor Claude

Dit is een **conceptuele route-indeling**, geen opdracht om bestaande werkende Expo-routes direct te hernoemen. Vergelijk eerst met `mobile/src/app/` en behoud werkende koppelingen.

```text
(tabs)/vandaag
(tabs)/kalender
(tabs)/bidden
(tabs)/ontdek
(tabs)/meer

bidden/gebeden · bidden/gebeden/[id]
bidden/psalter · bidden/psalter/[psalm]
bidden/adem · bidden/etmaal · bidden/etmaal/[dienst]
ontdek/adem · ontdek/etmaal
ontdek/week · ontdek/week/[dag]
ontdek/jaar · ontdek/jaar/[periode]
ontdek/pascha · ontdek/pascha/[datum-of-onderdeel]
ontdek/geboorte · ontdek/geboorte/[datum-of-onderdeel]
meer/vasten · meer/heiligen · meer/heiligen/[id]
meer/feesten · meer/feesten/[id]
meer/instellingen · meer/bronnen
```

Navigeren vanuit Kalender of Vandaag moet de relevante datum als routeparameter of bewaarde context doorgeven. *Adem* en *Etmaal* onder Bidden en Ontdek delen de schermimplementatie.

## 6. Afbeeldingen en design: harde opleverregels

1. **Gebruik de meest recent goedgekeurde Vandaag-mock-up als ongewijzigde visuele referentie.** Niet de later gemaakte alternatieve style boards.
2. **Origineel Sinaï-icoon:** bestand `Christ_Icon_Sinai_6th_century(5).jpg` (door gebruiker aangeleverd). Geen AI-gegenereerde Christus in productiebanner. Plaats als onveranderde laag, gecombineerd met niet-figuratieve kloosteromgeving en licht.
3. **Geen nieuwe religieuze figuren genereren.** Ook niet op iconenoverzichten, in banners of als tijdelijk plaatje.
4. **Donkerbruine bottom bar** met de actieve tab in een verlichte nis (22-12-2026); vijf onderscheiden sobere navigatiesymbolen. Geen goud-bronzen reliëf- of 3D-iconen.
5. **Vaste kaartstijl:** verweerd perkament, zachte warme randen, rustige bruin/sepiakleurige 2D-symbolen, fijne typografie. Geen nieuwe knopvarianten. Eén knoppenset van zes soorten in `src/components/knoppen.css` en `Knoppen.tsx` (23-12-2026): bladwijzer, slotkader (Amen), gewone knop, tekstlink, onderwerpknop en luisterknop (de enige ovale).
6. **Assetbestanden tekstvrij:** statische decoratieve afbeeldingen mogen geen bijbeltekst, datum, navigatielabel of andere inhoud bevatten; render die in React Native.
7. **Niet automatisch alles uit gegenereerde mock-ups halen:** wanneer bronbestand of zuivere losstaande laag ontbreekt, rapporteer dit. Maak niet ongemerkt een nieuw icoon/portret.
8. **Psalter** volgt de door gebruiker aangeleverde gedrukte pagina: warm papier, rood opschrift, klassieke tekst, versnummers rechts; historisch illustratiemateriaal uitsluitend als later authentiek aangeleverd.
9. Licht/donker behouden, zonder de goedgekeurde kleurverhoudingen van bestaande mock-ups te vervangen.

## 7. Implementatie- en acceptatievolgorde

1. **Bronnen/ontwerp verifiëren:** controleer dat huidige originele assets en goedgekeurde mock-ups aanwezig zijn. Markeer ontbrekende assets zonder ze te verzinnen.
2. **Vandaag afronden:** exacte kaartvolgorde, beeldcompositie, blauwe navigatie, functionele koppelingen; test 390×844 en 430×932, licht/donker.
3. **Kalender afronden:** inline dagdetails, datumcontext en hergebruik gedeelde componenten.
4. **Bidden:** gebedsuren (vier blokken), Gebeden, Psalter, Adem; geen gefabriceerde dienstteksten. De achtergrond van de uren staat onder Ontdek.
5. **Ontdek:** Week, Jaar, Pascha, Geboorte; overeenkomstige kaarten; tellers en daggegevens gekoppeld aan `ot17`.
6. **Meer:** Vasten, Heiligen inclusief Lage Landen, Feesten, Instellingen, Bronnen.
7. **Cross-cutting:** delen, favorieten, toegankelijke tekstgrootte, thema's, herinneringen indien gevalideerd.
8. **Kwaliteitsborging:** sync-/pariteitscontroles, native toesteltests, dataovergangen, navigatie- en visuele screenshots, rechtencheck voor verspreiding.

## 8. Belangrijk onderscheid: vastgelegde wens versus huidige implementatie

- Deze mapping beschrijft het **beoogde product**; niet elk onderdeel bestaat al in de Expo-code.
- Een geslaagde web- of native *export* is geen volledige test op echte iOS-/Android-toestellen.
- Huidige bronbestanden en routes altijd **inspecteren vóór wijzigen**; werkende functionaliteit behouden.
- De gebruiker ontwikkelt **rechtstreeks in Claude**, niet via VS Code; opdrachten en overdracht hierop richten.

---

### Compacte implementatieregel voor Claude

> Volg deze mapping voor **navigatie en functionaliteit**; volg de *laatst goedgekeurde mock-up en originele beeldbestanden* voor de **vormgeving**. `ot17/` is de enige waarheid voor alle **liturgische inhoud**. Geen nieuwe religieuze afbeeldingen, geen nieuwe ontwerpvarianten en geen dubbele logica.
