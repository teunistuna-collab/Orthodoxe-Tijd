// De woordenlijst (spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): begrippen uit de Orthodoxe Kerk, met
// een korte en een uitgebreidere uitleg. Zonder React, zodat scripts/begrippen.check.ts het los kan controleren.
// De eigen uitleggen zijn concepten (concept: true) tot de gebruiker ze per begrip goedkeurt; de uitleg uit de aangeleverde
// Verklarende woordenlijst (7-12-2026) is geen concept en vervangt bij hetzelfde woord de eigen uitleg.

export type Begrip = {
  /** Uniek, kleine letters en streepjes; ook het adres #woordenlijst/<id> */
  id: string;
  /** Zoals getoond: "Tropaar" */
  woord: string;
  /** Andere schrijfwijzen en verbuigingen die in teksten voorkomen; het woord zelf telt altijd mee */
  vormen: string[];
  /** Eén zin, voor de uitklap in een tekst */
  kort: string;
  /** Een paar alinea's, voor de woordenlijst */
  uitleg: string[];
  /** Id's van verwante begrippen */
  zie?: string[];
  /** true tot de gebruiker het begrip heeft goedgekeurd */
  concept: boolean;
};

/** Een stuk van een alinea: gewone tekst, of een herkend begrip (de tekst zoals hij er stond) */
export type Stuk = string | { tekst: string; id: string };

