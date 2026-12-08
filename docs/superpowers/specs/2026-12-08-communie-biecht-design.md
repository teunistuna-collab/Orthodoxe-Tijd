# Communie en biecht: uitleg, voorbereiding en dankgebeden

**Datum:** 8 december 2026 · **Status:** ontwerp, akkoord gebruiker op aanpak A en de drie ontwerpdelen (8-12-2026)

## Doel

Een plek onder Bidden voor de communie en de biecht: uitleg als ingang (voor zoekers en catechumenen én voor wie al in de
Kerk leeft), met daaronder de gebeden om echt mee te bidden: de gebeden vóór de communie, de dankgebeden na de communie
en een gewetensonderzoek vóór de biecht. Derde deelproject van de verdieping (zie `2026-12-07-woordenlijst-design.md`).

## Bron en traditie

- **Alle teksten levert de gebruiker aan**: de uitleg, de gebeden en het gewetensonderzoek. Ze worden letterlijk
  overgenomen; geen tekst verzinnen, aanvullen of parafraseren. Een onderdeel zonder aangeleverde tekst wordt niet getoond.
- Aanleveren bij voorkeur als txt of docx met een kopje boven elk deel (elk gebed, elke ode van de canon); aan die kopjes
  wordt het in delen gesplitst.
- **Traditie:** nu alleen Oosters Orthodox. De app kent nog geen splitsing per traditie; dit onderdeel is één versie,
  gemarkeerd als Oosters Orthodox. Andere tradities pas als de gebruiker die teksten aanlevert.
- **Bron:** één regel onderaan de pagina en in elk leesvenster, zodra de gebruiker de bron noemt; tot dan geen bronregel.

## Plaats en navigatie

- Nieuwe pagina `#communie`, alleen mobiel (zoals `bidden`, `gedachtenis` in `App.tsx`: op ≥768px geen pagina).
- Een rij **Communie en biecht** op Bidden (`REGELS` in `Bidden.tsx`), direct onder Gedachtenis, onderregel "Voorbereiding
  en dankgebeden". De rij staat er alleen als er minstens één aangeleverde tekst is.
- Banner zoals Gedachtenis (`em-banner vg-ontdek-banner`, terug naar `#bidden`), met het aangeleverde beeld van kelk en
  diskos (`/images/communie/banner-800.webp`, uitsnede met de kelk bovenin).

## De pagina

