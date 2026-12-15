# Gedenkdagen van ontslapenen — ontwerp

Datum: 15-12-2026. Bouwt voort op de gedachtenislijst (`2026-12-08-gedachtenislijst-design.md`).

## Doel

Wie een ontslapene op de gedachtenislijst zet, kan de sterfdag invullen. Op de Orthodoxe gedenkdagen van die persoon, en op de
zielenzaterdagen voor alle ontslapenen, nodigt Vandaag uit tot gebed. Zo helpt de app een gebruik dat elke Orthodoxe gelovige
kent, maar dat makkelijk vergeten wordt: de 3e, 9e en 40e dag, de jaardag en de zaterdagen der overledenen.

## Besloten met de gebruiker

- Gedenkdagen: 3e, 9e en 40e dag; elke jaardag (ook de eerste); de zielenzaterdagen.
- Geen halfjaar.
- Alleen een regel op Vandaag. Geen melding; de herinneringen en de meldingenserver blijven ongewijzigd.
- Aanpak: de bestaande Gedachtenis-rij in het gebedspaneel van Vandaag past zich aan; er komt geen nieuwe rij of kaart.

## Gegevens

`Naam` in `src/lib/gedachtenis.ts` krijgt één optioneel veld:

```ts
/** Sterfdag als 'JJJJ-MM-DD' (burgerlijke datum); alleen bij lijst 'ontslapenen' */
sterfdag?: string;
```

- `schoonNamen()` neemt `sterfdag` alleen over als de naam op de lijst `ontslapenen` staat, de waarde de vorm `JJJJ-MM-DD`
  heeft, een echte datum is en niet in de toekomst ligt. Anders valt het veld weg; de naam zelf blijft.
- Bestaande opgeslagen lijsten (zonder `sterfdag`) blijven werken zonder omzetting.
- De sterfdag is een burgerlijke datum; de keuze Juliaans/nieuw speelt er geen rol bij.

## Berekening

Een nieuwe functie, zonder React of browser, in `src/lib/gedachtenis.ts`:

```ts
export type Gedenkdag =
  | { soort: '3e' | '9e' | '40e' | 'jaardag'; naam: string }
  | { soort: 'zielenzaterdag' };

export function gedenkdagenOp(datum: Date, namen: Naam[]): Gedenkdag[];
```

- De sterfdag telt als dag 1:
  - 3e dag = sterfdag + 2 dagen
  - 9e dag = sterfdag + 8 dagen
  - 40e dag = sterfdag + 39 dagen
- Jaardag: elk jaar na het sterfjaar op dezelfde dag en maand. Een sterfdag op 29 februari valt in een gewoon jaar op 28
  februari.
- Zielenzaterdag: als de dag in `src/lib/feesten.ts` een feest heeft met `kort: 'Zielenzaterdag'` (vijf beweeglijke
  zaterdagen, berekend vanaf het Orthodoxe Pascha; dat is in beide kalenders hetzelfde). Alleen als er minstens één ontslapene op de lijst staat; een
  sterfdag is daarvoor niet nodig.
- Alleen namen van de lijst `ontslapenen` tellen mee.

## Vandaag

In `src/components/Vandaag.tsx` gaat de uitkomst van `gedenkdagenOp()` mee in de bestaande prop `gedachtenis`. In
`src/components/VandaagMobiel.tsx` toont de Gedachtenis-rij in het gebedspaneel:

| Situatie | Titel | Onderregel | Link |
|---|---|---|---|
| Eén gedenkdag | 40e dag van Maria (of: 3e dag, 9e dag, Jaardag van Maria) | Bid voor de zielenrust | `#gedachtenis/ontslapenen` |
| Meer namen | Gedenkdag van Maria en Jan (drie of meer: Gedenkdag van Maria, Jan en Piet) | Bid voor de zielenrust | `#gedachtenis/ontslapenen` |
| Zielenzaterdag | Zielenzaterdag | Gedenk al je ontslapenen | `#gedachtenis/ontslapenen` |
| Zielenzaterdag én eigen gedenkdag | de eigen gedenkdag (zoals hierboven) | Zielenzaterdag · bid voor de zielenrust | `#gedachtenis/ontslapenen` |
| Geen van beide | zoals nu | zoals nu | zoals nu |

- De onderregel is geslachtsneutraal ("de zielenrust"), omdat de app niet weet of het om een man of vrouw gaat.
- `#gedachtenis/ontslapenen` opent het bestaande gebed voor de ontslapenen; daarin staan alle ontslapenen, dus ook deze naam.
- Het label "GEDACHTENIS" en de opmaak van de rij blijven gelijk.

## Gedachtenis-scherm

In `src/components/Gedachtenis.tsx` krijgt het formulier voor een naam op de lijst Ontslapenen een optioneel veld "Sterfdag":

- een gewone `<input type="date">` met `max` op vandaag, zonder eigen datumkiezer;
- leeg laten mag;
- bij een bestaande naam aan te passen of te wissen, net als de notitie;
- bij levenden staat het veld er niet;
- in de lijst staat de sterfdag klein onder de naam, in de vorm "† 3 november 2026".

## Niet in dit ontwerp

- Meldingen voor gedenkdagen.
- Halfjaar.
- Demetrius-zaterdag; die staat niet in de feestenlijst.
- Een eigen gebed per gedenkdag; het bestaande gebed voor de ontslapenen wordt gebruikt.

## Controle

`scripts/gedachtenis.check.ts` krijgt gevallen voor `gedenkdagenOp()` en `schoonNamen()`:

- 3e, 9e en 40e dag na een sterfdag, ook over een maand- en jaargrens;
- de eerste en een latere jaardag;
- een sterfdag op 29 februari, in een gewoon jaar en in een schrikkeljaar;
- een zielenzaterdag (vleesdervingszaterdag en de zaterdag voor Pinksteren);
- zielenzaterdag zonder ontslapenen: geen gedenkdag;
- een naam van de lijst levenden met een sterfdag: telt niet mee, en `schoonNamen()` laat het veld weg;
- een ongeldige of toekomstige sterfdag: het veld valt weg, de naam blijft.

Daarna in de preview: een naam toevoegen met een sterfdag die vandaag een gedenkdag maakt, en de Gedachtenis-rij op Vandaag
bekijken in licht en donker.
