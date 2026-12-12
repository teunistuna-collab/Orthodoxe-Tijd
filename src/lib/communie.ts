// Communie en biecht (#communie; spec docs/superpowers/specs/2026-12-08-communie-biecht-design.md). Alle teksten levert de
// gebruiker aan en worden letterlijk overgenomen; zolang een onderdeel geen delen heeft, wordt het niet getoond. Oosters
// Orthodox. Zonder React of browser, zodat scripts/communie.check.ts het los kan lezen.

export type Kant = 'communie' | 'biecht';
export type OnderdeelId = 'voor' | 'na' | 'geweten' | 'biecht-gebed';
export interface Deel {
  titel: string;
  tekst: string;
  /** Onderregel in de lijst: de beginregel van een psalm, letterlijk uit de tekst */
  onder?: string;
  /** Psalm: het aantal alinea's aan het begin dat opschrift is (gedempt cursief); de versnummers komen in de kantlijn */
  opschrift?: number;
}
export interface Onderdeel {
  id: OnderdeelId;
  kant: Kant;
  titel: string;
  wanneer: string;
  /** false voor het gewetensonderzoek: alleen lezen, geen "Bid stap voor stap" */
  bidbaar: boolean;
  /** Elk gebed of elke ode is één deel (één stap); leeg = nog niet aangeleverd */
  delen: Deel[];
}

export const KANTEN: Kant[] = ['communie', 'biecht'];
export const KANT_TITEL: Record<Kant, string> = { communie: 'Communie', biecht: 'Biecht' };

/** De uitleg per kant, in alinea's; aangeleverd door de gebruiker */
export const UITLEG: Record<Kant, string[]> = { communie: [], biecht: [] };

/** De bron van de teksten, zodra de gebruiker die noemt */
export const BRON: string | null = null;