1. Bovenaan twee knoppen naast elkaar (`aria-pressed`), dezelfde lijstkeuze als op Gedachtenis (`gd-lijstkeuze`): **Communie** en **Biecht**. Standaard *Communie*.
2. Daaronder voor de gekozen kant de uitleg van de gebruiker (alinea's op perkament).
3. Dan de rijen (`ov-rij`, zoals Bid voor … op Gedachtenis), alleen voor onderdelen met tekst:
   - Communie: **Gebeden vóór de communie** (`voor`), **Dankgebeden na de communie** (`na`);
   - Biecht: **Gewetensonderzoek** (`geweten`), **Gebed vóór de biecht** (`biecht-gebed`, als aangeleverd).
   Elke rij met de regel "wanneer" eronder.
4. Onderaan de bronregel (zodra bekend).

Heeft een kant nog geen uitleg en geen rijen, dan staat er één zin: "De teksten worden binnenkort toegevoegd."

## Leesvenster

Een rij opent het onderdeel als leesvenster op perkament (`#communie/voor`, `#communie/na`, `#communie/geweten`,
`#communie/biecht-gebed`), als laag (`Laag` uit `MobielLaag.tsx`) met × en terug, zoals de leesvensters elders in de app.

- Titel, regel "wanneer", dan de delen onder elkaar, elk met zijn eigen kopje.
- A− en A+ (de bestaande leesvoorkeur, `--lees-schaal`); donkere modus via `donker.css`.
- Bij een gebed (niet bij het gewetensonderzoek) bovenaan de knop **Bid stap voor stap**.
- Sluiten (×, Escape): kwam je van de pagina, dan een echte stap terug; anders het adres vervangen door `#communie`.

## Stap voor stap: het gedeelde gebedsscherm

Het gebedsscherm van Gedachtenis wordt een los onderdeel, `src/components/Gebedshoek.tsx`, dat Gedachtenis en Communie
allebei gebruiken. Gedachtenis blijft er hetzelfde uitzien en werken.

- Gebedshoek van de gebruiker als achtergrond (`/images/gedachtenis/hoek-uit.webp`, `hoek-aan.webp`); op stap 1 **Steek
  de kaarsen aan**; de kaarsen blijven aan tot het gebed sluit.
- Elk deel is één stap; lange delen scrollen binnen de stap. Verder, teller ("3 van 9"), A−/A+, × en op de laatste stap
  **Amen**.
- Adres `#communie/<onderdeel>/bid/<n>`. Verder vervangt het adres (één plek in de geschiedenis). Amen en × gaan terug
  naar het leesvenster van dat onderdeel, met een echte stap terug als je daarvandaan kwam, zodat de terugknop van de
  telefoon het gebed niet opnieuw opent.
- Het scherm blijft aan (`useSchermAan`). Na sluiten staat de focus weer op de knop die het opende (of de rij).

## Opmaak van de teksten

- Letterlijk, met de regelafbrekingen zoals aangeleverd; een lege regel begint een nieuwe alinea.
- Aanwijzingen tussen haakjes, zoals "(3x)" of "(buiging)", klein en rood (`gw-rubriek`, zoals in Bid kort), zodat ze niet
  hardop gelezen worden. Op de donkere gebedshoek en in de donkere modus in het lichtere nachtrood (`#d0685a`). Ze blijven gewone tekst in de opmaak, dus een schermlezer leest ze ook voor.
- Geen begrippen-markering in de gebeden (zoals bij Gebeden); wel in de uitleg (zoals in andere verklarende teksten).

## Gegevens

`src/lib/communie.ts` (zonder React of browser, zodat een controlescript het los kan lezen):

```ts
export type Kant = 'communie' | 'biecht';
export type OnderdeelId = 'voor' | 'na' | 'geweten' | 'biecht-gebed';
export interface Deel { titel: string; tekst: string }
export interface Onderdeel {
  id: OnderdeelId;
  kant: Kant;
  titel: string;        // bv. "Gebeden vóór de communie"
  wanneer: string;      // bv. "De avond vóór en de ochtend van de communie"
  bidbaar: boolean;     // false voor het gewetensonderzoek: geen "Bid stap voor stap"
  delen: Deel[];        // leeg = nog niet aangeleverd, niet tonen
}
export const UITLEG: Record<Kant, string[]>;   // alinea's; leeg = nog niet aangeleverd
export const ONDERDELEN: Onderdeel[];
export const BRON: string | null;
export function zichtbaar(kant?: Kant): Onderdeel[];      // alleen onderdelen met delen
export function heeftInhoud(): boolean;                   // voor de rij op Bidden
export function splitsRubrieken(regel: string): { tekst: string; rubriek: boolean }[];  // "(3x)" apart
```

Niets wordt opgeslagen: geen localStorage, geen notities, niets aanvinken, geen netwerk.

## Toegankelijkheid

Knoppen Communie/Biecht met `aria-pressed`; koppen in volgorde (h1 pagina, h2 per kant; in het leesvenster h1 titel en h2 per deel);
tikdoelen minstens 44px; focus op de titel bij openen van een laag en terug op de opener na sluiten; zichtbare focus.

## Controle

`scripts/communie.check.ts`, `npm run check:communie` (esbuild + node:assert, zoals de andere checks):

- elk getoond onderdeel: unieke id, titel, wanneer, elk deel met titel en niet-lege tekst;
- `zichtbaar` laat onderdelen zonder delen weg, per kant; `heeftInhoud` is false zolang alles leeg is;
- `splitsRubrieken`: "(3x)", "(buiging)" en een regel zonder aanwijzing; haakjes midden in een zin;
- het gewetensonderzoek is niet bidbaar.

Daarna in de preview nalopen: pagina zonder teksten (rij op Bidden weg), met teksten, leesvenster, stap voor stap,
kaarsen, terugknop, donker, en Gedachtenis ongewijzigd.

## Buiten dit ontwerp

Andere tradities, herinneringen ("morgen communie"), een vastenkalender rond de communie, een gebed na de biecht. Pas als de gebruiker erom vraagt.
