// Diensten van het etmaal met hun psalmen: de enige bron voor Etmaal, Vandaag en Psalmen.
// Verplaatst uit UrenCyclus.tsx, inhoud ongewijzigd.

import { letterBeeld } from './letters';

export type PsalmMapping = {
  title: string;
  pdf: string;
};

export type Kernvers = {
  reference: string;
  verses: string[];
};

export type ServiceMapping = {
  title: string;
  time: string;
  ring: number;
  dot: string;
  pdf: string;
  psalms: PsalmMapping[];
  kernvers: Kernvers;
  /** Kernverzen van de andere psalmen van deze dienst (Kort in de gebedsweg); het eigen kernvers staat hierboven. */
  psalmKernverzen?: Kernvers[];
  // Hoofdgedachtenis per dienst, bron: "De orthodoxe etmaalcyclus.docx".
  hoofdgedachtenis: string;
};

export const serviceConfig: ServiceMapping[] = [
  {
    title: 'Vespers',
    time: '18:00',
    ring: 18,
    dot: '#d9a645',
    pdf: '/data/pdfs/Vespers.pdf',
    kernvers: { reference: 'Psalm Kernvers: 103:24', verses: ['Hoe groots zijn uw werken,', 'Heer, met wijsheid hebt U alles gemaakt.'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 140:2', verses: ['Laat mijn gebed als wierook naar U opstijgen', 'en het opheffen van mijn handen als een avondoffer zijn.'] },
      { reference: 'Psalm Kernvers: 141:6', verses: ['Tot U, Heer, roep ik,', 'en zeg: ‘U bent mijn hoop,', 'mijn erfdeel in het land van de levenden.’'] },
      { reference: 'Psalm Kernvers: 129:1–2', verses: ['Vanuit de diepten roep ik tot U, Heer.', 'Luister, Heer, naar mijn stem;', 'laat uw oren acht slaan', 'op mijn smeekgebed.'] },
      { reference: 'Psalm Kernvers: 116:2', verses: ['Want zijn barmhartigheid is machtig over ons', 'en de waarheid van de Heer duurt eeuwig voort.'] },
    ],
    psalms: [
      { title: 'Psalm 103', pdf: '/data/pdfs/Psalm 103.pdf' },
      { title: 'Psalm 140', pdf: '/data/pdfs/Psalm 140.pdf' },
    ],
    hoofdgedachtenis: 'Begin kerkelijke dag; avond en licht',
  },
  {
    title: 'Completen',
    time: '21:00',
    ring: 21,
    dot: '#b76b39',
    pdf: '/data/pdfs/Completen.pdf',
    kernvers: { reference: 'Psalm Kernvers: 50:12', verses: ['Schep een rein hart in mij, God,', 'en vernieuw in mijn binnenste een oprechte geest.'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 69:2', verses: ['God, haast U om mij te redden.', 'Heer, kom mij snel te hulp.'] },
      { reference: 'Psalm Kernvers: 142:2', verses: ['Daag uw dienaar niet voor het gerecht,', 'want voor U wordt niemand die leeft rechtvaardig bevonden.'] },
    ],
    psalms: [{ title: 'Psalm 50', pdf: '/data/pdfs/Psalm 50.pdf' }],
    hoofdgedachtenis: 'Gebed vóór de nachtrust',
  },
  {
    title: 'Middernachtdienst',
    time: '00:00',
    ring: 0,
    dot: '#8c4a35',
    pdf: '/data/pdfs/Middernachtdienst.pdf',
    kernvers: { reference: 'Psalm Kernvers: 118:12', verses: ['Gezegend bent U, Heer,', 'leer mij uw voorschriften.'] },
    psalms: [{ title: 'Psalm 118', pdf: '/data/pdfs/Psalm 118.pdf' }],
    hoofdgedachtenis: 'Waakzaamheid en verwachting',
  },
  {
    title: 'Metten',
    time: '03:00',
    ring: 3,
    dot: '#d9c07a',
    pdf: '/data/pdfs/Metten.pdf',
    kernvers: { reference: 'Psalm Kernvers: 62:9', verses: ['Ik ben aan U gehecht, met heel mijn ziel,', 'uw rechterhand houdt mij vast.'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 148:1', verses: ['Loof de Heer vanuit de hemelen,', 'loof Hem in de hoogten.'] },
      { reference: 'Psalm Kernvers: 149:1', verses: ['Zing een nieuw lied voor de Heer,', 'zijn lof klinkt in de samenkomst van zijn toegewijden.'] },
      { reference: 'Psalm Kernvers: 150:6', verses: ['Alles wat adem heeft: loof de Heer!'] },
    ],
    psalms: [
      { title: 'Psalm 62', pdf: '/data/pdfs/Psalm 62.pdf' },
      { title: 'Psalm 102', pdf: '/data/pdfs/Psalm 102.pdf' },
    ],
    hoofdgedachtenis: 'Morgenlof en het komende licht',
  },
  {
    title: 'Eerste Uur',
    time: '06:00',
    ring: 6,
    dot: '#f0d589',
    pdf: '/data/pdfs/Eerste uur.pdf',
    kernvers: { reference: 'Psalm Kernvers: 89:17', verses: ['Laat de glans van de Heer, onze God, op ons rusten.', 'Bevestig het werk van onze handen,', 'ja, het werk van onze handen, bevestig dat.'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 5:4', verses: ["'s Ochtends luistert U naar mijn stem,", 'in de morgen verschijn ik voor U en U ziet mij.'] },
      { reference: 'Psalm Kernvers: 100:1', verses: ['Van barmhartigheid en recht wil ik voor U zingen, Heer,', 'een lied wil ik aanheffen.'] },
    ],
    psalms: [{ title: 'Psalm 89', pdf: '/data/pdfs/Psalm 89.pdf' }],
    hoofdgedachtenis: 'Begin van de dag',
  },
  {
    title: 'Derde Uur',
    time: '09:00',
    ring: 9,
    dot: '#5d8f62',
    pdf: '/data/pdfs/Derde uur.pdf',
    kernvers: { reference: 'Psalm Kernvers: 24:4', verses: ['Heer, maak mij uw wegen bekend', 'en leer mij uw paden'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 16:8', verses: ['Behoud mij als uw oogappel.', 'U zult mij beschutten onder uw beschermende vleugels.'] },
    ],
    psalms: [{ title: 'Psalm 24', pdf: '/data/pdfs/Psalm 24.pdf' }],
    hoofdgedachtenis: 'Neerdaling van de Heilige Geest',
  },
  {
    title: 'Zesde Uur',
    time: '12:00',
    ring: 12,
    dot: '#d3bb52',
    pdf: '/data/pdfs/Zesde uur.pdf',
    kernvers: { reference: 'Psalm Kernvers: 90:9-10', verses: ['Als je de Allerhoogste tot je schuilplaats maakt,', 'zal het kwaad je niet bereiken,', 'geen plaag je tent ooit naderen.'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 53:6', verses: ['Zie: God helpt mij.', 'De Heer is de hoeder van mijn leven.'] },
      { reference: 'Psalm Kernvers: 54:18', verses: ['In de avond, in de morgen en in de middag', 'zal ik het vertellen en bekendmaken', 'en Hij zal luisteren naar mijn stem.'] },
    ],
    psalms: [{ title: 'Psalm 90', pdf: '/data/pdfs/Psalm 90.pdf' }],
    hoofdgedachtenis: 'Christus aan het Kruis',
  },
  {
    title: 'Negende Uur',
    time: '15:00',
    ring: 15,
    dot: '#efe0c2',
    pdf: '/data/pdfs/Negende uur.pdf',
    kernvers: { reference: 'Psalm Kernvers: 84:11', verses: ['Barmhartigheid en waarheid omhelzen elkaar,', 'rechtvaardigheid en vrede begroeten elkaar met een kus.'] },
    psalmKernverzen: [
      { reference: 'Psalm Kernvers: 83:11', verses: ['Want een enkele dag in uw voorhoven', 'is beter dan duizend elders;', 'liever de minste plek in het huis van God', 'dan te moeten wonen in de tenten van zondaars.'] },
      { reference: 'Psalm Kernvers: 85:11', verses: ['Leid mij, Heer, op uw weg', 'en ik zal wandelen in uw waarheid;', 'laat mijn hart met vreugde ontzag hebben voor uw naam.'] },
    ],
    psalms: [{ title: 'Psalm 84', pdf: '/data/pdfs/Psalm 84.pdf' }],
    hoofdgedachtenis: 'De dood van Christus aan het Kruis',
  },
];

// Weergavenamen zoals in de mock-up van Etmaal (mobiel) en het adres #etmaal/<slug>; de dienst zelf blijft die hierboven.
const NAMEN: Record<string, string> = { Middernachtdienst: 'Middernachtsdienst', 'Eerste Uur': 'Eerste uur', 'Derde Uur': 'Derde uur', 'Zesde Uur': 'Zesde uur', 'Negende Uur': 'Negende uur' };
export const naamVanTitel = (titel: string) => NAMEN[titel] ?? titel;
export const naamVan = (d: ServiceMapping) => naamVanTitel(d.title);
// Het adres van de Middernachtsdienst blijft #etmaal/middernacht (bestaande links, uren/middernacht.json)
export const slugVan = (d: ServiceMapping) => (d.title === 'Middernachtdienst' ? 'middernacht' : naamVan(d).toLowerCase().replace(/\s+/g, '-'));

/** Versierde initiaal per dienst: de eerste letter van de dienstnaam uit het alfabet (lib/letters.ts). */
export const INITIALEN: Record<string, string | undefined> = Object.fromEntries(serviceConfig.map((s) => [s.title, letterBeeld(s.title)]));
