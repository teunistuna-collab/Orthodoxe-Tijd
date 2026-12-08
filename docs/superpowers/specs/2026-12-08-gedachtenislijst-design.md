# Gedachtenislijst: namen van levenden en ontslapenen in het gebed thuis

**Datum:** 8 december 2026 · **Status:** gebouwd; bijgewerkt 8-12-2026 naar één pagina met gebedsscherm

## Doel

Een persoonlijke gedachtenislijst voor het gebed thuis, zoals een papieren gedachtenisboekje: de gelovige zet de namen van
levenden en ontslapenen in de app en bidt het gebed voor de levenden en voor de ontslapenen met die namen erin. Niet
bedoeld als briefje voor de priester (proskomedie of panichida). Tweede deelproject van de verdieping (zie
`2026-12-07-woordenlijst-design.md`).

## Bron

Het gebed voor de levenden en het gebed voor de ontslapenen zijn aangeleverd door de gebruiker
(`Gebed-voor-de-levenden-en-ontslapenen.txt`, 7-12-2026) en worden letterlijk overgenomen; geen andere gebedstekst
toevoegen of verzinnen.

> **Gebed voor de levenden**
> Red, Heer, en ontferm U over mijn geestelijk vader ..., mijn ouders ..., familieleden ..., vrienden ..., meerderen ...,
> leraren ..., weldoeners ... en alle rechtgelovige christenen.

> **Gebed voor de ontslapenen**
> Schenk rust, Heer, aan de zielen van Uw ontslapen dienaren en dienaressen: mijn ouders ..., familieleden ..., vrienden ...,
> weldoeners ... en van alle rechtgelovige christenen. Vergeef hun al hun gewilde en ongewilde zonden en schenk hun Uw
> hemels Koninkrijk.

**Open:** uit welk gebedenboek de gebeden komen. Zodra de gebruiker dat noemt, staat de bron onder de gebeden (zoals bij
Gebeden); tot dan geen bronregel.

## Plaats

- Nieuwe pagina `#gedachtenis`, alleen mobiel (zoals `bidden`, `meer`, `woordenlijst` in `App.tsx`: op ≥768px geen pagina).
- Bereikbaar via een nieuwe rij **Gedachtenis** in de lijst op Bidden (`REGELS` in `Bidden.tsx`), met als onderregel "Bid
  voor levenden en ontslapenen".
- Banner zoals Woordenlijst (`em-banner vg-ontdek-banner`, terug naar `#bidden`). Een eigen beeld alleen als de gebruiker
  het aanlevert; tot dan een bestaand Bidden-beeld. Geen verzonnen religieuze afbeeldingen.

## Eén pagina, twee lijsten

Bovenaan twee knoppen naast elkaar (`aria-pressed`), in de stijl van de dagkiezer op Heiligen (rechthoekig, licht perkament,
gouden rand; de gekozen met donkerder rand en warme vulling): **Voor de levenden** en **Voor de ontslapenen**. Standaard
*Voor de levenden*. Daaronder alleen de gekozen lijst, zodat je niet langs de andere hoeft te scrollen.

Onder de knoppen één rij **Bid voor de levenden** / **Bid voor de ontslapenen**, met "Met N namen" of "Nog zonder namen".
Die opent het gebedsscherm.

### Gebedsscherm

Eigen scherm zoals Bid kort, in vier stappen met **Verder** en een teller ("1 van 4"): het openingsgebed (de aanbidding
van Bid kort), het gebed met titel en de namen op de puntjes, "Waarlijk, het is waardig" (aangeleverd door de gebruiker,
8-12-2026) en het slotgebed van Bid kort met onderaan **Amen**. Adressen `#gedachtenis/<lijst>`, `/2`, `/3`, `/4`; Verder vervangt het adres, zodat het gebed één plek in de geschiedenis houdt.
Volledig scherm op de gebedshoek van de gebruiker (8-12-2026, `public/images/gedachtenis/hoek-uit.webp` en
`hoek-aan.webp`), tekst onderaan zoals bij Bid kort; op stap 1 de knop "Steek de kaarsen aan", die de foto met brandende
kaarsen zacht laat invloeien (blijft aan tot het gebed sluit). Het scherm blijft aan. Na sluiten staat de
focus op de rij "Bid voor …". Sluiten met ×, Amen of Escape: kwam je van de lijst, dan een echte stap terug (de terugknop van de telefoon
opent het gebed niet opnieuw); rechtstreeks geopend, dan wordt het adres vervangen door `#gedachtenis`.

Invulregels (`vulGebed`):

1. Het gebed is een reeks vaste stukken en groepen. Elke groep heeft een tekst zoals in de bron ("mijn geestelijk vader",
   "mijn ouders", "familieleden" …) en de namen in die groep.
