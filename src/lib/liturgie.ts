// De Goddelijke Liturgie: wat gebeurt er en wat betekent het (spec docs/superpowers/specs/2026-12-11-liturgie-design.md).
// Letterlijk uit de aangeleverde tekst "De Goddelijke Liturgie wat gebeurt er en wat betekent het.docx" (11-12-2026);
// geen eigen toevoegingen. Zonder React, zodat scripts/liturgie.check.ts het los kan controleren.
import type { PopupInhoud } from './cyclusTeksten';

export type StapId = 'oorsprong' | 'voorbereiding' | 'proskomidie' | 'grote-litanie' | 'kleine-intocht' | 'lezingen' | 'grote-intocht' | 'anafora' | 'mysterie' | 'communie';
export type Stap = { id: StapId; nr: number; titel: string; kort: string; inhoud: PopupInhoud };

export const LITURGIE_INLEIDING: string[] = ["De Goddelijke Liturgie is de belangrijkste dienst van de orthodoxe kerk: de gemeente bidt en zingt, hoort de Schrift en ontvangt de Heilige Communie. Wie voor het eerst binnenkomt, ziet veel tegelijk: processies, wierook, zang, gewaden, deuren die opengaan en dichtgaan. Vrijwel niets daarvan is toeval.", "Hieronder staat de dienst in volgorde. Bij elk onderdeel lees je wat er gebeurt en wat het betekent, zodat je de dienst kunt volgen zonder iets anders erbij nodig te hebben. De uitleg steunt op de kerkvaders en heilige leraren die de liturgie eeuwenlang hebben toegelicht: Johannes Chrysostomos, Maximus de Belijder, Germanus van Constantinopel, Symeon van Thessaloniki, Nicolaas Kabasilas, Johannes van Damascus, Isaak de Syriër en Ignatius de Godbaarder."];

export const WAAR_IN_DE_KERK: PopupInhoud = { title: "Waar gebeurt wat in de kerk", paragraphs: ["De kerk heeft twee delen. In de kerkruimte staan de gelovigen en het koor. Voorin, achter de iconostase, ligt het altaar. De iconostase is de wand met iconen die beide ruimtes scheidt. In het midden daarvan zitten de koninklijke deuren, die op bepaalde momenten open- en dichtgaan.", "In het altaar staat de heilige tafel, waarop de gaven worden gewijd. Aan de zijkant staat de offertafel, de prothesis, waar brood en wijn worden voorbereid. Achter de heilige tafel staat de zetel van de priester of bisschop, de “hoge plaats”."] };

const stap = (id: StapId, nr: number, titel: string, kort: string, sections: NonNullable<PopupInhoud['sections']>): Stap => ({
  id, nr, titel, kort, inhoud: { title: titel, eyebrow: `Stap ${nr} van 10`, paragraphs: [], sections },
});