export const ONDERDELEN: Onderdeel[] = [
  {
    id: 'voor',
    kant: 'communie',
    titel: 'Gebeden vóór de communie',
    wanneer: 'De avond vóór en de ochtend van de communie',
    // Voorlopig alleen lezen, zonder "Bid stap voor stap" (12-12-2026, op verzoek)
    bidbaar: false,
    // Aangeleverd door de gebruiker op 12-12-2026, letterlijk (psalmen in de nummering van de Septuagint)
    delen: [
      {
        titel: 'Communiegebed',
        tekst: `Ik geloof, Heer, en belijd dat Gij waarlijk de Christus zijt, de Zoon van de levende God, in de wereld gekomen om zondaars, van wie ik de eerste ben, te verlossen.

Ook geloof ik, dat Dit Uw heilig Lichaam is, en Dat Uw kostbaar Bloed. Daarom bid ik U: ontferm U over mij, en vergeef mij al mijn zonden, die ik vrijwillig en onvrijwillig, in woord en daad, bewust en onbewust heb begaan, en maak mij waardig om zonder veroordeling aan Uw alheilige Mysteriën deel te nemen tot vergeving van zonden en tot eeuwig leven. Amen.

Zoon van God, neem mij heden aan als deelgenoot van Uw mystiek Avondmaal: want aan Uw vijanden zal ik dit geheim zeker niet verraden, en U ook geen kus geven zoals Judas, maar zoals de rover belijd ik mijn geloof in U: gedenk mij, Heer, in Uw Koninkrijk.

Heer, moge het deelnemen aan Uw heilige Mysteriën mij niet worden tot een oordeel of veroordeling, maar tot genezing van mijn ziel en van mijn lichaam. Amen.`,
      },
      {
        titel: 'Psalm 22',
        onder: 'De Heer is mijn herder',
        opschrift: 1,
        tekst: `Een psalm van David.

1 De Heer is mijn herder, het ontbreekt mij aan niets.

2 Hij laat mij verblijven in groene weiden,
aan een kalm water zorgt Hij voor mij,

3 Hij verkwikt mijn ziel.
Hij voert mij over paden van rechtvaardigheid
omwille van zijn naam.

4 Al loop ik midden in de schaduw van de dood,
ik vrees het kwaad niet.
Want U bent met mij,
uw stok en uw staf,
zij geven mij moed.

5 U bereidt voor mij een maaltijd
voor de ogen van mijn verdrukkers.
U zalft mijn hoofd met olie,
uw beker benevelt mij als de krachtigste wijn.

6 Uw barmhartigheid zal mij volgen
al de dagen van mijn leven.
Ja, ik zal wonen in het huis van de Heer
tot in lengte van dagen.`,
      },
      {
        titel: 'Psalm 23',
        onder: 'Van de Heer is de aarde',
        opschrift: 1,
        tekst: `Een psalm van David.
Op de eerste dag van de week.

1 Van de Heer is de aarde met al haar overvloed,
de wereld met allen die daar wonen.

2 Hij heeft haar op de zeeën gegrondvest
en haar verankerd op de rivieren.

3 Wie zal de berg van de Heer bestijgen,
wie zal staan op zijn heilige plaats?

4 Hij die onschuldige handen heeft en een zuiver hart,
die zijn leven niet nutteloos heeft doorgebracht
noch een valse verklaring over zijn naaste heeft afgelegd.

5 Hij zal zegen ontvangen van de Heer
en barmhartigheid van God, zijn redder.

6 Dit is het geslacht van hen die Hem zoeken,
die het aangezicht zoeken van de God van Jakob. diapsalma

7 Haal omhoog die poorten, jullie heersers.
Hoog omhoog, eeuwige poorten,
en de koning der glorie zal binnentreden.

8 Wie is deze koning vol glorie?
De Heer, krachtig en machtig,
de Heer, machtig in de strijd.

9 Haal omhoog die poorten, jullie heersers.
Hoog omhoog, eeuwige poorten,
en de koning der glorie zal binnentreden.

10 Wie is deze koning vol glorie?
De Heer der machten;
Hij is de koning der glorie.`,
      },
    ],
  },
  {
    id: 'na',
    kant: 'communie',
    titel: 'Dankgebeden na de communie',
    wanneer: 'Na de communie',
    // Voorlopig alleen lezen, net als de gebeden vóór de communie (12-12-2026)
    bidbaar: false,
    // Aangeleverd door de gebruiker op 12-12-2026, letterlijk
    delen: [
      {
        titel: 'Psalm 33',
        onder: 'Ik wil de Heer immer en altijd zegenen',
        opschrift: 1,
        tekst: `1 Van David, toen hij zijn gelaat voor Abimelech veranderde, en deze hem wegstuurde, en hij ontkwam.

2 Ik wil de Heer immer en altijd zegenen,
mijn mond is voortdurend vol van zijn lof.

3 Mijn ziel prijst zich gelukkig in de Heer.
Laat de zachtmoedigen het horen en blij zijn.

4 Verheerlijk de Heer met mij
en laten we samen zijn naam verheffen.

5 Vurig zocht ik de Heer, en Hij verhoorde mij;
Hij bevrijdde mij uit al mijn verdrukkingen.

6 Kom dichter bij Hem en word verlicht;
je gezicht zal van schaamte niet blozen.

7 Deze arme riep het uit, en de Heer hoorde hem
en Hij redde hem uit al zijn verdrukkingen.

8 De engel van de Heer waakt
over wie Hem vrezen en hij redt hen.

9 Proef en zie dat de Heer goed is.
Zalig de mens die op Hem hoopt.

10 Vrees de Heer, al zijn heiligen,
want wie Hem vreest, ontbreekt het aan niets.

11 Rijken werden arm en leden honger,
maar wie de Heer zoeken,
zullen niets tekortkomen van het goede. diapsalma

12 Kom, kinderen, luister naar mij,
ik zal jullie ontzag voor de Heer onderwijzen.

13 Wie is de mens die het leven liefheeft
en ervan houdt goede dagen te zien?

14 Weerhoud je tong van het kwaad
en je lippen van bedrog.

15 Keer je af van het kwade en doe goed.
Zoek vrede en jaag die na.

16 De ogen van de Heer zijn op de rechtvaardigen gericht
en zijn oren luisteren naar hun smeekbede.

17 Het aangezicht van de Heer keert zich tegen wie kwaad doen,
om de herinnering aan hen van de aardbodem weg te vagen.

18 De rechtvaardigen riepen het uit, en de Heer luisterde naar hen.
Hij verloste hen van al hun kwellingen.

19 De Heer is dicht bij wie een vermorzeld hart heeft;
wie nederig van geest is, redt Hij.

20 Talrijk zijn de verdrukkingen van de rechtvaardigen,
maar de Heer bevrijdt hen daar volledig uit.

21 De Heer beschermt al hun botten;
niet één ervan zal worden gebroken.

22 Schrijnend is de dood van zondaars;
wie een rechtvaardige haat, begaat een misstap.

23 De Heer verlost de zielen van zijn dienaren;
allen die op Hem hopen, blijven van misstappen vrij.`,
      },
    ],
  },
  { id: 'geweten', kant: 'biecht', titel: 'Gewetensonderzoek', wanneer: 'Ter voorbereiding op de biecht', bidbaar: false, delen: [] },
  { id: 'biecht-gebed', kant: 'biecht', titel: 'Gebed vóór de biecht', wanneer: 'Vóór de biecht', bidbaar: true, delen: [] },
];