export const BEGRIPPEN: Begrip[] = [
  // ---------- Kerkgebouw en voorwerpen ----------
  {
    id: 'ikonostase',
    woord: 'Ikonostase',
    vormen: ['iconostase', 'ikonostasis', 'iconostasis'],
    kort: 'De wand met iconen tussen het schip van de kerk en het heiligdom met het altaar.',
    uitleg: [
      'De ikonostase is de wand met iconen die het schip, waar de gelovigen staan, scheidt van het heiligdom met de heilige tafel. Hij heeft drie deuren: in het midden de koninklijke deuren, aan weerszijden de diakendeuren.',
      'De iconen staan in een vaste orde: rechts van de koninklijke deuren Christus, links de Moeder Gods. De wand verbergt het heiligdom niet, maar toont wie daar aanwezig zijn: Christus en zijn heiligen.',
    ],
    zie: ['koninklijke-deuren', 'altaar', 'icoon'],
    concept: true,
  },
  {
    id: 'koninklijke-deuren',
    woord: 'Koninklijke deuren',
    vormen: ['koninklijke deur'],
    kort: 'De middelste deuren in de ikonostase, waardoor Christus als Koning in de Liturgie tot ons komt.',
    uitleg: [
      'De koninklijke deuren zijn de dubbele deuren in het midden van de ikonostase. Op de deuren staan meestal de Annunciatie en de vier evangelisten afgebeeld.',
      'Alleen de priester en de diaken gaan erdoor, op vaste momenten in de dienst. Ze heten koninklijk omdat Christus, de Koning der heerlijkheid, er in het Evangelie en in de heilige Gaven doorheen naar de gelovigen komt.',
    ],
    zie: ['ikonostase', 'altaar'],
    concept: true,
  },
  {
    id: 'altaar',
    woord: 'Altaar',
    vormen: ['heilige tafel', 'altaartafel'],
    kort: 'Het heiligdom achter de ikonostase, en de heilige tafel in het midden ervan waarop de Eucharistie wordt gevierd.',
    uitleg: [
      'Met altaar wordt zowel de hele ruimte achter de ikonostase bedoeld als de heilige tafel die daar in het midden staat. Op de heilige tafel liggen het Evangelieboek en het antimension.',
      'Op de heilige tafel worden in de Goddelijke Liturgie brood en wijn het Lichaam en Bloed van Christus. Daarom wordt het altaar met grote eerbied benaderd.',
    ],
    zie: ['ikonostase', 'antimension', 'goddelijke-liturgie'],
    concept: true,
  },
  {
    id: 'narthex',
    woord: 'Narthex',
    vormen: ['voorportaal'],
    kort: 'De voorruimte van de kerk, tussen de ingang en het schip.',
    uitleg: [
      'De narthex is de ruimte bij de ingang van de kerk. Vroeger stonden daar de catechumenen en de boetelingen, die nog niet of tijdelijk niet aan de Eucharistie deelnamen.',
      'Sommige diensten of delen ervan worden in de narthex gehouden. Hier steken gelovigen vaak hun kaarsen aan bij binnenkomst.',
    ],
    zie: ['ikonostase'],
    concept: true,
  },
  {
    id: 'icoon',
    woord: 'Icoon',
    vormen: ['iconen', 'ikoon', 'ikonen'],
    kort: 'Afbeelding van Christus, de Moeder Gods, de heiligen, de hoogfeesten.',
    uitleg: [
      'Letterlijk: beeld. Afbeelding van Christus, de Moeder Gods, de heiligen, de hoogfeesten. De verering van de ikonen werd bevestigd op het Zevende Oecumenische Concilie in 787 als reactie op de ikonoklasten, die de verering van ikonen afwezen. Gods openbaring in het vlees maakt mogelijk wat voorheen onmogelijk was (Ex 20:4-5): het afbeelden van het aangezicht van de Mensgeworden God (Joh 14:9, Kol 1:15). Noch de Vader, noch de Geest kunnen worden afgebeeld.',
    ],
    zie: ['ikonostase', 'lampada'],
    concept: false,
  },
  {
    id: 'lampada',
    woord: 'Lampada',
    vormen: ['lampade', 'olielampje'],
    kort: 'Een olielampje dat brandt voor een icoon, in de kerk en in de gebedshoek thuis.',
    uitleg: [
      'Een lampada is een klein olielampje, vaak van gekleurd glas, dat voor een icoon brandt. Het licht staat voor het gebed dat opstijgt en voor de aanwezigheid van Christus, het Licht van de wereld.',
      'Thuis wordt de lampada in de gebedshoek vaak aangestoken bij het ochtend- en avondgebed, of brandt hij op zon- en feestdagen.',
    ],
    zie: ['icoon', 'wierook'],
    concept: true,
  },
  {
    id: 'wierook',
    woord: 'Wierook',
    vormen: ['wierookvat', 'wierookoffer'],
    kort: 'Geurige hars die in de diensten wordt gebrand, als teken van gebed en eerbied.',
    uitleg: [
      'Wierook wordt in de diensten gebrand in een wierookvat aan kettingen. De priester of diaken bewierookt het altaar, de iconen en de gelovigen.',
      'De opstijgende rook is een beeld van het gebed: "Laat mijn gebed als wierook naar U opstijgen" (Psalm 140), gezongen in elke Vespers. Wie bewierookt wordt, buigt het hoofd als teken van wederzijdse eerbied.',
    ],
    zie: ['vespers', 'lampada'],
    concept: true,
  },
  {
    id: 'epitrachelion',
    woord: 'Epitrachelion',
    vormen: ['epitrachilion', 'stola'],
    kort: 'De lange band om de hals van de priester, het teken van zijn priesterschap.',
    uitleg: [
      'Het epitrachelion is een brede band die de priester om de hals draagt en die aan de voorkant tot zijn voeten hangt. Zonder epitrachelion kan een priester geen dienst doen.',
      'Bij de biecht legt de priester het epitrachelion over het hoofd van de biechteling wanneer hij het gebed van vergeving uitspreekt.',
    ],
    zie: ['biecht'],
    concept: true,
  },
  {
    id: 'antimension',
    woord: 'Antimension',
    vormen: ['antimins'],
    kort: 'Een door de bisschop gewijde doek op de heilige tafel, zonder welke geen Liturgie wordt gevierd.',
    uitleg: [
      'Het antimension is een rechthoekige doek met een afbeelding van de graflegging van Christus, door de bisschop gewijd en ondertekend. Vaak is er een reliek van een heilige in genaaid.',
      'Het antimension ligt opgevouwen op de heilige tafel en wordt tijdens de Goddelijke Liturgie uitgevouwen. Het laat zien dat de parochie in eenheid met haar bisschop de Eucharistie viert.',
    ],
    zie: ['altaar', 'goddelijke-liturgie'],
    concept: true,
  },

  // ---------- Liturgie en mysteriën ----------
  {
    id: 'goddelijke-liturgie',
    woord: 'Goddelijke Liturgie',
    vormen: ['Heilige Liturgie', 'Liturgie'],
    kort: 'In de Orthodoxe Kerk de specifieke aanduiding van de Eucharistieviering, meestal voorafgegaan door het woord ‘Goddelijke’.',
    uitleg: [
      'Letterlijk: openbare dienst. In het Westen wordt het woord liturgie vaak gebruikt om de openbare eredienst aan te duiden. In de Orthodoxe Kerk is het de specifieke aanduiding van de Eucharistieviering en wordt dan meestal voorafgegaan door het woord ‘Goddelijke’.',
    ],
    zie: ['eucharistie', 'proskomedie', 'prosfora'],
    concept: false,
  },
  {
    id: 'eucharistie',
    woord: 'Eucharistie',
    vormen: ['Heilige Communie', 'Communie'],
    kort: 'Dienst van de Dankzegging, ook Liturgie genoemd, met als hoogtepunt de aanwezigheid van Christus onder de gedaante van Brood en Wijn.',
    uitleg: [
      'Letterlijk: dankzegging. Dienst van de Dankzegging, ook Liturgie genoemd, met als hoogtepunt de aanwezigheid van Christus onder de gedaante van Brood en Wijn.',
    ],
    zie: ['goddelijke-liturgie', 'epiklese', 'mysterie'],
    concept: false,
  },
  {
    id: 'prosfora',
    woord: 'Prosfora',
    vormen: ['prosforen', 'prosphora'],
    kort: 'Het gezuurde brood dat de gelovigen voor de Liturgie aanbieden.',
    uitleg: [
      'Een prosfora is een rond gezuurd brood uit twee lagen, met bovenop een zegel met een kruis en de letters IC XC NIKA (Jezus Christus overwint). Prosfora betekent offergave.',
      'Uit de prosfora snijdt de priester in de proskomedie het Lam en partikels voor de Moeder Gods, de heiligen, de levenden en de ontslapenen. Gelovigen geven vaak namen mee om te worden herdacht.',
    ],
    zie: ['proskomedie', 'antidoron'],
    concept: true,
  },
  {
    id: 'antidoron',
    woord: 'Antidoron',
    vormen: [],
    kort: 'Gezegend brood dat aan het eind van de Liturgie wordt uitgedeeld.',
    uitleg: [
      'Antidoron betekent in plaats van de gave. Het is het overgebleven, gezegende brood van de prosforen, dat de priester aan het einde van de Goddelijke Liturgie uitdeelt.',
      'Het is niet de Heilige Communie, maar een teken van gemeenschap en zegen; ook wie niet ter Communie ging, mag het ontvangen.',
    ],
    zie: ['prosfora', 'goddelijke-liturgie'],
    concept: true,
  },
  {
    id: 'proskomedie',
    woord: 'Proskomedie',
    vormen: ['proskomidie'],
    kort: 'De voorbereiding van de Gaven voor de Liturgie, met gebeden voor levenden en ontslapenen.',
    uitleg: [
      'De proskomedie is het eerste deel van de Goddelijke Liturgie, dat de priester vooraf aan een zijtafel in het heiligdom verricht. Hij bereidt brood en wijn voor uit de prosforen.',
      'Daarbij legt hij partikels op de diskos voor de Moeder Gods, de heiligen en voor alle levenden en ontslapenen die worden herdacht. Zo is de hele Kerk rond Christus verzameld.',
    ],
    zie: ['prosfora', 'goddelijke-liturgie'],
    concept: true,
  },
  {
    id: 'epiklese',
    woord: 'Epiklese',
    vormen: ['epiclese'],
    kort: 'Het gebed waarin de priester de Heilige Geest aanroept over de Gaven.',
    uitleg: [
      'Epiklese betekent aanroeping. In de Goddelijke Liturgie bidt de priester dat God de Heilige Geest zendt over de gelovigen en over de Gaven, en dat Hij het brood en de wijn maakt tot het Lichaam en Bloed van Christus.',
      'De epiklese is het hart van de Eucharistie; de Kerk belijdt dat de verandering van de Gaven het werk is van de Heilige Geest.',
    ],
    zie: ['eucharistie', 'goddelijke-liturgie'],
    concept: true,
  },
  {
    id: 'mysterie',
    woord: 'Mysterie',
    vormen: ['mysteriën', 'sacrament', 'sacramenten'],
    kort: 'Liturgische vieringen waarin het Koninkrijk Gods zich realiseert in de genadevolle werking van de Vader, de Zoon en de Heilige Geest.',
    uitleg: [
      'Ook: Sacramenten. Het Mysterie bij uitstek is Christus Zelf. In Hem is alles geworden (Joh 1:3); Zijn vleeswording, Doop in de Jordaan, Dood, Opstanding, Hemelvaart en Wederkomst openen voor de gelovigen de deur van Zijn Koninkrijk. In Zijn Lichaam – de Kerk – wordt de mens de hernieuwde eenheid, de communie met God, geboden (Ef 5:32; 2 Petr 1:4). De Mysteriën zijn liturgische vieringen waar het Koninkrijk Gods zich realiseert in de genadevolle werking van de Vader, de Zoon en de Heilige Geest. Het hart van de Mysteriën is de Eucharistie, waar het merendeel van de andere Sacramenten (Doop, Chrisma- of Myronzalving, Biecht, Wijdingen en Huwelijk) onlosmakelijk mee verbonden is. Naast vereniging met God ontvangen de gelovigen ook heiliging op weg naar het Koninkrijk, met name in het Sacrament van de Ziekenzalving. In een wijdere zin wordt het woord ‘mysterie’ gebruikt voor alle handelingen waarin het Koninkrijk Gods zich openbaart: in mensenlevens: monnikswijding; kleinere wijdingen zoals die van lezer en hypo-diaken); in handelingen: liefdadigheid (‘het sacrament van onze broeder’, zoals Johannes Chrysostomus het uitdrukt); in materie: grote waterwijding, kerkwijding, andere wijdingen; in de tijd: de heiliging van de uren, de dag, de week, de maand en het jaar tijdens de diensten. De Orthodoxe Kerk hanteert geen strikt onderscheid tussen een vast aantal sacramenten en sacramentalia, zoals bijvoorbeeld de waterwijding, huiswijding en de wijding van ikonen. Van sacramenteel belang zijn verder het Woord Gods (vooral de verkondiging tijdens de Liturgie van de Katechumenen) en de ikonografie, waarin het gelaat van de vleesgeworden God (zie: Joh 14:9) Zijn aanwezigheid actualiseert.',
    ],
    zie: ['eucharistie', 'chrismatie', 'biecht'],
    concept: false,
  },
  {
    id: 'biecht',
    woord: 'Biecht',
    vormen: ['mysterie van de boete'],
    kort: 'Het mysterie van berouw en vergeving, waarin je je zonden belijdt in aanwezigheid van een priester.',
    uitleg: [
      'In de biecht belijdt de gelovige zijn zonden voor God, met de priester als getuige. Meestal staan beiden voor een icoon van Christus of bij het Evangelieboek.',
      'Aan het einde legt de priester het epitrachelion over het hoofd van de biechteling en bidt het gebed van vergeving. De biecht is geen rechtbank, maar een geneesmiddel: een nieuw begin.',
    ],
    zie: ['epitrachelion', 'mysterie'],
    concept: true,
  },
  {
    id: 'chrismatie',
    woord: 'Chrismatie',
    vormen: ['zalving met het myron'],
    kort: 'Het mysterie direct na de doop, waarin de gedoopte de gave van de Heilige Geest ontvangt.',
    uitleg: [
      'Bij de chrismatie zalft de priester de pas gedoopte met het heilige myron, een olie die door de bisschoppen is gewijd, met de woorden: "Het zegel van de gave van de Heilige Geest."',
      'Doop en chrismatie horen samen; daarna ontvangt de nieuwe gelovige, ook een kind, de Heilige Communie.',
    ],
    zie: ['mysterie', 'eucharistie', 'myron'],
    concept: true,
  },

  // ---------- Gebedsuren en boeken ----------
  {
    id: 'vespers',
    woord: 'Vespers',
    vormen: ['avonddienst'],
    kort: 'Avonddienst, de eerste dienst van de nieuwe dag, die bij zonsondergang begint.',
    uitleg: [
      'Avonddienst, vormt de eerste dienst van de nieuwe dag, die bij zonsondergang begint.',
    ],
    zie: ['metten', 'completen', 'gebedsuren', 'vigilie'],
    concept: false,
  },
  {
    id: 'metten',
    woord: 'Metten',
    vormen: ['orthros'],
    kort: 'Morgendienst; op de vooravond van zondagen en hoogfeesten soms voorafgegaan door, of gecombineerd met de Grote Vespers of Grote Completen.',
    uitleg: [
      'Morgendienst, wordt op de vooravond van de zondagen en hoogfeesten soms voorafgegaan door, of gecombineerd met de Grote Vespers of Grote Completen. In dat geval spreken we van een Vigilie.',
    ],
    zie: ['hexapsalm', 'vespers', 'kathisma', 'vigilie'],
    concept: false,
  },
  {
    id: 'completen',
    woord: 'Completen',
    vormen: ['apodeipnon'],
    kort: 'Het gebed na het avondeten, vóór de nachtrust.',
    uitleg: [
      'Completen (Grieks: apodeipnon, na het avondeten) is het laatste gebedsuur van de dag. Het vraagt om bescherming in de nacht en om een vreedzaam einde.',
      'In de Grote Vasten wordt de Grote Completen gebeden, in de eerste week met de Grote Canon van de heilige Andreas van Kreta.',
    ],
    zie: ['vespers', 'gebedsuren'],
    concept: true,
  },
  {
    id: 'gebedsuren',
    woord: 'Gebedsuren',
    vormen: ['Eerste Uur', 'Derde Uur', 'Zesde Uur', 'Negende Uur'],
    kort: 'De Uren vormen een onderdeel van de cyclus van de dagelijkse diensten.',
    uitleg: [
      'De Uren vormen een onderdeel van de cyclus van de dagelijkse diensten: Vespers, Completen, Middernachtsdienst, Metten, Eerste Uur, Derde Uur, Zesde Uur, Negende Uur. Tot de vaste structuur van ieder Uur behoren drie Psalmen, het tropaar van het feest en het vaste Gebed der Uren.',
    ],
    zie: ['vespers', 'horologion', 'psalter'],
    concept: false,
  },
  {
    id: 'psalter',
    woord: 'Psalter',
    vormen: ['psalterion'],
    kort: 'Boek der Psalmen, onderverdeeld in twintig kathismen.',
    uitleg: [
      'Boek der Psalmen. Het Psalter is onderverdeeld in twintig kathismen die elk uit drie delen bestaan (zie: kathisma). Het liturgische Psalter omvat, naast de Psalmen, de verdeling in kathismen, en de diverse gebeden die de monastieke traditie van de ononderbroken psalmlezing begeleiden.',
    ],
    zie: ['kathisma', 'hexapsalm'],
    concept: false,
  },
  {
    id: 'kathisma',
    woord: 'Kathisma',
    vormen: ['kathismata', 'kathisma\'s'],
    kort: 'Een van de twintig afdelingen waarin het Boek der Psalmen volgens de Byzantijnse traditie is verdeeld.',
    uitleg: [
      'Volgens de Byzantijnse traditie is het Boek der Psalmen verdeeld in twintig afdelingen, kathismen genoemd. Het woord duidt aan dat de gelovigen tijdens het lezen van de Psalmen zitten. Elk kathisma bestaat uit drie delen, van elkaar gescheiden door ‘Eer:’, ‘Nu en’, ‘Alleluja.’ Tijdens de onderbrekingen na elk kathisma staan de gelovigen op. Elk kathisma wordt gevolgd door een Kleine Litanie en een kathisma-zang.',
    ],
    zie: ['psalter', 'kathisma-zang'],
    concept: false,
  },
  {
    id: 'hexapsalm',
    woord: 'Hexapsalm',
    vormen: ['zes psalmen'],
    kort: 'Zes Psalmen die gelezen worden aan het begin van de Metten: Psalm 3, 37, 62, 87, 102 en 142.',
    uitleg: [
      'Zes Psalmen die gelezen worden aan het begin van de Metten: Psalm 3, 37, 62, 87, 102 en 142. Deze zes Psalmen zijn gelijkmatig uit de verschillende delen van het Psalter genomen, een overblijfsel van de monastieke traditie om het gehele Psalter ’s nachts te bidden. Deze Psalmen kunnen worden gezien als een voorafbeelding van het leven van Christus op aarde, Zijn lijden en Opstanding. Zij worden midden in kerk gelezen en na de eerste drie onderbroken door ‘Eer aan de Vader, de Zoon en de Heilige Geest, nu en altijd, en in de eeuwen der eeuwen. Amen. Alleluja, alleluja, alleluja, ere zij U, o God. (3x) Heer, ontferm U. (3x) ‘Eer aan de Vader, de Zoon en de Heilige Geest, nu en altijd, en in de eeuwen der eeuwen. Amen.’ Deze Psalmen worden door de gelovigen staande meegebeden.',
    ],
    zie: ['metten', 'psalter'],
    concept: false,
  },
  {
    id: 'horologion',
    woord: 'Horologion',
    vormen: ['getijdenboek'],
    kort: 'Het boek met de vaste teksten van de gebedsuren en de dagelijkse diensten.',
    uitleg: [
      'Het Horologion (Boek der uren) bevat de onveranderlijke delen van de Vespers, Completen, Middernachtdienst, Metten en de gebedsuren, en vaak ook de troparen van het jaar.',
      'Samen met het Psalter, de Octoechos, de Menaion, het Triodion en het Pentekostarion vormt het de boeken waaruit elke dienst wordt samengesteld.',
    ],
    zie: ['gebedsuren', 'psalter', 'toon'],
    concept: true,
  },

  // ---------- Kerkjaar en vasten ----------
  {
    id: 'triodion',
    woord: 'Triodion',
    vormen: [],
    kort: 'Het boek met de teksten van de diensten van de Grote Vasten, de voorbereidende weken en de Lijdensweek.',
    uitleg: [
      'Het boek, dat de teksten van de diensten van de Veertigdagentijd (de Grote Vasten), de daaraan voorafgaande voorbereidende weken, en de Lijdensweek bevat. Veel van de kanons van deze periode hebben slechts drie oden, vandaar de naam ‘Triodion’.',
    ],
    zie: ['pentekostarion', 'vastenregel'],
    concept: false,
  },
  {
    id: 'pentekostarion',
    woord: 'Pentekostarion',
    vormen: [],
    kort: 'Het boek met de teksten van de diensten tussen Pasen en de Eerste Zondag na Pinksteren, het Vijftigdagenfeest.',
    uitleg: [
      'Het boek dat de teksten bevat van de diensten tussen Pasen en de Eerste Zondag na Pinksteren, het Vijftigdagenfeest.',
    ],
    zie: ['triodion'],
    concept: false,
  },
  {
    id: 'voorfeest',
    woord: 'Voorfeest',
    vormen: ['voorfeesten'],
    kort: 'De dag of dagen vóór een groot feest, waarin de diensten al naar het feest uitzien.',
    uitleg: [
      'Grote feesten hebben vaak een voorfeest van één of meer dagen. In de diensten klinken dan al gezangen die het komende feest aankondigen.',
      'Het voorfeest van de Geboorte van Christus begint op 20 december, dat van Theofanie op 2 januari.',
    ],
    zie: ['nafeest', 'twaalf-grote-feesten'],
    concept: true,
  },
  {
    id: 'nafeest',
    woord: 'Nafeest',
    vormen: ['nafeesten'],
    kort: 'De dagen na een groot feest waarin het feest wordt voortgezet, tot aan de apodosis.',
    uitleg: [
      'Na een groot feest viert de Kerk het nog een aantal dagen door: het nafeest. Het tropaar van het feest blijft klinken.',
      'Het nafeest eindigt met de apodosis, de afsluiting van het feest. De lengte verschilt per feest: van één dag tot ruim een week.',
    ],
    zie: ['apodosis', 'voorfeest'],
    concept: true,
  },
  {
    id: 'apodosis',
    woord: 'Apodosis',
    vormen: ['afsluiting van het feest'],
    kort: 'De laatste dag van het nafeest, waarop het feest nog één keer volledig wordt gevierd.',
    uitleg: [
      'Op de apodosis (teruggave) worden de gezangen van het feest nog eenmaal bijna geheel herhaald, als afsluiting.',
      'De apodosis van Pascha valt op de dag vóór Hemelvaart, na veertig dagen Paastijd.',
    ],
    zie: ['nafeest'],
    concept: true,
  },
  {
    id: 'twaalf-grote-feesten',
    woord: 'Twaalf grote feesten',
    vormen: ['grote feesten'],
    kort: 'De twaalf belangrijkste feesten van het kerkjaar, na Pascha, het Feest der feesten.',
    uitleg: [
      'De twaalf grote feesten zijn: de Geboorte van de Moeder Gods, de Kruisverheffing, de Intocht van de Moeder Gods in de tempel, de Geboorte van Christus, Theofanie, de Opdracht in de tempel, de Annunciatie, de Intocht in Jeruzalem, Hemelvaart, Pinksteren, de Gedaanteverandering en de Ontslaping van de Moeder Gods.',
      'Pascha staat boven alle feesten. Acht van de twaalf zijn feesten van de Heer, vier van de Moeder Gods.',
    ],
    zie: ['voorfeest', 'nafeest', 'theotokos'],
    concept: true,
  },
  {
    id: 'zielenzaterdag',
    woord: 'Zielenzaterdag',
    vormen: ['zielenzaterdagen', 'zaterdag der zielen'],
    kort: 'Een zaterdag waarop de Kerk in het bijzonder voor alle ontslapenen bidt.',
    uitleg: [
      'Op de zielenzaterdagen worden alle ontslapenen herdacht, ook wie niemand meer heeft om voor hen te bidden. Er wordt een herdenkingsdienst (panichida) gehouden, vaak met koliva, gekookte tarwe.',
      'De belangrijkste vallen op de zaterdag vóór de Zondag van het Laatste Oordeel, de zaterdagen in de Grote Vasten en de zaterdag vóór Pinksteren. Het gebruik verschilt per traditie.',
    ],
    zie: ['triodion'],
    concept: true,
  },
  {
    id: 'vastenregel',
    woord: 'Vastenregel',
    vormen: ['vastenregels'],
    kort: 'De regel die aangeeft wat er op een vastendag niet wordt gegeten, zoals vlees, zuivel, vis, olie of wijn.',
    uitleg: [
      'De Kerk kent vastendagen (in principe elke woensdag en vrijdag) en vastenperiodes, zoals de Grote Vasten en de Geboortevasten. Per dag geeft de vastenregel aan wat er niet wordt gegeten.',
      'Vasten is geen dieet maar een geestelijke oefening, samen met gebed en barmhartigheid. Hoe streng je vast, bespreek je met je eigen priester; in deze app vind je per dag de regel onder Vasten.',
    ],
    zie: ['triodion'],
    concept: true,
  },
  {
    id: 'theotokos',
    woord: 'Theotokos',
    vormen: ['Moeder Gods', 'Godbaarster'],
    kort: 'Moeder Gods: de titel van Maria, omdat zij God het Woord, Christus, heeft gebaard.',
    uitleg: [
      'Theotokos betekent Godbaarster. Het Derde Oecumenische Concilie (Efeze, 431) bevestigde deze titel: wie uit Maria geboren werd, is waarlijk God en mens.',
      'In elke dienst wordt de Moeder Gods aangeroepen en geëerd, en vier van de twaalf grote feesten zijn aan haar gewijd.',
    ],
    zie: ['twaalf-grote-feesten', 'icoon'],
    concept: true,
  },

  // ---------- Gezangen ----------
  {
    id: 'tropaar',
    woord: 'Tropaar',
    vormen: ['troparen', 'troparion', 'troparia'],
    kort: 'Kort kerkelijk gezang ter ere van een feest of heilige; ook een vorm van ritmische kerkelijke poëzie.',
    uitleg: [
      '1) een bepaalde vorm van ritmische kerkelijke poëzie die wordt gelezen (troparen van de kanon) of gezongen (bijv. Opstandingstroparen); 2) het wegzendtropaar: kort kerkelijk gezang ter ere van een feest of heilige, waarin een beknopte samenvatting wordt gegeven van de betekenis van het feest of van de heilige. Bijvoorbeeld het tropaar van Pasen.',
    ],
    zie: ['kontakion', 'toon'],
    concept: false,
  },
  {
    id: 'kontakion',
    woord: 'Kontakion',
    vormen: ['kondak', 'kontakia', 'kondaken'],
    kort: 'Gezang dat volgt op de zesde ode van de kanon van de Metten.',
    uitleg: [
      'Gezang dat volgt op de zesde ode van de kanon van de Metten. Op zondagen en feestdagen wordt het kondak gevolgd door een ikos. Het kondak is het laatste overblijfsel van het rijke liturgische genre van de kontakia. Het kondak wordt ook gezongen in de Goddelijke Liturgie en de Typika, en gelezen in de Uren.',
      'Het kontakion bestond oorspronkelijk uit een modelvers dat door het gehele volk werd meegezongen en een aantal ikos-gezangen (vaak 24), gezongen door een voorzanger. De huidige ikos is een overblijfsel van deze 24 ikos-gezangen. De akathist is een voorbeeld van een volledig kontakion. Het kontakion is een van de oudste hymnografische vormen van de Byzantijnse ritus die zich vaak inspireerde op de Syrische metrische homilieën zoals de heilige Efraïm de Syriër die schreef. De bekendste auteur van kontakia is de heilige Romanos de Melode (ca. † 565). Later hebben de kanons van de Metten de kontakia verdrongen. Meervoud: kontakia.',
    ],
    zie: ['tropaar', 'toon', 'akathist', 'ikos'],
    concept: false,
  },
  {
    id: 'toon',
    woord: 'Toon',
    vormen: ['Octoechos', 'acht tonen', 'Oktoich'],
    kort: 'Een van de acht tonen van de kerkmuziek, elk met karakteristieke melodieën; de tonen wisselen per week.',
    uitleg: [
      'Van oudsher bestaat in de kerkmuziek een systeem van acht ‘tonen’, samengesteld door de heilige Johannes van Damaskus (7e eeuw). Iedere toon heeft karakteristieke melodieën, volgens welke bepaalde gebedsteksten worden gezongen. De tonen wisselen per week. Na iedere acht weken begint de cyclus van de acht tonen opnieuw. Het boek, waarin die teksten en melodieën verzameld zijn, heet Oktoich: Achttonen-boek. Gezangen, geschreven in een bepaalde toon, zijn: troparen, kondaken, stichieren, kanons en prokimens. De tonen hebben zich verschillend ontwikkeld in de kerkmuziek van Oost en West, maar ook tussen verschillende Orthodoxe tradities.',
    ],
    zie: ['tropaar', 'stichera', 'irmos'],
    concept: false,
  },
  {
    id: 'irmos',
    woord: 'Irmos',
    vormen: ['irmoi', 'hirmos'],
    kort: 'Het tropaar waarmee elk van de negen oden van de kanon begint.',
    uitleg: [
      'Letterlijk: verbinding. Het tropaar waarmee elk van de negen oden van de kanon begint. Hirmos-gezangen verbinden de troparen van de kanon met de bijbelse ode die eraan vooraf gaat. De eerste acht zijn gebaseerd op oden van het Oude Testament, die een voorafbeelding vormen van gebeurtenissen in het Nieuwe Testament. De hirmos van de negende ode (Lk 1:47-55) verwijst altijd naar de Moeder Gods. De hirmos wordt gezongen in de toon van de kanon.',
    ],
    zie: ['toon', 'metten', 'kanon', 'ode'],
    concept: false,
  },
  {
    id: 'stichera',
    woord: 'Stichera',
    vormen: ['stichiron', 'stichier', 'stichieren'],
    kort: 'Gezongen hymne, ingevoegd tussen de Psalmverzen van ‘Heer, ik roep’ van de Vespers en de Lofpsalmen van de Metten.',
    uitleg: [
      'Gezongen hymne die wordt ingevoegd tussen de Psalmverzen van ‘Heer, ik roep’ van de Vespers en de Lofpsalmen (Ps 148-150) van de Metten.',
    ],
    zie: ['vespers', 'toon'],
    concept: false,
  },
  {
    id: 'prokeimenon',
    woord: 'Prokeimenon',
    vormen: ['prokimen', 'prokeimena'],
    kort: 'Psalmvers dat een lezer of diaken uitspreekt vóór een lezing uit de Heilige Schrift.',
    uitleg: [
      'Naam voor een Psalmvers, dat wordt uitgesproken door een lezer of diaken vóór een lezing uit de Heilige Schrift (het Evangelie, de Apostel, of Paremieën uit het Oude Testament).',
    ],
    zie: ['vespers', 'goddelijke-liturgie'],
    concept: false,
  },
  // ---------- Uit de Verklarende woordenlijst (aangeleverd) ----------
  {
    id: 'akathist',
    woord: 'Akathist',
    vormen: ['akathisten'],
    kort: 'Een hymne die staand wordt gezongen en gebeden, bestaande uit twaalf tweedelige gezangen.',
    uitleg: [
      'Een hymne, die staand wordt gezongen en gebeden; komt voor in de kerk sinds de 7e eeuw. Deze hymne bestaat uit twaalf tweedelige gezangen, kondaken en ikos-gezangen, voorafgegaan door een inleidend gezang, eveneens een kondak. De akathist behoort tot een van de oudste hymnografische genres, het kontakion. De akathist bij uitstek is de Akathist tot de Moeder Gods, gezongen in de Metten van de vijfde Zaterdag van de Grote Vasten. Er bestaan ook akathist-hymnen van Christus, de heiligen en heilige gebeurtenissen.',
    ],
    zie: ['kontakion', 'ikos'],
    concept: false,
  },
  {
    id: 'antifoon',
    woord: 'Antifoon',
    vormen: ['antifonen'],
    kort: 'Een gezang dat oorspronkelijk door twee tegenover elkaar staande koren werd gezongen.',
    uitleg: [
      'Een gezang dat oorspronkelijk door twee tegenover elkaar staande koren werd gezongen. Komt voor in de Goddelijke Liturgie als Eerste, Tweede en Derde Antifoon vóór de Kleine Intocht; en in de Metten vóór het Prokimen.',
    ],
    zie: ['goddelijke-liturgie'],
    concept: false,
  },
  {
    id: 'archimandriet',
    woord: 'Archimandriet',
    vormen: [],
    kort: 'Abt (hegoemen) van een klooster; wordt ook als eretitel aan monniken gegeven.',
    uitleg: [
      'Abt (hegoemen) van een klooster; wordt ook als eretitel aan monniken gegeven.',
    ],
    concept: false,
  },
  {
    id: 'chrysostomus',
    woord: 'Chrysostomus',
    vormen: ['Chrysostomos'],
    kort: 'De heilige Johannes Chrysostomus (guldenmond), patriarch van Konstantinopel en kerkleraar (ca. 345-407).',
    uitleg: [
      'Letterlijk: guldenmond. De heilige Johannes Chrysostomus, was patriarch van Konstantinopel en kerkleraar (ca. 345-407). Hij is vooral bekend door de Liturgie, die hij heeft samengesteld en die zijn naam draagt. Hij was een begenadigd en geliefd prediker.',
    ],
    zie: ['goddelijke-liturgie'],
    concept: false,
  },
  {
    id: 'doxologie',
    woord: 'Doxologie',
    vormen: [],
    kort: 'Letterlijk: lofzang; liturgische verheerlijking van de Drieënheid.',
    uitleg: [
      'Letterlijk: lofzang. In het algemeen: liturgische verheerlijking van de Drieënheid: ‘Eer aan de Vader, en de Zoon, en de Heilige Geest’; ook de slotgebeden aan het einde van de litanieën waarin de Vader, en de Zoon, en de Heilige Geest worden verheerlijkt. Meer specifiek: de Grote Doxologie en de Kleine Doxologie.',
    ],
    zie: ['litanie'],
    concept: false,
  },
  {
    id: 'eucharistisch-vasten',
    woord: 'Eucharistisch vasten',
    vormen: [],
    kort: 'Een kort vasten als voorbereiding op het ontvangen van de heilige Gaven in de Goddelijke Liturgie.',
    uitleg: [
      'Een kort vasten (onthouding van spijs en drank), als voorbereiding op het ontvangen van de heilige Gaven in de Goddelijke Liturgie.',
    ],
    zie: ['eucharistie'],
    concept: false,
  },
  {
    id: 'hades',
    woord: 'Hades',
    vormen: [],
    kort: 'Hel: de plaats van het gescheiden zijn van God, de gevangenis der ontslapenen.',
    uitleg: [
      'Hel. In de Griekse oudheid de naam van de god van de onderwereld. In de Griekse vertaling van het Oude Testament, de Septuagint, wordt het Hebreeuwse ‘sheol’, het verblijf van de doden, vertaald met hades (zie: Job 10:21-22; 30:23). Het Nieuwe Testament ziet de hades als de plaats van het gescheiden zijn van God, de gevangenis der ontslapenen waarvan alleen Christus, in Zijn nederdaling ter helle, de poorten kan openen (zie: Hand 2:24, Ef 4:9, 1 Petr 3:19 en 4:6). De hymnografie van het feest van de Opstanding en van de Opwekking van Lazarus verbeeldt de hades als de verpersoonlijking van de greep van de dood en zijn veroorzaker, de duivel (zie: 1 Kor 15:54-55).',
    ],
    zie: ['septuagint'],
    concept: false,
  },
  {
    id: 'hymnografie',
    woord: 'Hymnografie',
    vormen: [],
    kort: 'Het geheel van niet rechtstreeks aan de Bijbel ontleende teksten die worden gebruikt in de Orthodoxe eredienst.',
    uitleg: [
      'Het geheel van niet rechtstreeks aan de Bijbel ontleende teksten die worden gebruikt in de Orthodoxe eredienst.',
    ],
    concept: false,
  },
  {
    id: 'hypakoi',
    woord: 'Hypakoi',
    vormen: [],
    kort: 'Gezang na de derde psalmlezing van de Metten van Zondag en in de kanon van feestdiensten.',
    uitleg: [
      'Gezang na de derde psalmlezing van de Metten van Zondag en in de kanon van feestdiensten.',
    ],
    zie: ['metten', 'kanon'],
    concept: false,
  },
  {
    id: 'ikos',
    woord: 'Ikos',
    vormen: [],
    kort: 'Het tweede deel van de tweedelige gezangen van een akathist.',
    uitleg: [
      'Het tweede deel van de tweedelige gezangen van een akathist, dat eindigt met dezelfde slotzin als het eraan voorafgaande kondak.',
    ],
    zie: ['akathist', 'kontakion'],
    concept: false,
  },
  {
    id: 'juliaanse-kalender',
    woord: 'Juliaanse kalender',
    vormen: ['kalender oude stijl', 'oude stijl'],
    kort: 'De kalender oude stijl, ingesteld door Julius Caesar; sinds 1900 is het verschil met de nieuwe stijl dertien dagen.',
    uitleg: [
      'Ingesteld door Julius Caesar (ca. 100-43 v. Chr.), werd in West-Europa in 1582 vervangen door de Gregoriaanse kalender, ook wel genoemd de kalender van de nieuwe stijl, in tegenstelling tot de Juliaanse kalender, die toen de kalender oude stijl werd genoemd. Sinds 1900 is het verschil tussen oude en nieuwe stijl dertien dagen. Sommige Orthodoxe Kerken, waaronder de Russisch-Orthodoxe Kerk, gebruiken tot op heden de kalender oude stijl. Bijvoorbeeld: 25 december oude stijl wordt gevierd op 7 januari nieuwe stijl.',
    ],
    concept: false,
  },
  {
    id: 'kanon',
    woord: 'Kanon',
    vormen: ['canon', 'kanons', 'canons'],
    kort: 'Poëtische teksten (troparen) die tussen de verzen van de negen bijbelse oden worden ingevoegd.',
    uitleg: [
      'Letterlijk: regel, voorbeeld. De kanon is gebaseerd op bijbelse, voornamelijk oudtestamentische oden (gezangen): 1e: Ex 15:1-19, 2e: Deut 32:1-43, 3e: 1 Sam 2:1-10, 4e: Hab 3:2-19, 5e: Jes 26:9-19, 6e: Jona 2:2-9, 7e: Dan 3:26-57 (niet in de Hebreeuwse Bijbel), 8e: Dan 3:57-88 (idem), 9e: Lk 1:47-55 en 1:67-79. De kanon bestaat uit poëtische teksten (troparen) die tussen de verzen van de bijbelse gezangen worden ingevoegd. Het eerste tropaar van elke serie, de hirmos, verwijst naar de overeenkomstige bijbelse ode. De hirmos van de eerste ode is bijvoorbeeld gemaakt volgens het voorbeeld van de ode, die gezongen werd na de wonderbaarlijke doorgang van de Joden door de Rode Zee. De tweede ode is vanwege de lengte in de loop der eeuwen praktisch verdwenen. De hirmos wordt, net als de oden, gezongen. De troparen worden meestal gelezen. In de kerkelijke diensten maakt de kanon onder andere deel uit van de Metten, Completen en de Middernachtsdienst. Een kanon kan ook door de gelovige thuis gebeden worden als voorbereiding op verschillende gelegenheden.',
    ],
    zie: ['irmos', 'ode'],
    concept: false,
  },
  {
    id: 'kathisma-zang',
    woord: 'Kathisma-zang',
    vormen: ['kathisma-zangen'],
    kort: 'Gezang na de Kleine Litanie die volgt op elk kathisma van de Metten.',
    uitleg: [
      'Gezang na de Kleine Litanie, die volgt op elk kathisma van de Metten. Ook na de Kleine Litanie, die volgt op de derde ode van de kanon van de Metten.',
    ],
    zie: ['kathisma', 'litanie'],
    concept: false,
  },
  {
    id: 'katholiek',
    woord: 'Katholiek',
    vormen: [],
    kort: 'Oorspronkelijk: alles-omvattend, over de gehele bewoonde wereld verspreid.',
    uitleg: [
      'Oorspronkelijk: alles-omvattend, over de gehele bewoonde wereld verspreid. ‘Dat wat overal, altijd, door ieder is geloofd’ (de heilige Vincentius van Lerins, ca. † 440).',
    ],
    concept: false,
  },
  {
    id: 'keervers',
    woord: 'Keervers',
    vormen: ['keerverzen'],
    kort: 'De verzen van de bijbelse oden die tussen de troparen van de kanon worden gezongen of gelezen.',
    uitleg: [
      'De verzen van de bijbelse oden die tussen de troparen van de kanon worden gezongen of gelezen. Indien de bijbelse oden niet gezongen worden: het vers dat gelezen wordt na de hirmos vóór ieder tropaar van de kanon. Bijvoorbeeld: ‘Alheilige Moeder Gods, red ons.’.',
    ],
    zie: ['kanon'],
    concept: false,
  },
  {
    id: 'litanie',
    woord: 'Litanie',
    vormen: ['litanieën'],
    kort: 'Een serie beden, ondersteund door het koor en gereciteerd door de priester of diaken.',
    uitleg: [
      'Een serie beden, die worden ondersteund door het koor. Er zijn een aantal vormen: de Grote of Vredeslitanie, de Kleine Litanie, de Vragende Litanie, de Dringende Litanie. Zij komen voor in de Liturgie, de Vespers, de Metten en andere diensten en worden gereciteerd door de priester of diaken.',
    ],
    zie: ['litie-gebeden'],
    concept: false,
  },
  {
    id: 'litie',
    woord: 'Litie',
    vormen: [],
    kort: 'Letterlijk: verzoek, bede; een deel van de Vespers van feesten, met een processie naar de narthex.',
    uitleg: [
      'Letterlijk: verzoek, bede. Oorspronkelijk een dienst op zich, vormt de Litie nu een deel van de Vespers van feesten. De Litie omvat een processie naar de narthex (het voorportaal) van de kerk tijdens de Vespers van feesten onder het zingen van speciale Litie-troparen. Verder wordt een serie gebeden van voorspraak gelezen, de Litie-gebeden, en sluit de dienst af met een vredewens en het gebed van de hoofdbuiging.',
    ],
    zie: ['vespers', 'litie-troparen', 'litie-gebeden'],
    concept: false,
  },
  {
    id: 'litie-gebeden',
    woord: 'Litie-gebeden',
    vormen: [],
    kort: 'Een serie beden, in feite een bijzondere Dringende Litanie, met een vele malen herhaald ‘Heer, ontferm U’.',
    uitleg: [
      'Een serie beden, in feite een bijzondere Dringende Litanie, die ondersteund worden met een vele malen door het koor herhaald: ‘Heer, ontferm U.’.',
    ],
    zie: ['litie', 'litanie'],
    concept: false,
  },
  {
    id: 'litie-troparen',
    woord: 'Litie-troparen',
    vormen: [],
    kort: 'Gezangen van het koor vóór het begin van de Litie-gebeden.',
    uitleg: [
      'Gezangen, die gezongen worden door het koor vóór het begin van de Litie-gebeden (in de Vespers en in de Panichida).',
    ],
    zie: ['litie', 'panichida'],
    concept: false,
  },
  {
    id: 'metropoliet',
    woord: 'Metropoliet',
    vormen: ['metropolieten'],
    kort: 'Titel van een bisschop van een belangrijke stad (metropool) en het gebied daar omheen.',
    uitleg: [
      'Titel van een bisschop van een belangrijke stad (metropool) en het gebied daar omheen.',
    ],
    zie: ['patriarch'],
    concept: false,
  },
  {
    id: 'myron',
    woord: 'Myron',
    vormen: [],
    kort: 'Olie die gebruikt wordt bij het Mysterie van de Myronzalving, onmiddellijk na de Doop.',
    uitleg: [
      'Olie die gebruikt wordt bij de voltrekking van het Mysterie van de Myronzalving, dat onmiddellijk na de Doop wordt toegediend als gave van de Heilige Geest (min of meer vergelijkbaar met het vormsel in de Rooms-Katholieke Kerk). De Myron wordt één keer per jaar bereid uit welriekende oliën en kruiden door de hoogste leden van de kerkelijke hiërarchie. De Myron wordt in de kerk op het Altaar bewaard.',
    ],
    zie: ['chrismatie', 'mysterie'],
    concept: false,
  },
  {
    id: 'myrondragende-vrouwen',
    woord: 'Myrondragende vrouwen',
    vormen: [],
    kort: 'De vrouwen die naar het graf gingen om het Lichaam van Christus te balsemen.',
    uitleg: [
      'De vrouwen, die naar het graf gingen, om het Lichaam van Christus te balsemen. De gedachtenis van deze vrouwen valt op de Derde Zondag van Pasen.',
    ],
    concept: false,
  },
  {
    id: 'mystiek-avondmaal',
    woord: 'Mystiek Avondmaal',
    vormen: [],
    kort: 'Benaming voor de laatste maaltijd die Christus met Zijn leerlingen gebruikte vóór Zijn gevangenneming.',
    uitleg: [
      'Komt voor in het Communiegebed, dat gebeden wordt vóór het ontvangen van het Mysterie van de Communie. Benaming voor de laatste maaltijd, die Christus met Zijn leerlingen gebruikte vóór Zijn gevangenneming.',
    ],
    zie: ['eucharistie'],
    concept: false,
  },
  {
    id: 'ode',
    woord: 'Ode',
    vormen: ['oden'],
    kort: 'Een van de negen bijbelse gezangen waaruit de kanon van de Metten bestaat.',
    uitleg: [
      'Het woord ‘ode’ wordt gebruikt ter aanduiding van de negen bijbelse gezangen waaruit de kanon van de Metten bestaat (zie: kanon). Iedere ode bevat naast een bijbelse ode, een hirmos die er een verbinding mee vormt, en een aantal troparen.',
    ],
    zie: ['kanon', 'irmos'],
    concept: false,
  },
  {
    id: 'orthodox',
    woord: 'Orthodox',
    vormen: [],
    kort: 'Letterlijk: rechtgelovig, rechte lofprijzing.',
    uitleg: [
      'Letterlijk: rechtgelovig, rechte lofprijzing. Het bijvoeglijk naamwoord orthodox wordt niet confessioneel maar kwalitatief begrepen; een geloofsleer die trouw is aan het getuigenis van de apostelen (Joh 15:27) en een eredienst in Geest en in waarheid (Joh 4:23).',
    ],
    concept: false,
  },
  {
    id: 'panichida',
    woord: 'Panichida',
    vormen: [],
    kort: 'Gebedsdienst ter gedachtenis van de ontslapenen.',
    uitleg: [
      'Gebedsdienst ter gedachtenis van de ontslapenen. Deze kan het gehele jaar door gebeden worden, met in de Paastijd de toevoeging van speciale Paasgebeden. Naast de panichida voor individuele gelovigen, bestaat de zogenaamde universele panichida voor alle in het geloof ontslapenen sinds het begin der tijden, die gebonden is aan bepaalde dagen, bijvoorbeeld de panichida aan het begin van de Grote Vasten of vóór Pinksteren.',
    ],
    concept: false,
  },
  {
    id: 'paremie',
    woord: 'Paremie',
    vormen: ['paremieën'],
    kort: 'Tekst van het Oude Testament die in de Vespers van (hoog)feesten wordt gelezen als voorafbeelding van het feest.',
    uitleg: [
      'Tekst van het Oude Testament, die gelezen wordt in de Vespers van (hoog)feesten en die een voorafbeelding is van een gebeurtenis, beschreven in het Nieuwe Testament, die de inhoud vormt van het feest.',
    ],
    zie: ['vespers'],
    concept: false,
  },
  {
    id: 'pascha',
    woord: 'Pascha',
    vormen: [],
    kort: 'Pasen: de jaarlijkse gedachtenis van de Opstanding des Heren.',
    uitleg: [
      'Uitgesproken: pás-cha, Aramees woord, Hebreeuws: Pesach, wat betekent ‘voorbijgang’, ‘overgang’; in het Nederlands: Pasen. Het is de jaarlijkse gedachtenis van de Opstanding des Heren. Als voorafbeeldingen gedenkt de Kerk o.a. het eerste Pascha van Israël in Egypte, de redding van de Israëlitische eerstgeborenen, de uittocht uit Egypte, de instelling van het Oude Verbond. Zoals Pasen voor de Joden de overgang is uit de Egyptische slavernij naar het Beloofde Land van de vrijheid, zo is Pasen voor de christenen ook een overgang. Het is de overgang uit de gebondenheid aan zonde en dood tot de vrijheid van het nieuwe leven met Christus in Zijn Opstanding, het nieuwe leven dat Hij wil geven aan allen die in geloof met Hem zijn verbonden.',
    ],
    concept: false,
  },
  {
    id: 'patriarch',
    woord: 'Patriarch',
    vormen: ['patriarchen'],
    kort: 'Titel van de hoofden van een aantal plaatselijke Orthodoxe kerken.',
    uitleg: [
      'Titel die is toegekend aan de hoofden van een aantal plaatselijke Orthodoxe kerken. De patriarch wordt gekozen uit de bisschoppen, en is als bisschop de voorzitter van de Synode (vergadering) van bisschoppen. Hij is de eerste onder gelijken van zijn bisschoppen. Er bestaat een rangorde naar eer van de verschillende patriarchen, waarin de patriarch van Konstantinopel de eerste plaats inneemt. Patriarchen hebben geen zeggenschap over het kerkelijk leven van een andere plaatselijke Orthodoxe kerk.',
    ],
    zie: ['metropoliet'],
    concept: false,
  },
  {
    id: 'polyeleos',
    woord: 'Polyeleos',
    vormen: [],
    kort: 'Gezang uit de Metten van zondagen en feestdagen, bestaande uit de Psalmen 134 en 135.',
    uitleg: [
      'Het Griekse woord ‘poly’ betekent veel en ‘eleos’ betekent goedertierenheid of barmhartigheid; het Griekse woord ‘elaion’ betekent olie. Het polyeleos is een gezang uit de Metten van zondagen en feestdagen, bestaande uit de Psalmen 134 en 135 (of een aantal verzen hieruit). Het refrein van Psalm 135 ‘want Zijn goedertierenheid is tot in eeuwigheid’ wordt steeds herhaald, vandaar de term ‘poly-éleos’. Een tweede verklaring van de naam is dat tijdens dit gezang alle (olie-)lampen worden ontstoken.',
    ],
    zie: ['metten'],
    concept: false,
  },
  {
    id: 'septuagint',
    woord: 'Septuagint',
    vormen: [],
    kort: 'Griekse vertaling van het Oude Testament uit de 2e eeuw voor Christus.',
    uitleg: [
      'Vertaling van het Oude Testament naar het Grieks uit de 2e eeuw voor Christus, opgesteld ten behoeve van de Griekstalige joden in Egypte. Volgens de traditie vertaalden zeventig rabbijnen (‘septuaginta’) de Hebreeuwse tekst op identieke wijze naar het Grieks. De vroege Kerk gebruikte hoofdzakelijk de Septuagint; het Psalter van de Septuagint is tot op heden het psalmenboek van alle Orthodoxe kerken.',
    ],
    zie: ['psalter'],
    concept: false,
  },
  {
    id: 'starets',
    woord: 'Starets',
    vormen: ['startsen', 'staritsa'],
    kort: 'Een persoon met geestelijke gaven van God, die als geestelijk vader of gids kan optreden.',
    uitleg: [
      'Russisch woord dat wordt gebruikt voor een persoon die door de genade van God bepaalde geestelijke gaven ontvangen heeft, zoals geestelijk inzicht en onderscheiding der geesten, die hem in staat stellen als geestelijk vader of gids op te treden. Het is vaak een oude(re) priestermonnik, maar het kan ook een gewone monnik of een leek zijn. Vrouwelijke vorm: staritsa. Meervoud: startsen.',
    ],
    concept: false,
  },
  {
    id: 'theotokion',
    woord: 'Theotokion',
    vormen: ['theotokia'],
    kort: 'Een tropaar ter ere van de Moeder Gods.',
    uitleg: [
      'Een tropaar ter ere van de Moeder Gods, dat meestal gezongen wordt aan het einde van een reeks stichieren na de tweede helft van de Kleine Doxologie: ‘Nu en altijd, en in de eeuwen der eeuwen. Amen.’ Ook na de troparen aan het einde van de oden van de kanon. Meervoud: theotokia.',
    ],
    zie: ['theotokos', 'stichera', 'kanon'],
    concept: false,
  },
  {
    id: 'trisagion',
    woord: 'Trisagion',
    vormen: [],
    kort: 'De drievoudige aanroeping van God: ‘Heilige God, heilige Sterke, heilige Onsterfelijke, ontferm U over ons’.',
    uitleg: [
      'De drievoudige aanroeping van God: ‘Heilige God, heilige Sterke, heilige Onsterfelijke, ontferm U over ons.’ Het gebed herneemt het drievoudig ‘heilig’ van de serafijnen in Jesaja 6:3 en van de dieren in Openbaring 4:8, en actualiseert hierdoor de deelname van de gelovigen aan de hemelse eredienst. Het Trisagion wordt bij vrijwel alle Orthodoxe diensten gebruikt. Tijdens begrafenisdiensten is het eveneens het processiegezang.',
    ],
    concept: false,
  },
  {
    id: 'typika',
    woord: 'Typika',
    vormen: [],
    kort: 'Korte dienst op dagen wanneer er geen Liturgie gevierd kan of mag worden.',
    uitleg: [
      'Korte dienst, die gehouden kan worden op dagen wanneer er geen Liturgie gevierd kan of mag worden. De Typika bestaat uit de Psalmen 102 en 145, de Zaligsprekingen, enkele troparen en gebeden, een schriftlezing en de Geloofsbelijdenis. De Typika kan zonder priester gecelebreerd worden.',
    ],
    zie: ['goddelijke-liturgie'],
    concept: false,
  },
  {
    id: 'typikon',
    woord: 'Typikon',
    vormen: [],
    kort: 'Boek met de kerkelijke kalender en aanwijzingen voor de juiste voltrekking van de diensten.',
    uitleg: [
      'Boek dat de kerkelijke kalender bevat en aanwijzingen voor de juiste voltrekking van de diensten.',
    ],
    concept: false,
  },
  {
    id: 'vigilie',
    woord: 'Vigilie',
    vormen: ['vigilies'],
    kort: 'Letterlijk: nachtwake; de Vespers en de Metten samen, bijvoorbeeld op zaterdagavond of aan de vooravond van een hoogfeest.',
    uitleg: [
      'Letterlijk: nachtwake. De Vespers kunnen verbonden worden met de Metten. Samen vormen ze dan een Vigilie, bijvoorbeeld op zaterdagavond of aan de vooravond van een hoogfeest. Op zaterdagavond staat de Vigilie in het teken van Christus’ Opstanding. De Vigilie is de viering van de hoofdmomenten, die de inhoud vormen van de heilsgeschiedenis: schepping, zondeval, verwachting van Christus, aankondiging van de geboorte van Christus, Zijn geboorte, Zijn verblijf op aarde en de verkondiging van de ‘Goede Boodschap’, Zijn dood aan het Kruis, Opstanding, Hemelvaart en de komst van de Heilige Geest. Deze heilsgeschiedenis voltrekt zich wat betreft schepping tot en met aankondiging van de geboorte van Christus gedurende de periode van het Oude Verbond (Oude Testament); geboorte van Christus tot en met de komst van de Heilige Geest voltrekt zich gedurende de periode van het Nieuwe Verbond (Nieuwe Testament). In de monastieke traditie kunnen Vigilies tussen de 5 en 14 uur duren; in de parochiepraktijk wordt de dienst meestal ingekort tot 2 à 3 uur.',
    ],
    zie: ['vespers', 'metten'],
    concept: false,
  },
  {
    id: 'voorloper',
    woord: 'Voorloper',
    vormen: [],
    kort: 'Benaming voor de heilige Johannes de Doper, de ‘voorloper’ van Christus.',
    uitleg: [
      'Benaming voor de heilige Johannes de Doper, hij was de ‘voorloper’ van Christus.',
    ],
    concept: false,
  },
  // ---------- Aangeleverd (11-12-2026): woorden uit de Goddelijke Liturgie ----------
  {
    id: 'anafora',
    woord: 'Anafora',
    vormen: ['anaphora'],
    kort: 'Het grote dankgebed waarin de gaven worden gewijd.',
    uitleg: ['Het grote dankgebed waarin de gaven worden gewijd.'],
    zie: ['epiklese', 'eucharistie'],
    concept: false,
  },
  {
    id: 'catechumenen',
    woord: 'Catechumenen',
    vormen: ['catechumeen'],
    kort: 'Mensen die zich voorbereiden op de doop.',
    uitleg: ['Mensen die zich voorbereiden op de doop.'],
    zie: ['goddelijke-liturgie'],
    concept: false,
  },
  {
    id: 'cherubijnenhymne',
    woord: 'Cherubijnenhymne',
    vormen: [],
    kort: 'Het lied tijdens de grote intocht.',
    uitleg: ['Het lied tijdens de grote intocht.'],
    zie: ['goddelijke-liturgie'],
    concept: false,
  },
  {
    id: 'diaken',
    woord: 'Diaken',
    vormen: ['diakens', 'diakenen'],
    kort: 'Geestelijke die de priester bijstaat en de litanieën zingt.',
    uitleg: ['Geestelijke die de priester bijstaat en de litanieën zingt.'],
    zie: ['litanie'],
    concept: false,
  },
  {
    id: 'lam',
    woord: 'Lam (offerbrood)',
    vormen: [],
    kort: 'Het stuk brood dat wordt gewijd tot het lichaam van Christus.',
    uitleg: ['Het stuk brood dat wordt gewijd tot het lichaam van Christus.'],
    zie: ['prosfora', 'proskomedie'],
    concept: false,
  },
  {
    id: 'offertafel',
    woord: 'Offertafel',
    vormen: ['prothesis'],
    kort: 'De zijtafel waar brood en wijn worden voorbereid.',
    uitleg: ['De zijtafel waar brood en wijn worden voorbereid.'],
    zie: ['proskomedie', 'altaar'],
    concept: false,
  },
];

