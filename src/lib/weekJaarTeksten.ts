// De teksten per dag van de week en per periode van het kerkelijk jaar; los van de schermen, zodat scripts/paginas.ts ze ook
// kan lezen. Rechtstreeks gebaseerd op "De orthodoxe weekcyclus.docx" en "De orthodoxe jaarcyclus.docx".
import type { PopupInhoud } from './cyclusTeksten';
import type { PeriodKey } from './jaartijd';

export type DayKey = 'zondag' | 'maandag' | 'dinsdag' | 'woensdag' | 'donderdag' | 'vrijdag' | 'zaterdag';

// Gedeelde slotnotitie over de Octoechos, toegevoegd aan iedere dag-popup (bron: "De orthodoxe weekcyclus.docx").
const OCTOECHOS_NOOT =
  'Door deze zevendaagse cyclus heen klinkt tevens de cyclus van de acht tonen (echoi) van de Octoechos: achtereenvolgens toon 1 tot en met toon 8, waarna de reeks opnieuw begint. Daardoor keert het thema van een dag terug, maar telkens binnen de eigen hymnografische kleur van de toon van die week.';

// Inhoud rechtstreeks gebaseerd op "De orthodoxe weekcyclus.docx".
export const DAY_POPUPS: Record<DayKey, PopupInhoud> = {
  zondag: {
    title: 'Zondag',
    subtitle: 'De Verrijzenis van Christus',
    highlight: 'Verrijzenis · Pascha · Eucharistie · vreugde · overwinning op de dood',
    paragraphs: [
      'De eerste dag van de week is de Dag des Heren: de dag van de Verrijzenis. Iedere zondag draagt daarom het karakter van een klein Pascha. De Kerk verzamelt zich rond de verrezen Christus en verkondigt Zijn overwinning op zonde, dood en verderf. Liturgisch vangt de zondag reeds aan op zaterdagavond met de Vespers.',
      OCTOECHOS_NOOT,
    ],
  },
  maandag: {
    title: 'Maandag',
    subtitle: 'De heilige engelen en hemelse machten',
    highlight: 'Engelen · hemelse eredienst · gehoorzaamheid · waakzaamheid · lofprijzing',
    paragraphs: [
      'Na de Dag des Heren eert de Kerk op maandag de onlichamelijke machten: de engelen en aartsengelen die God zonder ophouden dienen en verheerlijken. Hun gehoorzaamheid, waakzaamheid en lofprijzing richten de gelovige op het hemelse leven en de onophoudelijke aanbidding van God.',
      OCTOECHOS_NOOT,
    ],
  },
  dinsdag: {
    title: 'Dinsdag',
    subtitle: 'De heilige Johannes de Voorloper',
    highlight: 'Johannes de Doper · profeten · bekering · voorbereiding · waakzaamheid',
    paragraphs: [
      'Dinsdag is in het bijzonder gewijd aan de heilige profeet, Voorloper en Doper Johannes. In hem klinkt de roep tot bekering en voorbereiding op de komst van Christus. Door de Voorloper worden tevens de profeten in herinnering gebracht, die van oudsher naar de komst van de Messias hebben gewezen.',
      OCTOECHOS_NOOT,
    ],
  },
  woensdag: {
    title: 'Woensdag',
    subtitle: 'Het verraad en het heilige Kruis',
    highlight: 'Verraad · Kruis · berouw · vasten · Moeder Gods',
    paragraphs: [
      'Op woensdag gedenkt de Kerk het verraad van de Heer door Judas en richt zij de blik op het heilige en levenschenkende Kruis. Daarom draagt deze dag een boetvaardig karakter en is woensdag, buiten de vastenvrije perioden en bijzondere liturgische uitzonderingen, een wekelijkse vastendag. In de hymnografie klinkt ook de voorbede van de allerheiligste Moeder Gods.',
      OCTOECHOS_NOOT,
    ],
  },
  donderdag: {
    title: 'Donderdag',
    subtitle: 'De heilige apostelen en de heilige Nicolaas',
    highlight: 'Apostelen · Evangelie · Kerk · herderschap · heilige Nicolaas',
    paragraphs: [
      'Donderdag is gewijd aan de heilige apostelen, die door Christus werden uitgezonden om het Evangelie aan de wereld te verkondigen. Ook de heilige Nicolaas, aartsbisschop van Myra, wordt op deze dag bijzonder herdacht. Zo krijgt de dag een apostolisch en herderlijk karakter: verkondiging, dienstbaarheid en zorg voor de Kerk.',
      OCTOECHOS_NOOT,
    ],
  },
  vrijdag: {
    title: 'Vrijdag',
    subtitle: 'De Kruisiging van onze Heer',
    highlight: 'Kruisiging · Golgotha · offer · berouw · vasten',
    paragraphs: [
      'Vrijdag staat geheel in het teken van het heilige en levenschenkende Kruis en het lijden en sterven van onze Heer Jezus Christus. De Kerk staat bij Golgotha en gedenkt het vrijwillige offer van Christus voor het leven en de verlossing van de wereld. Daarom is vrijdag, behoudens liturgische uitzonderingen, eveneens een wekelijkse vastendag.',
      OCTOECHOS_NOOT,
    ],
  },
  zaterdag: {
    title: 'Zaterdag',
    subtitle: 'De heiligen en de ontslapenen',
    highlight: 'Heiligen · martelaren · ontslapenen · rust · verwachting · verrijzenis',
    paragraphs: [
      'De zaterdag draagt het karakter van rust en verwachting. De Kerk gedenkt de heiligen, in het bijzonder de martelaren, en allen die in de hoop op de verrijzenis in de Heer zijn ontslapen. Zoals Christus op de sabbat lichamelijk in het graf rustte, zo ziet de Kerk de dood in het licht van de komende Verrijzenis. Met de Vespers van zaterdagavond opent zich opnieuw de zondag.',
      OCTOECHOS_NOOT,
    ],
  },
};