export const zichtbaar = (kant?: Kant, onderdelen: Onderdeel[] = ONDERDELEN) =>
  onderdelen.filter((o) => o.delen.length > 0 && (!kant || o.kant === kant));

export const heeftInhoud = (onderdelen: Onderdeel[] = ONDERDELEN, uitleg: Record<Kant, string[]> = UITLEG) =>
  zichtbaar(undefined, onderdelen).length > 0 || KANTEN.some((k) => uitleg[k].length > 0);

/** Alles tussen haakjes is een aanwijzing ("(3x)", "(buiging)"): klein en rood, niet hardop. Geen teken gaat verloren. */
export function splitsRubrieken(regel: string): { tekst: string; rubriek: boolean }[] {
  return regel
    .split(/(\([^()]*\))/)
    .filter((d) => d !== '')
    .map((d) => ({ tekst: d, rubriek: /^\([^()]*\)$/.test(d) }));
}

/** Tekst in alinea's (gescheiden door een lege regel), elk een lijst regels; \r\n telt als \n */
export const alineas = (tekst: string): string[][] =>
  tekst
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((a) => a.split('\n').filter((r) => r.trim() !== ''))
    .filter((a) => a.length > 0);

/** #communie/<id> (leesvenster) of #communie/<id>/bid/<n> (stap n). Onbekend of zonder tekst: null; een stap die niet
 *  bestaat of een onderdeel dat niet bidbaar is: het leesvenster. */
export function leesAdres(
  hash: string,
  onderdelen: Onderdeel[] = ONDERDELEN,
): { onderdeel: Onderdeel; stap: number | null; deel?: number } | null {
  const m = hash.match(/^#communie\/([a-z-]+)(?:\/bid\/(\d+)|\/(\d+))?$/);
  if (!m) return null;
  const onderdeel = zichtbaar(undefined, onderdelen).find((o) => o.id === m[1]);
  if (!onderdeel) return null;
  const n = m[2] ? Number(m[2]) : null;
  const stap = n !== null && onderdeel.bidbaar && n >= 1 && n <= onderdeel.delen.length ? n : null;
  // #communie/<id>/<n>: alleen deel n (gebed of psalm) in het leesvenster (12-12-2026)
  const d = m[3] ? Number(m[3]) : 0;
  return d >= 1 && d <= onderdeel.delen.length ? { onderdeel, stap, deel: d - 1 } : { onderdeel, stap };
}

/** Vormfouten in de gegevens (voor de check): dubbele id, lege titel of wanneer, deel zonder titel of tekst */
export function fouten(onderdelen: Onderdeel[] = ONDERDELEN): string[] {
  const uit: string[] = [];
  const gezien = new Set<string>();
  for (const o of onderdelen) {
    if (gezien.has(o.id)) uit.push(`${o.id}: dubbele id`);
    gezien.add(o.id);
    if (!o.titel.trim()) uit.push(`${o.id}: zonder titel`);
    if (!o.wanneer.trim()) uit.push(`${o.id}: zonder wanneer`);
    o.delen.forEach((d, i) => {
      if (!d.titel.trim()) uit.push(`${o.id}: deel ${i + 1} zonder titel`);
      if (!d.tekst.trim()) uit.push(`${o.id}: deel ${i + 1} zonder tekst`);
      if (d.onder && !d.tekst.includes(d.onder)) uit.push(`${o.id}: deel ${i + 1}: onderregel staat niet in de tekst`);
    });
  }
  return uit;
}

/** De kanten met tekst (uitleg of een zichtbaar onderdeel); zolang Biecht leeg is alleen Communie */
export const kantenMetTekst = () => KANTEN.filter((k) => UITLEG[k].length > 0 || zichtbaar(k).length > 0);
/** Titel van de pagina en van de ingangen: "Communie en biecht", of alleen de kant met tekst (12-12-2026) */
export const communieTitel = () => {
  const k = kantenMetTekst();
  return k.length === 1 ? KANT_TITEL[k[0]] : 'Communie en biecht';
};