const normaal = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const sleutel = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

export type Herkenner = { re: RegExp | null; index: Map<string, string> };

/** Vormen → id, en één reguliere expressie met alle vormen (langste eerst, hele woorden, spaties = elke witruimte). */
export function maakHerkenner(lijst: Begrip[] = BEGRIPPEN): Herkenner {
  const index = new Map<string, string>();
  for (const b of lijst) for (const v of [b.woord, ...b.vormen]) if (v.trim()) index.set(sleutel(v), b.id);
  const vormen = [...index.keys()].sort((a, b) => b.length - a.length).map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'));
  const re = vormen.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${vormen.join('|')})(?![\\p{L}\\p{N}])`, 'giu') : null;
  return { re, index };
}

let standaard: Herkenner | null = null;

/** Per tekst de stukken. Een begrip alleen de eerste keer in de hele reeks (één venster of laag), en nooit `eigen`. */
export function markeer(teksten: string[], eigen?: string, h: Herkenner = (standaard ??= maakHerkenner())): Stuk[][] {
  const gezien = new Set<string>(eigen ? [eigen] : []);
  return teksten.map((t) => {
    const uit: Stuk[] = [];
    let pos = 0;
    if (h.re)
      for (const m of t.matchAll(h.re)) {
        const id = h.index.get(sleutel(m[0]));
        if (!id || gezien.has(id)) continue;
        gezien.add(id);
        if (m.index > pos) uit.push(t.slice(pos, m.index));
        uit.push({ tekst: m[0], id });
        pos = m.index + m[0].length;
      }
    if (pos < t.length) uit.push(t.slice(pos));
    return uit;
  });
}

const opWoord = (a: Begrip, b: Begrip) => a.woord.localeCompare(b.woord, 'nl');

/** Begrippen waarvan het woord of een vorm de zoektekst bevat (hoofdletters en accenten maken niet uit), alfabetisch. */
export function zoekBegrippen(zoek: string, lijst: Begrip[] = BEGRIPPEN): Begrip[] {
  const z = normaal(zoek);
  return lijst.filter((b) => !z || [b.woord, ...b.vormen].some((v) => normaal(v).includes(z))).sort(opWoord);
}

export const beginletter = (b: Begrip) => normaal(b.woord).charAt(0).toUpperCase();

/** De lijst per beginletter, in de volgorde van de lijst. */
export function perLetter(lijst: Begrip[]): [string, Begrip[]][] {
  const m = new Map<string, Begrip[]>();
  for (const b of lijst) m.set(beginletter(b), [...(m.get(beginletter(b)) ?? []), b]);
  return [...m];
}

export const begripVan = (id: string) => BEGRIPPEN.find((b) => b.id === id);

/** Fouten in een lijst begrippen; leeg = in orde. */
export function controleer(lijst: Begrip[]): string[] {
  const fouten: string[] = [];
  const ids = new Set<string>();
  const vormVan = new Map<string, string>();
  for (const b of lijst) {
    if (ids.has(b.id)) fouten.push(`${b.id}: dubbele id`);
    ids.add(b.id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.id)) fouten.push(`${b.id}: ongeldige id`);
    if (!b.woord.trim()) fouten.push(`${b.id}: geen woord`);
    if (!b.kort.trim()) fouten.push(`${b.id}: geen kort`);
    if (!b.uitleg.some((a) => a.trim())) fouten.push(`${b.id}: geen uitleg`);
    for (const v of new Set([b.woord, ...b.vormen].map(sleutel))) {
      const ander = vormVan.get(v);
      if (ander && ander !== b.id) fouten.push(`${b.id}: vorm "${v}" hoort ook bij ${ander}`);
      vormVan.set(v, b.id);
    }
  }
  for (const b of lijst)
    for (const z of b.zie ?? []) {
      if (z === b.id) fouten.push(`${b.id}: "zie" verwijst naar zichzelf`);
      else if (!ids.has(z)) fouten.push(`${b.id}: "zie" ${z} bestaat niet`);
    }
  return fouten;
}
