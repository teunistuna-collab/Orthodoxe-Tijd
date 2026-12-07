// De woordenlijst (spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): begrippen uit de Orthodoxe Kerk, met
// een korte en een uitgebreidere uitleg. Zonder React, zodat scripts/begrippen.check.ts het los kan controleren.
// De uitleggen zijn concepten (concept: true) tot de gebruiker ze per begrip goedkeurt.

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
    kort: 'Een geschilderd beeld van Christus, de Moeder Gods, de heiligen of een feest, dat in gebed wordt vereerd.',
    uitleg: [
      'Een icoon is een beeld van Christus, de Moeder Gods, een heilige of een gebeurtenis uit de heilsgeschiedenis, geschilderd volgens een vaste traditie. Het is geen decoratie, maar een venster: wie het icoon vereert, eert degene die erop staat afgebeeld.',
      'De verering van iconen is bevestigd door het Zevende Oecumenische Concilie (787), en wordt elk jaar gevierd op de Zondag van de Orthodoxie, de eerste zondag van de Grote Vasten.',
    ],
    zie: ['ikonostase', 'lampada'],
    concept: true,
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
    kort: 'De viering van de Eucharistie, de belangrijkste dienst van de Kerk.',
    uitleg: [
      'De Goddelijke Liturgie is de dienst waarin de Kerk de Eucharistie viert: brood en wijn worden het Lichaam en Bloed van Christus, en de gelovigen ontvangen de Heilige Communie.',
      'Meestal wordt de Liturgie van de heilige Johannes Chrysostomos gevierd; op enkele dagen per jaar die van de heilige Basilius de Grote. In de Grote Vasten wordt op woensdag en vrijdag de Liturgie van de voorafgewijde Gaven gevierd.',
    ],
    zie: ['eucharistie', 'proskomedie', 'prosfora'],
    concept: true,
  },
  {
    id: 'eucharistie',
    woord: 'Eucharistie',
    vormen: ['Heilige Communie', 'Communie'],
    kort: 'Het mysterie van het Lichaam en Bloed van Christus, ontvangen in de Heilige Communie.',
    uitleg: [
      'Eucharistie betekent dankzegging. In de Goddelijke Liturgie brengt de Kerk brood en wijn als dankoffer, en bidt dat de Heilige Geest ze tot het Lichaam en Bloed van Christus maakt.',
      'Wie de Heilige Communie ontvangt, bereidt zich voor met gebed, vasten en zo nodig de biecht, in overleg met de eigen priester.',
    ],
    zie: ['goddelijke-liturgie', 'epiklese', 'mysterie'],
    concept: true,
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
    kort: 'Wat God aan de mens openbaart en schenkt; in het bijzonder de heilige handelingen van de Kerk, zoals doop en Eucharistie.',
    uitleg: [
      'In de Orthodoxe Kerk heten de sacramenten mysteriën. Daarin werkt God zelf, door de Heilige Geest, voor wie Hem in geloof ontvangt.',
      'Vaak worden er zeven genoemd: doop, chrismatie, Eucharistie, biecht, ziekenzalving, huwelijk en priesterwijding. Maar het hele leven van de Kerk is mysterie: de ontmoeting met God.',
    ],
    zie: ['eucharistie', 'chrismatie', 'biecht'],
    concept: true,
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
    vormen: ['zalving met het myron', 'myron'],
    kort: 'Het mysterie direct na de doop, waarin de gedoopte de gave van de Heilige Geest ontvangt.',
    uitleg: [
      'Bij de chrismatie zalft de priester de pas gedoopte met het heilige myron, een olie die door de bisschoppen is gewijd, met de woorden: "Het zegel van de gave van de Heilige Geest."',
      'Doop en chrismatie horen samen; daarna ontvangt de nieuwe gelovige, ook een kind, de Heilige Communie.',
    ],
    zie: ['mysterie', 'eucharistie'],
    concept: true,
  },

  // ---------- Gebedsuren en boeken ----------
  {
    id: 'vespers',
    woord: 'Vespers',
    vormen: ['avonddienst'],
    kort: 'De avonddienst waarmee de liturgische dag begint.',
    uitleg: [
      'De kerkelijke dag begint bij zonsondergang; daarom opent de Vespers de nieuwe dag. Ze begint met Psalm 103 over de schepping en heeft als kern Psalm 140, "Laat mijn gebed als wierook naar U opstijgen".',
      'Op de vooravond van zon- en feestdagen vormt de Vespers met de Metten de nachtwake. In deze app vind je de Vespers onder Etmaal.',
    ],
    zie: ['metten', 'completen', 'gebedsuren'],
    concept: true,
  },
  {
    id: 'metten',
    woord: 'Metten',
    vormen: ['orthros'],
    kort: 'De ochtenddienst, die de komst van het licht en de Verrijzenis bezingt.',
    uitleg: [
      'De Metten (Grieks: orthros) is de lange dienst van de vroege ochtend. Ze begint met de Hexapsalm en bevat de kathismata uit het Psalter, de canon en de lofpsalmen.',
      'Op zondag wordt in de Metten een Evangelie van de Verrijzenis gelezen. In veel parochies wordt de Metten op de avond ervoor gevierd, samen met de Vespers.',
    ],
    zie: ['hexapsalm', 'vespers', 'kathisma'],
    concept: true,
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
    kort: 'De korte diensten op vaste momenten van de dag: het Eerste, Derde, Zesde en Negende Uur.',
    uitleg: [
      'De gebedsuren heiligen de dag. Het Eerste Uur (rond zes uur in de ochtend) bidt om leiding voor de dag; het Derde Uur gedenkt de neerdaling van de Heilige Geest; het Zesde Uur de kruisiging; het Negende Uur de dood van Christus.',
      'Elk uur heeft drie psalmen, troparen en gebeden. Samen met de Vespers, Completen, Middernachtdienst en Metten vormen ze het etmaal van gebed; je vindt ze in deze app onder Etmaal.',
    ],
    zie: ['vespers', 'horologion', 'psalter'],
    concept: true,
  },
  {
    id: 'psalter',
    woord: 'Psalter',
    vormen: ['psalterion'],
    kort: 'Het boek van de 150 psalmen, het gebedenboek van de Kerk.',
    uitleg: [
      'Het Psalter bevat de 150 psalmen, in de Orthodoxe Kerk genummerd volgens de Griekse vertaling (Septuagint). Daardoor wijkt de nummering vaak één af van andere Bijbels.',
      'Voor de diensten is het Psalter verdeeld in twintig kathismata, zodat het elke week helemaal wordt gelezen, in de Grote Vasten zelfs twee keer.',
    ],
    zie: ['kathisma', 'hexapsalm'],
    concept: true,
  },
  {
    id: 'kathisma',
    woord: 'Kathisma',
    vormen: ['kathismata', "kathisma's"],
    kort: 'Een van de twintig delen waarin het Psalter voor de diensten is verdeeld.',
    uitleg: [
      'Kathisma betekent zitten: tijdens het lezen van een kathisma mag men zitten. Elk kathisma is verdeeld in drie staseis, na elk daarvan volgt "Eer aan de Vader…".',
      'In de Vespers en de Metten worden vaste kathismata gelezen, zodat het hele Psalter in een week wordt doorgebeden.',
    ],
    zie: ['psalter'],
    concept: true,
  },
  {
    id: 'hexapsalm',
    woord: 'Hexapsalm',
    vormen: ['zes psalmen'],
    kort: 'De zes psalmen aan het begin van de Metten, gelezen in stilte en met gedempt licht.',
    uitleg: [
      'De Hexapsalm bestaat uit de Psalmen 3, 37, 62, 87, 102 en 142. Ze worden aan het begin van de Metten gelezen, terwijl de lichten in de kerk worden gedoofd of gedempt.',
      'De traditie ziet erin de verwachting van Christus en zelfs een beeld van het Laatste Oordeel; daarom wordt er niet gelopen en in stilte geluisterd.',
    ],
    zie: ['metten', 'psalter'],
    concept: true,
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
    kort: 'De periode en het boek van de voorbereiding op Pascha: de voorbereidende zondagen, de Grote Vasten en de Goede Week.',
    uitleg: [
      'Het Triodion begint met de Zondag van de Tollenaar en de Farizeeër, tien weken vóór Pascha, en loopt tot Grote Zaterdag. Het boek met dezelfde naam bevat de gezangen voor deze tijd.',
      'De naam komt van de canons met drie oden die in deze periode worden gezongen.',
    ],
    zie: ['pentekostarion', 'vastenregel'],
    concept: true,
  },
  {
    id: 'pentekostarion',
    woord: 'Pentekostarion',
    vormen: [],
    kort: 'De periode en het boek van de vijftig dagen van Pascha tot Pinksteren, en de week erna.',
    uitleg: [
      'Het Pentekostarion volgt op het Triodion: van Pascha tot de Zondag van Alle Heiligen, een week na Pinksteren. Het bevat de gezangen van de Paastijd.',
      'In deze tijd klinkt telkens "Christus is opgestaan uit de doden", en wordt er tot Pinksteren niet geknield.',
    ],
    zie: ['triodion'],
    concept: true,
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
    kort: 'Een kort gezang dat de kern van een feest of de heilige van de dag bezingt.',
    uitleg: [
      'Het tropaar is een kort kerkelijk gezang dat in een paar regels samenvat waar een feest of de gedachtenis van een heilige over gaat. Elke dag, elk feest en veel heiligen hebben een eigen tropaar.',
      'Het tropaar klinkt in de Vespers, de Metten, de gebedsuren en de Goddelijke Liturgie, en wordt in een van de acht tonen gezongen. In deze app vind je het tropaar van het feest van de dag in het uitlegvenster.',
    ],
    zie: ['kontakion', 'toon'],
    concept: true,
  },
  {
    id: 'kontakion',
    woord: 'Kontakion',
    vormen: ['kondak', 'kontakia'],
    kort: 'Een kort gezang naast het tropaar, dat een feest of heilige vanuit een andere kant belicht.',
    uitleg: [
      'Het kontakion is oorspronkelijk een lang gedicht met vele strofen; daarvan is meestal alleen de eerste strofe gebleven. De bekendste dichter is de heilige Romanos de Melode.',
      'Het kontakion wordt gezongen in de Liturgie, de Metten en de gebedsuren, vaak direct na het tropaar.',
    ],
    zie: ['tropaar', 'toon'],
    concept: true,
  },
  {
    id: 'toon',
    woord: 'Toon',
    vormen: ['Octoechos', 'acht tonen'],
    kort: 'Een van de acht melodieën waarin de gezangen worden gezongen; elke week heeft een eigen toon.',
    uitleg: [
      'De kerkmuziek kent acht tonen: groepen van melodieën met elk een eigen karakter. Het boek Octoechos (acht tonen) bevat de gezangen voor elke toon, voor elke dag van de week.',
      'De tonen wisselen wekelijks, in een kring van acht weken die op de zondag na Pascha begint. Op Vandaag zie je de toon van de week.',
    ],
    zie: ['tropaar', 'stichera', 'irmos'],
    concept: true,
  },
  {
    id: 'irmos',
    woord: 'Irmos',
    vormen: ['irmoi', 'hirmos'],
    kort: 'De eerste strofe van een ode in de canon, die de melodie en het ritme voor de volgende strofen geeft.',
    uitleg: [
      'Een canon is een lang gedicht van (meestal) acht oden, elk gebaseerd op een lied uit de Schrift. Elke ode begint met een irmos; de strofen erna (troparen) volgen dezelfde melodie.',
      'De irmoi verwijzen vaak naar de oudtestamentische liederen, zoals de doortocht door de Rode Zee of de drie jongemannen in de vuuroven.',
    ],
    zie: ['toon', 'metten'],
    concept: true,
  },
  {
    id: 'stichera',
    woord: 'Stichera',
    vormen: ['stichiron'],
    kort: 'Gezangen die tussen de verzen van een psalm worden gezongen, vooral in de Vespers en de Metten.',
    uitleg: [
      'Stichera (enkelvoud: stichiron) worden gezongen tussen de laatste verzen van een psalm. In de Vespers volgen ze op "Heer, ik roep tot U" (Psalm 140) en bezingen ze de dag of het feest.',
      'Ze worden gezongen in de toon van de week of in een eigen toon die bij het feest hoort.',
    ],
    zie: ['vespers', 'toon'],
    concept: true,
  },
  {
    id: 'prokeimenon',
    woord: 'Prokeimenon',
    vormen: ['prokimen', 'prokeimena'],
    kort: 'Een psalmvers dat vóór een Schriftlezing wordt gezongen.',
    uitleg: [
      'Het prokeimenon (wat vooraf ligt) is een kort psalmvers dat de lezer zingt en het koor herhaalt, met één of meer verzen ertussen. Het bereidt voor op de lezing die volgt.',
      'In de Goddelijke Liturgie klinkt het vóór de Apostellezing; in de Vespers heeft elke dag van de week een eigen prokeimenon.',
    ],
    zie: ['vespers', 'goddelijke-liturgie'],
    concept: true,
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