// Gedeelde tekst over voorfeest/feest/nafeest, van toepassing op de vaste grote feesten (bron: docx).
export const VOORFEEST_NOOT =
  'De Kerk beleeft een groot feest vaak niet als één geïsoleerde dag. Belangrijke feesten kunnen liturgisch worden voorbereid door een voorfeest en vervolgens nog enige tijd worden voortgezet in een nafeest. Daardoor krijgt de gelovige tijd om het gevierde mysterie te ontvangen, te bezingen en opnieuw te overwegen.';

// Gedeelde notitie: deze periode behoort tot de beweeglijke Paschacyclus, niet tot de vaste jaarcyclus (bron: docx).
export const PASCHALE_NOOT =
  'Deze periode behoort tot de beweeglijke Paschacyclus, waarvan de data verschuiven met de datum van het heilige Pascha — en dus niet tot de vaste jaarcyclus. Niet al deze perioden behoren uitsluitend tot de vaste jaarcyclus: de Grote Vasten en het begin van de Apostelvasten zijn afhankelijk van de Paschacyclus.';

// Inhoud rechtstreeks gebaseerd op "De orthodoxe jaarcyclus.docx".
export const PERIOD_POPUPS: Record<PeriodKey, PopupInhoud> = {
  kersttijd: {
    title: 'Kersttijd',
    subtitle: 'Vaste jaarcyclus',
    highlight: '8 september · 14 september · 21 november · 25 december',
    paragraphs: [
      '8 september — Geboorte van de Moeder Gods.',
      '14 september — Verheffing van het kostbare en levenschenkende Kruis.',
      '21 november — Intocht van de Moeder Gods in de Tempel.',
      '25 december — Geboorte van onze Heer Jezus Christus.',
      'De Orthodoxe Kerk kent vier grote vastenperioden: de Grote Vasten, de Apostelvasten, de vasten vóór de Geboorte van Christus en de vasten vóór de Ontslapenis van de Moeder Gods.',
      VOORFEEST_NOOT,
    ],
  },
  openbaringstijd: {
    title: 'Openbaringstijd',
    subtitle: 'Vaste jaarcyclus',
    highlight: '6 januari · 2 februari · 25 maart',
    paragraphs: [
      '6 januari — Theofanie: de Doop van de Heer.',
      '2 februari — Ontmoeting van de Heer in de Tempel.',
      '25 maart — Verkondiging aan de Moeder Gods.',
      VOORFEEST_NOOT,
    ],
  },
  vastentijd: {
    title: 'Vastentijd',
    subtitle: 'Paschacyclus — beweeglijk',
    paragraphs: [
      'De Orthodoxe Kerk kent vier grote vastenperioden: de Grote Vasten, de Apostelvasten, de vasten vóór de Geboorte van Christus en de vasten vóór de Ontslapenis van de Moeder Gods. Daarnaast kent de Kerk vaste vastendagen en gewoonlijk de wekelijkse vasten op woensdag en vrijdag, met liturgische uitzonderingen en plaatselijke verschillen.',
      PASCHALE_NOOT,
    ],
  },
  passietijd: {
    title: 'Passietijd',
    subtitle: 'Paschacyclus — beweeglijk',
    highlight: 'Palmzondag — Intocht van de Heer in Jeruzalem (beweeglijk)',
    paragraphs: [
      'Sommige van de Twaalf Grote Feesten behoren tot de vaste kalender, terwijl Palmzondag, Hemelvaart en Pinksteren door Pascha worden bepaald. Het heilige Pascha zelf staat boven deze twaalf als het Feest der feesten.',
      PASCHALE_NOOT,
    ],
  },
  paschatijd: {
    title: 'Paschatijd',
    subtitle: 'Paschacyclus — beweeglijk',
    highlight: 'Hemelvaart van de Heer — beweeglijk',
    paragraphs: [
      'Het heilige Pascha zelf staat boven de Twaalf Grote Feesten als het Feest der feesten. De volledige, beweeglijke Paschacyclus — met onder meer de Grote Vasten, de Heilige Week en Hemelvaart — vind je op de Paschapagina.',
      PASCHALE_NOOT,
    ],
  },
  pinkstertijd: {
    title: 'Pinkstertijd',
    subtitle: 'Paschacyclus — beweeglijk',
    highlight: 'Pinksteren — neerdaling van de Heilige Geest (beweeglijk)',
    paragraphs: [
      'Pinksteren, de neerdaling van de Heilige Geest, wordt door Pascha bepaald en behoort daarmee tot de beweeglijke Paschacyclus.',
      PASCHALE_NOOT,
    ],
  },
};