export const STAPPEN: Stap[] = [
  stap("oorsprong", 1, "De oorsprong: het Laatste Avondmaal", "De oorsprong: het Laatste Avondmaal", [
    {
      "heading": "Waar het op teruggaat",
      "paragraphs": [
        "De orthodoxe kerk gelooft dat Christus zelf de eerste liturgie vierde, tijdens het Laatste Avondmaal. Hij gaf zijn leerlingen brood en wijn en zei dat dit zijn lichaam en zijn bloed waren. Hij droeg hun op dit tot zijn gedachtenis te blijven doen (Mattheüs 26:26-28, Lucas 22:19)."
      ]
    },
    {
      "heading": "Wat het betekent",
      "paragraphs": [
        "Sinds dat avondmaal vieren christenen dit mysterie en worden zij door de genade van de Heilige Geest met Christus verenigd. De liturgie speelt dus niet iets uit het verleden na, maar neemt deel aan wat daar begon. Veel heiligen hebben tijdens de dienst goddelijke openbaringen ontvangen. Wie begrijpt wat er gebeurt, kan beter meebidden en iets van die diepte aanvoelen."
      ]
    }
  ]),
  stap("voorbereiding", 2, "De voorbereiding van priester en diaken", "De voorbereiding van priester en diaken", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "Voor de dienst begint, bereiden de priester en de diaken zich voor in het altaar. Ze bidden en trekken de liturgische gewaden aan, met bij elk gewaad een eigen gebed. De voorbereiding begint al de avond ervoor: de priester vast en bidt, soms een groot deel van de nacht."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "De eerste eis aan wie de dienst leidt, is liefde. Iedere christen die de heilige gaven wil naderen, hoort zich op dezelfde manier voor te bereiden.",
        "De gewaden herinneren eraan dat de priester uit de wereld komt, maar niet alleen tot de wereld behoort. Hij staat tussen mens en God, als een brug waarover onze gebeden omhoog gaan en Gods gaven omlaag komen.",
        "Het belangrijkste gewaad is de epitrachilion, een stola om de nek. Zij staat voor de genade van het priesterschap en voor het deelhebben aan het priesterschap van Christus. Symeon van Thessaloniki wijst erop dat de priester haar bij elke heilige handeling draagt, omdat zij de werkzame genade van de Heilige Geest verbeeldt."
      ]
    }
  ]),
  stap("proskomidie", 3, "De proskomidie: brood en wijn voorbereiden", "De proskomidie: brood en wijn worden klaargemaakt", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "De proskomidie vindt plaats aan de offertafel, achter de iconostase. De priester neemt het brood en de wijn die straks worden gewijd en maakt ze klaar."
      ],
      "items": [
        "Hij wast zijn handen.",
        "Uit een offerbrood (prosphora) snijdt hij een vierkant stuk: het Lam. Wijn en water gaan in de kelk.",
        "Uit andere broden haalt hij kleine deeltjes. Eerst één voor de Moeder Gods. Daarna negen voor groepen heiligen: Johannes de Voorloper, de profeten, de apostelen, de bisschoppen en kerkleraren, de martelaren, de monnikenheiligen, de heilige artsen die geen loon vroegen, Joachim en Anna (de ouders van Maria) met de patroonheilige van de kerk en de heilige van de dag, en de opsteller van de liturgie die wordt gevierd.",
        "Hij noemt de namen van de levenden en de overledenen voor wie de kerk bidt.",
        "Hij dekt de gaven af. De diaken wierookt eerst het altaar en daarna de hele kerk."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Handen staan voor ons handelen. Door ze te wassen laat de priester zien dat al onze daden zuiver en onberispelijk moeten zijn (Germanus).",
        "De offertafel staat voor de grot van Bethlehem, waar Christus werd geboren. Daarom staat er vaak een icoon van de geboorte bij. God verscheen in Bethlehem voor het eerst in het vlees, en daarom verschijnt Christus in de liturgie als eerste hier (Symeon van Thessaloniki).",
        "Het brood bestaat uit veel korrels die je niet meer los ziet. Zo zijn wij, hoe velen ook, één lichaam in Christus (1 Korintiërs 10:17, Chrysostomos).",
        "De gebeden bij het snijden van het Lam verwijzen naar Jesaja 53, over het lam dat naar de slachting wordt geleid, en naar de soldaat die Christus’ zijde doorstak, waaruit bloed en water kwamen (Johannes 19:34). Al aan het begin wijst de dienst dus vooruit naar Christus’ lijden.",
        "De deeltjes en de namen brengen de hele kerk, in hemel en op aarde, rond één tafel. Volgens Nicolaas Kabasilas ontvangen de overledenen zo vergeving, door de gebeden van de priesters en de genade van de gewijde gaven. Zijn alle namen genoemd, dan is de hele gemeenschap van God verzameld en zijn we allen één (Symeon).",
        "Dat het altaar eerst wordt bewierookt, laat zien dat Gods genade en gaven vanuit het altaar naar de gelovigen gaan (Symeon)."
      ]
    }
  ]),
  stap("grote-litanie", 4, "De grote litanie: bidden om vrede en ontferming", "De grote litanie: gebeden om vrede en ontferming", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "De priester heft het evangelieboek op, tekent er een kruis mee over de heilige tafel en prijst het Koninkrijk van Vader, Zoon en Heilige Geest. Daarna zingt de diaken een reeks smeekbeden: voor de vrede van de hele wereld, voor de bisschoppen, voor de stad, voor reizigers en voor wie hulp nodig heeft. Na elke bede antwoordt het koor: “Heer, ontferm U.” De litanie eindigt met een lofprijzing van de Drie-eenheid."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "De eerste bede gaat over vrede. Volgens Isaak de Syriër raakt het verstand meer vervuld van goddelijke dingen naarmate het hart minder wordt meegesleept door uiterlijke zaken.",
        "We bidden voor onze bisschoppen omdat zij schakels zijn in een ononderbroken keten die teruggaat tot de allereerste eucharistie. Chrysostomos merkt op dat niemand alleen zou durven te bidden voor het heil van de bisschop. Samen doen we het wel, omdat we de kracht van de samenkomst kennen.",
        "“Heer, ontferm U” is tegelijk dank en belijdenis. Wie om Gods ontferming vraagt, vraagt ook om zijn koninkrijk (Nicolaas Kabasilas)."
      ]
    }
  ]),
  stap("kleine-intocht", 5, "De antifonen en de kleine intocht", "De antifonen en de kleine intocht: psalmen, en het evangelieboek wordt binnengedragen", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "De gemeente zingt een reeks psalmen, de antifonen. Daarna geeft de priester het evangelieboek aan de diaken. Voorafgegaan door een kaars trekt de processie vanuit het altaar naar de koninklijke deuren. Dit heet de kleine intocht."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Volgens Chrysostomos levert geestelijke zang veel nut en heiliging op en kan ze het fundament zijn van het hele geestelijke leven. De woorden zuiveren de ziel en de Heilige Geest komt direct binnen in wie zingt.",
        "In de orthodoxe kerk gebruikt men geen muziekinstrumenten. De gelovigen worden zelf het instrument van het gebed.",
        "Het afwisselend zingen door twee koren gaat terug op Ignatius de Godbaarder. Hij zag in een visioen twee koren engelen die elkaar afwisselden in de lof op de Drie-eenheid. In veel parochies gebeurt dat tegenwoordig niet meer.",
        "De kaars staat voor Johannes de Voorloper, die de weg voor Christus bereidde. De intocht zelf verbeeldt de komst van de Zoon van God in de wereld."
      ]
    }
  ]),
  stap("lezingen", 6, "De lezingen en het evangelie", "De lezingen en het evangelie", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "Na de kleine intocht klinken hymnen voor de heilige van de dag en daarna de Trisagion: “Heilige God, Heilige Sterke, Heilige Onsterfelijke, ontferm U over ons.” Dan volgen de lezingen: het prokeimenon (een korte psalmzang), de epistel (een lezing uit de apostolische brieven), het Alleluia en tot slot het evangelie."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Volgens Germanus zingen we driemaal “heilig” omdat dit voor elk van de drie personen van de ene God geldt. Elk van hen is heilig, sterk en onsterfelijk.",
        "Het prokeimenon staat voor de openbaring van goddelijke mysteries aan de profeten en hun voorzegging van de komst van Christus.",
        "Het Alleluia is de blijdschap van het volk, dat het evangelie gaat horen. Chrysostomos zegt dat echte vreugde pas met Christus in de wereld kwam. Wie voor zijn komst blij was, had er al iets van mogen weten. Zo verheugde Abraham zich dat hij Christus’ dag zou zien (Johannes 8:56).",
        "Bij de lezing van het evangelie wordt het boek zo gehouden dat het gezicht van de diaken erachter schuilgaat. Dat is het gezicht van Christus, en de diaken spreekt dicht bij het boek, zodat de gelovigen Christus’ stem horen. Zo leggen de liturgische commentaren het uit."
      ]
    }
  ]),
  stap("grote-intocht", 7, "De grote intocht", "De grote intocht: de gaven gaan in processie naar de heilige tafel", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "Na het evangelie verlaat de priester zijn zetel achter de heilige tafel. In de oude kerk werden nu de catechumenen weggestuurd: wie zich nog op de doop voorbereidde en het mysterie nog niet mocht zien. Het koor zingt de cherubijnenhymne. De priester vraagt de gelovigen om vergeving en draagt de gaven in processie van de offertafel naar de heilige tafel. Daarna sluiten de koninklijke deuren."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Maximus de Belijder ziet in het afdalen van de bisschop van zijn troon het einde van de wereld: eerst wordt het evangelie van het Koninkrijk in de hele wereld gepredikt, dan komt het einde (Mattheüs 24:14).",
        "De cherubijnenhymne roept ons op alle aardse zorgen opzij te leggen, want wij beelden mystiek de cherubijnen uit. Volgens Chrysostomos kan wie de kleine beslommeringen van het dagelijks leven niet leert negeren, zich niet verwonderen over hemelse dingen. Laat niemand de kerk binnengaan met de zorgen en angsten van elke dag. Laat ze bij de deur achter, want we treden een hemels huis binnen, een plek vol licht.",
        "Het overbrengen van de gaven staat voor de intocht van de Heer in Jeruzalem, vanuit Bethanië. De priester is dan als het veulen waarop nog nooit iemand had gezeten en dat nu de Koning der heerlijkheid mag dragen.",
        "Het neerleggen van de gaven op de heilige tafel herinnert aan Jozef van Arimathea en Nicodemus, die Christus’ lichaam begroeven."
      ]
    }
  ]),
  stap("anafora", 8, "De anafora: de grote dankzegging", "De anafora: de grote dankzegging", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "De diaken roept de gemeente op om aandachtig te zijn: nu begint het heiligste deel van de dienst, de anafora. De priester roept op de Heer te danken. Daarna zingt men de hymne “Heilig, heilig, heilig”."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Eucharistie betekent letterlijk “dankzegging”. De mysteries die we vieren, herinneren aan Gods vele weldaden en laten zien hoe hij de wereld leidt. Ze brengen ons ertoe God te danken voor de hele wereld: voor wat was, wat is en wat komt.",
        "Volgens Chrysostomos maakt die dankzegging ons los van de aarde, brengt ze ons naar de hemel en maakt ze van mensen engelen.",
        "De hymne “Heilig, heilig, heilig” verbindt twee liederen: het lied dat de profeet Jesaja hoorde toen hij werd geroepen (Jesaja 6) en de begroeting van Christus bij zijn intocht in Jeruzalem (“Hosanna”). Engelen en mensen verheerlijken God samen. Op het einde der tijden zullen alle volken volgens Chrysostomos met één stem zingen."
      ]
    }
  ]),
  stap("mysterie", 9, "Het mysterie: de woorden van Christus en de epiklese", "Het mysterie: Christus’ woorden en de aanroeping van de Heilige Geest", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "De priester spreekt de woorden uit die Christus bij het Laatste Avondmaal sprak over het brood en de wijn: dat dit zijn lichaam is, en dat dit zijn bloed is van het nieuwe verbond, vergoten tot vergeving van zonden. Daarna roept hij de Heilige Geest aan. Dat heet de epiklese. De Geest verandert het brood en de wijn in het lichaam en bloed van onze Heer en Heiland Jezus Christus."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Chrysostomos zegt dat het Laatste Avondmaal en de liturgie niet van elkaar verschillen. Dezelfde Christus die toen het mysterie volbracht, volbrengt het nu, aan dezelfde tafel.",
        "Dit is het werk van de Heilige Geest. Hij is niet één keer neergedaald om ons daarna te verlaten, maar is en blijft bij ons. Hij voltrekt de mysteries door de hand en de tong van de priester."
      ]
    }
  ]),
  stap("communie", 10, "De communie en het slot", "De communie en het slot", [
    {
      "heading": "Wat er gebeurt",
      "paragraphs": [
        "De gelovigen naderen de kelk met de armen gekruist voor de borst. Ze ontvangen het gewijde brood en de wijn, het lichaam en bloed van Christus."
      ]
    },
    {
      "heading": "Wat het betekent",
      "items": [
        "Johannes van Damascus spoort aan te naderen met brandend verlangen, de handen kruislings, om het lichaam van de gekruisigde Heer te ontvangen. Het vuur van onze liefde wordt dan aangestoken door het goddelijke vuur. Dat verbrandt onze zonden en verlicht onze harten. Wie hieraan deelneemt, vat zelf vuur en wordt “vergoddelijkt”: de orthodoxe kerk spreekt van theosis, het deelkrijgen aan Gods leven.",
        "Chrysostomos vraagt ons met vrees en beven te naderen, met een zuiver geweten, na vasten en gebed, en zonder lawaai. Waarom zou je haast hebben, alsof je werk wacht? Het is het teken van een hart van steen als je op dat moment denkt dat je op aarde staat in plaats van in een koor van engelen.",
        "De liturgie neemt een hoge plaats in in het hart van de orthodoxe christen. Uitleg kan helpen de grootsheid van de dienst te zien, maar niets vervangt de eigen ervaring van de genade en liefde van Jezus Christus."
      ]
    }
  ]),
];

