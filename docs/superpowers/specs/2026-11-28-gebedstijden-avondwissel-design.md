# Eigen gebedstijden en de liturgische dag vanaf de vespers

**Datum:** 28 november 2026 · **Status:** ontwerp, akkoord gebruiker op de opzet (28-11-2026)

## Aanleiding

Mail van de parochie (november 2026) en hun antwoord (28-11-2026):

- Liturgisch begint de dag bij de vespers. Zaterdagavond na de dienst is het al zondag; de vooravond van Sint-Nicolaas
  wordt op 5 december gevierd. De datum blijft de wereldse datum, maar vanaf de vespers gelden de diensten en de
  Schriftlezingen al van de volgende dag.
- Zelf de tijden van de diensten kunnen kiezen (bijv. vespers om 20.00 uur) en uren kunnen samennemen (het derde en zesde
  uur, zoals in kloosters en op zondagochtend).

## Doel

1. In Instellingen per dienst een eigen tijd; die bepaalt het actuele gebedsuur, de herinneringen en het moment waarop de
   liturgische dag begint (de vesperstijd).
2. Een keuze "Derde en zesde uur samen".
3. Vanaf de vesperstijd tonen de liturgische onderdelen de volgende dag; de datum en het vasten blijven bij de gewone dag.

## Gedrag

### Gebedstijden

- Standaard de huidige tijden: Vespers 18.00, Completen 21.00, Middernacht 0.00, Metten 3.00, Eerste uur 6.00, Derde uur
  9.00, Zesde uur 12.00, Negende uur 15.00. "Standaardtijden herstellen" zet alles terug.
- Bewaard op het toestel (`localStorage`, sleutel `gebedstijden`); ongeldige waarden vallen terug op de standaard.
- De vesperstijd moet tussen 12.00 en 23.59 liggen (anders is "vanaf de vespers" niet zinvol); daarbuiten geldt de
  standaard.
- Het actuele gebedsuur: de dienst met de laatste begintijd vóór of op nu; vóór de vroegste tijd van de dag de dienst met
  de laatste tijd (van de avond ervoor).
- De herinneringen gebruiken dezelfde tijden (ook via de meldingenserver: de tijden gaan mee met de voorkeuren).

### Derde en zesde uur samen

- Staat het aan, dan is van de tijd van het Derde uur tot de tijd van het Negende uur het Derde uur het actuele uur.
- Aan het eind van het hele Derde uur een knop "Verder met het Zesde uur" (naar het begin van het Zesde uur).
- "Beluister dit uur" bij het Derde uur speelt de psalmen van beide uren achter elkaar.
- De herinnering voor het Zesde uur vervalt zolang dit aan staat.

### De liturgische dag

`liturgischeDatum(nu)` = de gewone datum, of de volgende dag vanaf de vesperstijd.

Volgt de liturgische datum:

- Vandaag: de rij Feesten & heiligen (met naamdagen), de Schriftlezingen (rij en leesvenster), de toon en de periode in
  Het kerkelijk jaar, en het kleine feesticoon met het tropaar.
- Gebedsweg: het blok "De Kerk vandaag" (dag, heilige of feest, toon).

Blijft bij de gewone datum:

- De datum bovenaan Vandaag, de Kalender, de dagvensters en het vasten.
- Het pijlgebed.

Als de liturgische datum afwijkt, staat boven de liturgische lijst op Vandaag klein "Vanaf de vespers: zondag
30 november"; in de gebedsweg heet het blok dan "De Kerk vanaf de vespers".

## Onderdelen

- `src/lib/gebedstijden.ts` (nieuw): type `Gebedstijden`, `STANDAARD_GEBEDSTIJDEN`, `schoonGebedstijden()`,
  `tijdVan()`, `dienstOp()`, `liturgischeDatum()` (puur), store met `useGebedstijden()`, `zetTijd()`, `zetSamen()`,
  `herstelTijden()`, `huidigeGebedstijden()`, en de hooks `useDienstNu()` en `useLiturgischeDatum()`.
- Bidden, Etmaal, Vandaag (en het actuele uur elders) gebruiken `useDienstNu()` in plaats van `dienstVanHetUur(new Date())`.
- `herinneringPlanning.ts`: veld `tijden` in `Herinneringen`, gebruikt in `meldingenRond()`; `samen` laat het Zesde uur
  weg.
- Instellingen → Gebedsuren: tijdvelden per dienst, de schakelaar en "Standaardtijden herstellen".
- Gebedsweg: knop "Verder met het Zesde uur", "Beluister dit uur" voor beide uren, "De Kerk vandaag" met de liturgische
  datum.
- Vandaag: de liturgische datum voor de genoemde onderdelen en het label.

## Controles

- `check:gebedstijden` (nieuw): actuele uur met standaard- en eigen tijden (17.59 → Negende uur, 18.00 → Vespers, 2.30 →
  Middernacht, vespers 20.00 → om 19.00 nog het Negende uur), samennemen (12.30 → Derde uur), ongeldige invoer,
  liturgische datum (zaterdag 28-11-2026 17.59 → 28-11, 18.00 → 29-11; vespers 20.00 → 19.30 nog 28-11; 31-12 18.00 →
  1-1).
- `check:herinneringen`: eigen tijd voor een uur, en geen Zesde uur bij samennemen.
- Preview: na de vesperstijd de lezingen en de heiligen van de volgende dag op Vandaag; eigen tijden in Instellingen.

## Buiten deze opzet

- Andere combinaties van uren.
- De gregoriaanse lezingen (aparte specificatie).
- De liturgische dag in de Kalender of de dagvensters.