2. Namen in een groep: in volgorde van toevoegen, samengevoegd als "A", "A en B", "A, B en C".
3. Een groep zonder namen valt weg, met de komma erna.
4. Begint de eerste overgebleven groep niet met "mijn", dan komt "mijn" ervoor (de bron zet "mijn" alleen voor de eerste
   twee groepen, maar bedoelt het voor alle).
5. Het slot ("en alle rechtgelovige christenen." / "en van alle rechtgelovige christenen. Vergeef …") blijft altijd staan.
6. Is de lijst (levenden of ontslapenen) helemaal leeg: het gebed ongewijzigd, met de puntjes.

Voorbeeld: ouders Nikolaas en Maria, vriend Petrus →
"Red, Heer, en ontferm U over mijn ouders Nikolaas en Maria, vrienden Petrus en alle rechtgelovige christenen."

Notities staan niet in het gebed. Namen zijn gewone tekst (geen begrippen-markering, geen links).

### Namen

Onder de Bid-rij, voor de gekozen lijst, de groepen uit het gebed, in de volgorde van het gebed:

- levenden: geestelijk vader, ouders, familieleden, vrienden, meerderen, leraren, weldoeners
- ontslapenen: ouders, familieleden, vrienden, weldoeners

Per groep de namen met hun notitie (klein, eronder). Per naam: wijzigen en verwijderen; verwijderen vraagt bevestiging
(`window.confirm`, zoals Onze heiligen). Onderaan een formulier *Naam toevoegen*: doopnaam (verplicht),
groep (keuzelijst, verplicht), notitie (optioneel, bv. "ziek", "reiziger", "pas gedoopt").

Eén zin op de pagina: "De namen staan alleen op dit toestel. Wis je de browsergegevens of gebruik je een ander toestel, dan
is de lijst er niet."

## Gegevens

`src/lib/gedachtenis.ts` (zonder React of browser, zodat een controlescript het los kan lezen):

```ts
export type Lijst = 'levenden' | 'ontslapenen';
export type Groep = 'geestelijk-vader' | 'ouders' | 'familie' | 'vrienden' | 'meerderen' | 'leraren' | 'weldoeners';
export interface Naam {
  id: string;        // uniek in de lijst
  lijst: Lijst;
  groep: Groep;      // moet bij de lijst horen (ontslapenen: ouders, familie, vrienden, weldoeners)
  naam: string;      // doopnaam, 1-80 tekens
  notitie: string;   // 0-80 tekens
}
export const MAX_NAMEN = 100;
export const MAX_TEKST = 80;
export const GEBEDEN: Record<Lijst, { titel; begin; groepen: { groep; label; tekst }[]; slot }>;  // uit de bron
export function vulGebed(lijst: Lijst, namen: Naam[]): string;           // regels hierboven
export function schoonNamen(v: unknown): Naam[];                          // onbetrouwbare opslag → geldige lijst
```

`src/lib/gedachtenisOpslag.ts`: `localStorage`-sleutel `gedachtenis`, zelfde patroon als `onzeHeiligenOpslag.ts`
(`useSyncExternalStore`, `storage`-event, `voegToe` / `wijzig` / `verwijder`). Bij een fout of ongeldige opslag een lege lijst;
nooit een witte pagina. Niets wordt verstuurd: geen pushserver, geen herinneringen, geen netwerk.

`schoonNamen`: alleen objecten met geldige `lijst` en een `groep` die bij die lijst hoort; `naam` getrimd en niet leeg;
teksten afgekapt op 80; dubbele id's weg; hoogstens 100.

## Toegankelijkheid

Formuliervelden met zichtbaar label; tikdoelen minstens 44px; de lijstkeuze met `aria-pressed`; het gebedsscherm als dialoog met focus op de titel; het gebed als gewone
alinea's (voorleesbaar); bevestiging vóór verwijderen. Donkere modus via `donker.css` zoals de andere pagina's.

## Controle

`scripts/gedachtenis.check.ts`, `npm run check:gedachtenis` (esbuild + node:assert, zoals de andere checks):

- `vulGebed`: lege lijst geeft de brontekst ongewijzigd; één naam; twee en drie namen ("A en B", "A, B en C"); lege groepen
  vallen weg; "mijn"-regel wanneer de eerste groep "familieleden" is; slot ontslapenen blijft compleet.
- `schoonNamen`: rommel, onbekende groep, groep die niet bij de lijst hoort (meerderen bij ontslapenen), lege naam, te lange
  tekst, dubbele id, meer dan 100.

Daarna de pagina in de preview nalopen (toevoegen, wijzigen, verwijderen, herladen, beide lijsten, gebedsscherm openen en sluiten, donker).

## Buiten dit ontwerp

Briefje voor de priester, sterfdag- of naamdagherinneringen, synchronisatie tussen toestellen, export. Pas als de gebruiker
erom vraagt.
