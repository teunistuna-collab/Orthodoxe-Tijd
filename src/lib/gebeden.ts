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
    tekst: `Ik geloof in één God, de almachtige Vader, Schepper van hemel en aarde, van al het zichtbare en onzichtbare.

En in één Heer, Jezus Christus, de eniggeboren Zoon van God, geboren uit de Vader vóór alle eeuwen.

Licht uit Licht, ware God uit de ware God,
geboren, niet geschapen, één in wezen met de Vader,
en door Wie alles geworden is;

Die om ons mensen, en om onze verlossing uit de hemel is nedergedaald, en vlees heeft aangenomen door de Heilige Geest uit de Maagd Maria, en Mens geworden is;

Die voor ons onder Pontius Pilatus gekruisigd is,
geleden heeft en begraven is;

Die opgestaan is op de derde dag volgens de Schriften;

Die opgevaren is ten hemel,
en zetelt aan de rechterhand van de Vader;

Die zal wederkomen in heerlijkheid,
om levenden en doden te oordelen,
en aan Wiens Rijk geen einde zal zijn.

En in de Heilige Geest, Heer en Levendmaker,
Die uitgaat van de Vader;
Die aanbeden en verheerlijkt wordt tezamen
met de Vader en de Zoon;
Die door de profeten gesproken heeft.

In één heilige, katholieke en apostolische Kerk.

Ik belijd één Doop tot vergeving van zonden.

Ik verwacht de opstanding van de doden,
en het leven van de komende eeuwigheid.
Amen.`,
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