/** Alinea onder "De dienst in één oogopslag": de indeling van de dienst (boven de groepen) */
export const LITURGIE_DIENST_INDELING = "Na de voorbereiding (nummer 2 en 3) valt de dienst in twee delen. Het eerste deel, tot en met het evangelie, is de dienst van het Woord. Vanaf de grote intocht volgt de dienst van de Eucharistie, waarin brood en wijn worden aangeboden, gewijd en ontvangen.";

// Stap 1 (de oorsprong) staat los, vóór de groepen; de voorbereiding is nummer 2 en 3 (zie de alinea hierboven)
export const GROEPEN: { titel: string; stappen: StapId[] }[] = [
  { titel: 'De voorbereiding', stappen: ['voorbereiding', 'proskomidie'] },
  { titel: 'De dienst van het Woord', stappen: ['grote-litanie', 'kleine-intocht', 'lezingen'] },
  { titel: 'De dienst van de Eucharistie', stappen: ['grote-intocht', 'anafora', 'mysterie', 'communie'] },
];

export const LITURGIE_BRON: string[] = ["Deze tekst is gebaseerd op de video “Fountain of Immortality – Meditation on the Orthodox Divine Liturgy” (2014), geproduceerd door het Media Bureau van het Oost-Amerikaanse Bisdom van de Russisch-Orthodoxe Kerk Buiten Rusland, in samenwerking met het Orthodox Seminarie St. Tikhon. Auteur en producent: lezer Alexander Koranda. Redacteur: lezer Peter S. Lukianov. Verteller: John D. Sutko.", "De details van de dienst kunnen per jurisdictie en parochie verschillen."];

export const stapVan = (id: string) => STAPPEN.find((s) => s.id === id);

/** Fouten in de gegevens; een lege lijst is in orde */
export function controleerLiturgie(): string[] {
  const fouten: string[] = [];
  const ids = new Set<string>();
  for (const s of STAPPEN) {
    if (ids.has(s.id)) fouten.push(`${s.id}: dubbel`);
    ids.add(s.id);
    if (!s.titel.trim() || !s.kort.trim()) fouten.push(`${s.id}: titel of kort ontbreekt`);
    if (!s.inhoud.sections?.some((x) => x.paragraphs?.some((p) => p.trim()) || x.items?.some((p) => p.trim()))) fouten.push(`${s.id}: geen tekst`);
  }
  for (const g of GROEPEN) for (const id of g.stappen) if (!ids.has(id)) fouten.push(`groep ${g.titel}: ${id} bestaat niet`);
  return fouten;
}
