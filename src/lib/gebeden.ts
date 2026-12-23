export interface Gebed {
  id: string;
  titel: string;
  wanneer: string;
  rubriek?: string;
  bron?: string;
  tekst: string;
  categorie: 'ochtend' | 'avond' | 'dagelijks' | 'liturgisch' | 'vasten' | 'pascha' | 'akathisten';
}

const BRON = 'Aangeleverde PDF';

/** Tijdelijk uit: de gebeden worden opnieuw aangeleverd. Zolang dit false is toont de Gebeden-pagina "worden binnenkort
 *  toegevoegd" en vindt het zoeken geen gebeden. Sinds 16-12-2026 staan hier alleen de gebeden die de app nu gebruikt;
 *  de rest (morgen-, avondgebeden, akathisten enz.) is weggehaald en staat nog in de git-geschiedenis. */
export const GEBEDEN_ZICHTBAAR = false;
// Al vrijgegeven (15-12-2026): deze gebeden zijn te lezen terwijl de rest nog uit staat (GEBEDEN_ZICHTBAAR)
export const VRIJ = ['begingebeden', 'onze-vader', 'moeder-gods-en-maagd', 'geloofsbelijdenis-pdf', 'slotgebeden'];

export const GEBEDEN: Gebed[] = [
  {
    // Doorgegeven door de gebruiker (16-12-2026), letterlijk
    id: 'begingebeden',
    titel: 'Begingebeden',
    wanneer: 'Waarmee elk gebed begint',
    bron: 'Aangeleverd (16-12-2026)',
    categorie: 'dagelijks',
    tekst: `In de naam van de Vader, de Zoon en de heilige Geest. Amen.

Hemelse Koning, Trooster, Geest van waarheid,
U, die overal tegenwoordig bent en alles vervult,
schatkamer van het goede, en schenker van het leven,
kom en verblijf in ons, reinig ons van alle smet,
en red onze zielen, o goede.

Heilige God, heilige Sterke, heilige Onsterfelijke,
ontferm u over ons.
Heilige God, heilige Sterke, heilige Onsterfelijke,
ontferm u over ons.
Heilige God, heilige Sterke, heilige Onsterfelijke,
ontferm u over ons.

Eer aan de Vader, de Zoon en de heilige Geest,
nu en altijd, en in de eeuwen der eeuwen. Amen.

Alheilige Drieheid, ontferm u over ons.
Heer, verzoen onze zonden,
Meester, vergeef ons onze wandaden,
Heilige, bezoek ons en genees onze zwakheden, omwille van uw naam.

Heer, ontferm u. (3x)

Eer aan de Vader, de Zoon en de heilige Geest,
nu en altijd, en in de eeuwen der eeuwen. Amen.

Onze Vader in de hemelen,
laat uw naam geheiligd worden,
laat uw koninkrijk komen,
laat uw wil geschieden, zoals in de hemel, zo ook op aarde.

Geef ons vandaag het brood dat wij nodig hebben,
en vergeef ons onze schulden, zoals ook wij vergeven wie ons iets schuldig zijn,
en leid ons niet in beproeving,
maar verlos ons van de kwade. Amen.

Heer, ontferm u (12x)

Eer aan de Vader, de Zoon en de heilige Geest,
nu en altijd, en in de eeuwen der eeuwen. Amen.`,
  },
  {
    // Doorgegeven door de gebruiker (16-12-2026), letterlijk
    id: 'onze-vader',
    titel: 'Onze Vader',
    wanneer: 'Het gebed dat de Heer ons leerde',
    bron: BRON,
    categorie: 'dagelijks',
    tekst: `Onze Vader in de hemelen,
laat uw naam geheiligd worden,
laat uw koninkrijk komen,
laat uw wil geschieden, zoals in de hemel, zo ook op aarde.

Geef ons vandaag het brood dat wij nodig hebben,
en vergeef ons onze schulden, zoals ook wij vergeven wie ons iets schuldig zijn,
en leid ons niet in beproeving,
maar verlos ons van de kwade. Amen.`,
  },
  {
    // Aangeleverd door de gebruiker (15-12-2026), letterlijk
    id: 'moeder-gods-en-maagd',
    titel: 'Wees gegroet, Moeder Gods',
    wanneer: 'De groet van de engel aan Maria',
    bron: 'Aangeleverd (15-12-2026)',
    categorie: 'dagelijks',
    tekst: `Moeder Gods en Maagd, verheug U, Maria, vol van genade, de Heer is met U. Gezegend zijt Gij onder de vrouwen en gezegend is de vrucht van uw schoot, want Gij hebt de Redder van onze zielen gebaard.`,
  },
  {
    id: 'geloofsbelijdenis-pdf',
    titel: 'Geloofsbelijdenis',
    wanneer: 'Het geloof van de Kerk',
    bron: BRON,
    categorie: 'dagelijks',
    tekst: `Ik geloof in één God, Vader, Alheerser,
Schepper van hemel en aarde,
van al het zichtbare en onzichtbare.

En in één Heer, Jezus Christus,
de eniggeboren Zoon van God,
geboren uit de Vader vóór alle eeuwen.
Licht uit Licht, ware God uit de ware God,
geboren, niet geschapen, één in wezen met de Vader;
en door wie alles geworden is.

Die om ons mensen en om onze redding
uit de hemel is neergedaald
en vlees heeft aangenomen door de heilige Geest
uit de maagd Maria, en mens geworden is.

Die voor ons onder Pontius Pilatus gekruisigd is,
geleden heeft en begraven is,
die opgestaan is op de derde dag, zoals in de Schriften staat,
die opgestegen is naar de hemelen,
en zetelt aan de rechterhand van de Vader.

Die zal wederkomen in glorie,
om levenden en doden te oordelen,
en aan wiens koninkrijk geen einde zal zijn.

En in de heilige Geest, Heer en Levendmaker,
die uitgaat van de Vader;
die aanbeden en verheerlijkt wordt
samen met de Vader en de Zoon;
die door de profeten gesproken heeft.

In één heilige, katholieke en apostolische Kerk;
Ik belijd één doop tot vergeving van zonden;
Ik verwacht de opstanding van de doden,
en het leven van de komende eeuwigheid.
Amen.`,
  },
  {
    // Doorgegeven door de gebruiker (17-12-2026), letterlijk
    id: 'slotgebeden',
    titel: 'Slotgebeden',
    wanneer: 'Waarmee elk gebed eindigt',
    bron: 'Aangeleverd (17-12-2026)',
    categorie: 'dagelijks',
    // Een regel die met spaties begint springt in (aangeleverd 18-12-2026, GebedenMobiel.tsx)
    tekst: `Waarlijk, het is waardig, u zalig te prijzen, Moeder Gods,
  u de altijd zaliggeprezen, alreine Moeder van onze God:
U, eerbiedwaardiger dan de cherubijnen,
  en onvergelijkelijk glorierijker dan de serafijnen,
die als maagd God, het Woord, hebt gebaard,
  in waarheid Gods Moeder: u verheffen wij.

Door de gebeden van onze heilige vaders en moeders,
  Heer Jezus Christus onze God, ontferm u over ons. Amen.`,
  },
  {
    // De aanbidding (aangeleverd 17-12-2026); ook de eerste stap van Bid kort (lib/gebedsweg.ts, AANBIDDING)
    id: 'kom-laat-ons',
    titel: 'Kom, laat ons aanbidden',
    wanneer: 'Aan het begin van het gebed',
    bron: 'Aangeleverd (17-12-2026)',
    categorie: 'dagelijks',
    tekst: `Kom, laat ons aanbidden en neerknielen voor God, onze Koning.

Kom, laat ons aanbidden en neerknielen voor Christus, onze Koning en God.

Kom, laat ons aanbidden en neerknielen voor Christus zelf, onze Koning en onze God.`,
  },
  {
    // Het slot van elk gebed (XXE5 in de opzet Bidden met de Vroege Kerk); ook het laatste deel van Slotgebeden
    id: 'door-de-gebeden',
    titel: 'Door de gebeden',
    wanneer: 'Waarmee elk gebed eindigt',
    bron: 'Aangeleverd (17-12-2026)',
    categorie: 'dagelijks',
    tekst: `Door de gebeden van onze heilige vaders en moeders,
  Heer Jezus Christus onze God, ontferm u over ons. Amen.`,
  },
  {
    id: 'jezusgebed',
    titel: 'Het Jezusgebed',
    wanneer: 'Door de dag heen, met het gebedssnoer (komboskini, tsjotki)',
    bron: BRON,
    categorie: 'dagelijks',
    tekst: `Heer Jezus Christus, Zoon van God, ontferm U over mij, zondaar.

(korter:) Heer Jezus Christus, ontferm U over mij.
(kortst:) Heer, ontferm U.`,
  },
];
