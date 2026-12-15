import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BookOpen, ChevronRight, Search, Star } from 'lucide-react';
import { useApp } from '../lib/context';
import { usePaginaOpen } from '../lib/paginaOpen';
import { usePijlgebed } from '../lib/pijlgebed';
import { KruisTeken, VastenSymbool } from './ui';
import { OPEN_DIENST_EVENT, OPEN_POPUP_EVENT, type OpenPopupDetail } from '../lib/events';
import { addDays, kerkRegel, dagInfo, formatDag, hoofdletter, parseYmd, ymd } from '../lib/kalender';
import { slugVan } from '../lib/etmaal';
import { useDienstNu, useLiturgischeDatum } from '../lib/gebedstijden';
import { isPaascyclus, lezingSoort, roosterMelding, vertaalRef, type HtcLezingRef } from '../lib/htc';
import { heiligeTitel, zelfdeGedachtenis, type Resultaat } from '../lib/heiligenPopup';
import HeiligePopup from './HeiligePopup';
import { vastenGroep } from '../lib/vasten';
import { dagThema, feestIcoonVanDag, feestVoorDag } from '../lib/feestdagen';
import { LiturgicalPopup } from './CycleSections';
import { actieveCyclus } from '../lib/seizoen';
import { geboorteBannerTitel } from '../lib/geboortecyclus';
import Kaarsgloed from './Kaarsgloed';
import VandaagMobiel from './VandaagMobiel';
import { useMobiel } from '../lib/desktop';
import { onthoudGroep } from '../lib/navigatie';
import { aftellingVoor } from '../lib/aftellen';
import { naamdagenOp } from '../lib/onzeHeiligen';
import { useOnzeHeiligen } from '../lib/onzeHeiligenOpslag';
import { betekenisVoor } from '../lib/betekenisVanVandaag';
import { STATUS_TEKST, lezingTekst, psalterlezingen, type Psalterlezing } from '../lib/psalterlezing';
import { useGedachtenis } from '../lib/gedachtenisOpslag';
import { gedenkdagenOp, gedenkTitel } from '../lib/gedachtenis';
import { KORT, SAMENSTELLEN, momentVan, regelOnder } from '../lib/gebedsregel';
import { useGebedsregel } from '../lib/gebedsregelOpslag';
import './Vandaag.css';
import DonkerKnop from './DonkerKnop';

const WEEKDAG_SLEUTELS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

const WEEKTHEMAS: Record<number, { titel: string; uitleg: string }> = {
  0: { titel: 'De Verrijzenis van Christus', uitleg: 'De zondag is de Dag des Heren, een wekelijkse gedachtenis van de Verrijzenis.' },
  1: { titel: 'De heilige Engelen', uitleg: 'Maandag gedenkt de Kerk de hemelse, onlichamelijke machten.' },
  2: { titel: 'De heilige Johannes de Voorloper', uitleg: 'Dinsdag staat in het teken van de Voorloper en de profetische voorbereiding.' },
  3: { titel: 'Het heilig Kruis', uitleg: 'Woensdag gedenkt het verraad van Christus en richt ons op het Kruis.' },
  4: { titel: 'De heilige apostelen en de heilige Nicolaas', uitleg: 'Donderdag gedenkt de Kerk de heilige apostelen en de heilige Nicolaas van Myra: verkondiging, herderschap en trouw aan Christus.' },
  5: { titel: 'Het lijden en Kruis van Christus', uitleg: 'Vrijdag gedenkt de Kruisiging en het vrijwillige lijden van de Heer.' },
  6: { titel: 'Alle heiligen en de ontslapenen', uitleg: 'Zaterdag is verbonden met rust, de ontslapenen en de verwachting van de Verrijzenis.' },
};

const BEELD = '/images/vandaag';

// De kop op mobiel: altijd "Christus Pantocrator in kaarslicht" (public/images/vandaag, aangeleverd en alleen verkleind).
// Op feestdagen en in de feesttijd komt het feesticoon klein en klikbaar in de kop (FeestIcoonKnop), niet als banner.
const FOTO_KOP = { naam: 'kaarslicht', srcSet: '/images/vandaag/christus-kaarslicht-800.webp 800w, /images/vandaag/christus-kaarslicht-1086.webp 1086w', breedte: 1086, hoogte: 1003 };

export default function Vandaag() {
  const open = usePaginaOpen('vandaag');
  const { mode, vandaag, vandaagYmd, rooster, vraagRooster, heiligen, openDag, openLezing, openDagLezingen, openDagHeiligen, openDagPascha, openZoeken } = useApp();
  const pijlgebed = usePijlgebed();
  const uurMoment = useDienstNu(); // volgens de eigen gebedstijden (lib/gebedstijden.ts)

  const dag = useMemo(() => dagInfo(vandaag, mode, vandaagYmd), [vandaag, mode, vandaagYmd]);
  // De liturgische dag (spec gebedstijden-avondwissel): vanaf de vespers de volgende dag voor de feesten, heiligen,
  // lezingen en de toon; de datum bovenaan en het vasten blijven bij de gewone dag.
  const litDatum = useLiturgischeDatum();
  const kerkDag = useMemo(() => (ymd(litDatum) === dag.ymd ? dag : dagInfo(litDatum, mode, vandaagYmd)), [litDatum, dag, mode, vandaagYmd]);
  const kerkLabel = kerkDag === dag ? null : `Vanaf de vespers: ${kerkDag.weekdagNaam} ${formatDag(kerkDag.civil)}`;
  useEffect(() => vraagRooster(kerkDag.ymd), [kerkDag.ymd, vraagRooster]);
  const weekthema = WEEKTHEMAS[dag.weekdag];
  // Op Vandaag alleen de lezingen van de paschacyclus; alle lezingen van de dag staan achter "Lezingen van vandaag".
  const lezingen = rooster?.[kerkDag.ymd]?.filter(isPaascyclus);
  const hoofdFeest = kerkDag.feesten[0];
  // De eerste echte heilige van de dag (geen voorfeest, "Zaterdag vóór …" of icoon) die niet al het feest van de dag is.
  const heilige = heiligen?.HEILIGEN[kerkDag.kerkKey]?.find((h) => h.type === 'saint' && !(hoofdFeest && zelfdeGedachtenis(h.naam, hoofdFeest.naam)));
  // Feestdagen (lib/feestdagen.ts): tijdens Pascha en de Geboorte van Christus vervangt het feesticoon het Christusicoon
  // in de kop, met de begroeting en een feestlink eronder. Bij een dagwisseling of andere kalenderkeuze opnieuw bepaald.
  const feest = useMemo(() => feestVoorDag(vandaag, mode), [vandaag, mode]);
  // Dagthema (lib/feestdagen.ts): op een belangrijke dag het beeld en de naam in de kop (mobiel), de sfeer van de
  // periode en "Vandaag in de cyclus"
  const thema = useMemo(() => dagThema(vandaag, mode), [vandaag, mode]);
  // Onze heiligen: "Naamdag van Sofia" onder de kaart Feesten & heiligen (zonder voor wie: de naam van de heilige), ook
  // morgen en overmorgen al als vooraankondiging (10-12-2026). Een tik opent het leesvenster van de heilige; een zelf
  // ingevulde heilige (of een die niet meer in de bron staat) opent Heiligen, waar Onze heiligen bovenaan staat.
  const onze = useOnzeHeiligen();
  const [leesOnze, setLeesOnze] = useState<Resultaat | null>(null);
  const naamdagen = useMemo(() => {
    const uit: { tekst: string; open: () => void }[] = [];
    ['', 'Morgen: ', 'Overmorgen: '].forEach((voor, i) =>
      naamdagenOp(onze, addDays(litDatum, i), mode).forEach((n) => {
        const wie = n.voor ? `naamdag van ${n.voor}` : `naamdag: ${heiligeTitel(n.heilige)}`;
        const tekst = voor ? voor + wie : hoofdletter(wie);
        if (uit.some((x) => x.tekst === tekst)) return;
        const r = n.bron ? heiligen?.ALLE_HEILIGEN.find((h) => h.id === n.bron) : undefined;
        uit.push({ tekst, open: () => (r ? setLeesOnze({ ...r, bron: r.nl ? 'nl' : 'hj' } as Resultaat) : (window.location.hash = '#heiligen')) });
      }),
    );
    return uit;
  }, [onze, litDatum, mode, heiligen, setLeesOnze]);
  const fotoKop = FOTO_KOP;
  // Het feest van vandaag als klein icoon in de kop; een tik opent het tropaar (of de korte betekenis)
  const feestIcoon = useMemo(() => feestIcoonVanDag(litDatum, mode), [litDatum, mode]);
  const [tropaarOpen, setTropaarOpen] = useState(false);
  const feestIcoonKnop = feestIcoon && (
    <button type="button" className="vg-feest-icoon" onClick={() => setTropaarOpen(true)} aria-haspopup="dialog" aria-label={`${feestIcoon.naam}: ${feestIcoon.troparion ? 'lees het tropaar' : 'over deze dag'}`}>
      <img src={feestIcoon.beeld} alt="" width={52} height={66} decoding="async" />
      <span aria-hidden="true">{feestIcoon.troparion ? 'Tropaar' : 'Over de dag'}</span>
    </button>
  );
  const feestNaam = feest?.id === 'pascha' ? 'De Verrijzenis van onze Heer' : 'De Geboorte van onze Heer Jezus Christus';
  const openPopup = (detail: OpenPopupDetail) => window.dispatchEvent(new CustomEvent<OpenPopupDetail>(OPEN_POPUP_EVENT, { detail }));
  const openDienst = () => window.dispatchEvent(new CustomEvent(OPEN_DIENST_EVENT, { detail: uurMoment.title }));
  // Kernvers van de dienst, zoals in de Etmaal-cyclus ("Psalm Kernvers: 50:12" → "Psalm 50:12").
  const kernversRef = uurMoment.kernvers.reference.replace('Psalm Kernvers:', 'Psalm');
  // De kerkelijke datum met hetzelfde label als op Kalender (lib/kalender.ts kerkRegel)
  const kerkDatumTekst = kerkRegel(dag.civil, mode);
  const heiligenRegel = heilige ? heiligeTitel(heilige.naam) : heiligen ? 'Bekijk de heiligen van vandaag' : 'Heiligen worden geladen…';
  const aantalHeiligen = heiligen?.HEILIGEN[kerkDag.kerkKey]?.filter((h) => h.type === 'saint').length ?? 0;
  const feestLabel = hoofdFeest && (hoofdFeest.groot || hoofdFeest.soort === 'pascha' || (hoofdFeest.rang ?? 0) >= 4) ? 'Feest van vandaag' : 'Gedachtenis van vandaag';
  const groep = vastenGroep(dag.vasten.niveau);
  const betekenis = useMemo(() => actieveCyclus(dag.civil, mode) !== null, [dag, mode]);
  const seizoenTitel = useMemo(() => (actieveCyclus(dag.civil, mode) === 'geboorte' ? geboorteBannerTitel(dag.civil, mode) : null), [dag, mode]);
  // Mobiel (mock-up vandaag): kaarten onder de kop (VandaagMobiel.tsx), met dezelfde gegevens en vensters.
  const mobiel = useMobiel();
  const cyclusNu = actieveCyclus(dag.civil, mode);
  const aftelling = useMemo(() => aftellingVoor(vandaag, mode), [vandaag, mode]);
  const alleLezingen = rooster?.[kerkDag.ymd];
  // Tropaar van de dag (10-12-2026): de hymne uit De betekenis van vandaag (feest, Paastijd, Geboorte en Theofanie), anders
  // het tropaar van het feesticoon. Alleen bestaande teksten; op een gewone dag zonder tropaar geen kaart.
  const tropaar = useMemo(() => {
    const h = betekenisVoor(kerkDag, mode)?.hymne;
    if (h) return { soort: h.soort ?? 'Tropaar', tekst: h.tekst };
    return feestIcoon?.troparion ? { soort: `Tropaar · ${feestIcoon.naam}`, tekst: feestIcoon.troparion } : null;
  }, [kerkDag, mode, feestIcoon]);
  // Psalter vandaag: de kathisma's van de Metten en de Vespers (lib/psalterlezing.ts); een tik opent het eerste kathisma
  const psalter = useMemo(() => {
    const p = psalterlezingen(dag.ymd, mode);
    const tekst = (r: Psalterlezing) => (r.lezingen.length ? lezingTekst(r.lezingen).replace(/, kathisma /g, ', ') : r.status === 'geen' ? 'geen kathisma' : (STATUS_TEKST[r.status] ?? ''));
    const eerste = [...p.metten.lezingen, ...p.vespers.lezingen].flatMap((l) => (l.soort === 'keuze' ? l.opties : [l])).find((l) => l.soort === 'kathisma' || l.soort === 'deel');
    return { metten: tekst(p.metten), vespers: tekst(p.vespers), href: eerste && 'nr' in eerste ? `#psalmen/kathisma/${eerste.nr}?datum=${dag.ymd}` : '#psalmen' };
  }, [dag.ymd, mode]);
  const namen = useGedachtenis();
  // Gedachtenis: de namen zelf, op zaterdag (dag van de ontslapenen) de ontslapenen voorop
  const zaterdag = dag.weekdag === 6;
  // Gedenkdagen van ontslapenen (spec 2026-12-15-gedenkdagen): 3e, 9e, 40e dag, jaardag en zielenzaterdag
  const gedenk = gedenkTitel(gedenkdagenOp(parseYmd(dag.ymd), namen));
  // Eigen gebedsregel (spec 2026-12-15-gebedsregel): de ochtend- of avondregel als uitnodiging, alleen als die er is en de
  // gebeden beschikbaar zijn (lokaal altijd)
  const gebedsregel = useGebedsregel();
  const moment = momentVan(new Date().getHours());
  // Zolang er niets samen te stellen valt, staat hier de korte regel van de H. Serafim
  const regel = !SAMENSTELLEN
    ? { href: '#gebedsregel/kort', titel: 'Korte regel van de H. Serafim', onder: regelOnder(KORT) }
    : gebedsregel[moment].length
      ? { href: `#gebedsregel/${moment}`, titel: `Je ${moment}gebed`, onder: regelOnder(gebedsregel[moment]) }
      : null;
  const gedachtenis = { namen: [...namen].sort((a, b) => Number((a.lijst === 'ontslapenen') !== zaterdag) - Number((b.lijst === 'ontslapenen') !== zaterdag)).map((n) => n.naam), zaterdag, gedenk };
  const mobielKaarten = (
    <VandaagMobiel
      cyclus={thema?.cyclus ?? null}
      dag={dag}
      kerkDag={kerkDag}
      kerkLabel={kerkLabel}
      pijlgebed={pijlgebed}
      uur={{
        titel: uurMoment.title,
        // Direct naar de gebedsweg van dit uur (ook bij openen in een nieuw tabblad)
        href: `#etmaal/${slugVan(uurMoment)}/bid`,
        onder: uurMoment.hoofdgedachtenis,
        kernvers: uurMoment.kernvers.verses.join(' '),
        // Het gebedsuur hoort bij Bidden: de onderbalk markeert dan Bidden (Etmaal volgt de laatst bezochte groep)
        open: () => {
          onthoudGroep('bidden');
          openDienst();
        },
      }}
      vasten={{ groep, open: () => openPopup({ pagina: 'vasten', sleutel: dag.ymd }) }}
      feest={{
        ...(hoofdFeest
          ? { label: 'Feesten & heiligen', naam: hoofdFeest.naam, meer: 0, open: () => openDag(kerkDag.ymd) }
          : { label: 'Feesten & heiligen', naam: heiligenRegel, meer: heilige ? aantalHeiligen - 1 : 0, open: () => openDagHeiligen(kerkDag.ymd) }),
        naamdagen,
      }}
      lezingen={{ lijst: lezingen?.length ? lezingen : alleLezingen, geladen: !!rooster, open: () => openDagLezingen(kerkDag.ymd), lees: (l) => openLezing({ ref: l.ref, tag: l.tag, julianKey: kerkDag.julianKey, civil: kerkDag.civil }) }}
      ritme={cyclusNu === 'pascha' ? { href: '#pascha', onClick: () => openDagPascha(dag.ymd) } : { href: cyclusNu === 'geboorte' ? '#geboorte' : '#jaar' }}
      aftelling={aftelling}
      tropaar={tropaar}
      weekthema={`${hoofdletter(kerkDag.weekdagNaam)} · ${WEEKTHEMAS[kerkDag.weekdag].titel}`}
      psalter={psalter}
      gedachtenis={gedachtenis}
      regel={regel}
    />
  );
  const lezingRij = (l: HtcLezingRef, i: number) => {
    const ref = vertaalRef(l.ref);
    const soort = lezingSoort(ref);
    return (
      <li key={`${l.ref}-${i}`}>
        <button type="button" className="vg-rij" onClick={() => openLezing({ ref: l.ref, tag: l.tag, julianKey: kerkDag.julianKey, civil: kerkDag.civil })}>
          <span className="sr-only">{soort === 'evangelie' ? 'Evangelie' : soort === 'oud' ? 'Oude Testament' : 'Apostel'}: </span>
          {ref}
          <ChevronRight aria-hidden="true" />
        </button>
      </li>
    );
  };

  return (
    <section id="vandaag" className={`vg${mobiel && thema?.toon ? ` is-${thema.toon}` : ''}`}>
      {/* A. Kerkelijke kop: nis met sterren, het Christusmedaillon en de datum (de kop van de pagina). De onderrand volgt de sierboog. */}
      {/* Mobiel: een aangeleverd beeld vult de kop ("Christus Pantocrator in kaarslicht"; in de Paastijd het icoon van de
          Verrijzenis); het medaillon of feesticoon blijft onzichtbaar op zijn plek, zodat de kop even hoog blijft. In de
          Kersttijd en op het web: de nis met het medaillon of feesticoon. */}
      <div className={`vg-kop${fotoKop ? ` vg-kop-foto vg-kop-${fotoKop.naam}` : ''}`}>
        <div className="vg-kop-achter" aria-hidden="true">
          <picture>
            {fotoKop && <source media="(max-width: 767.98px)" srcSet={fotoKop.srcSet} sizes="100vw" width={fotoKop.breedte} height={fotoKop.hoogte} />}
            <img src={`${BEELD}/kerk-header-800.webp`} srcSet={`${BEELD}/kerk-header-800.webp 800w, ${BEELD}/kerk-header-1536.webp 1536w`} sizes="(min-width: 960px) 960px, 100vw" alt="" width={1536} height={1024} fetchPriority={open ? 'high' : 'auto'} decoding="async" />
          </picture>
          <Kaarsgloed />
        </div>
        <div className="vg-balk">
          <a href="#vandaag" className="vg-merk">
            <img src="/images/ui/kruis.webp" alt="" width={218} height={256} />
            Orthodoxe Tijd
          </a>
          <span className="vg-balk-rechts">
            <DonkerKnop />
            <button type="button" onClick={openZoeken} className="vg-zoek" aria-label="Zoeken"><Search aria-hidden="true" /></button>
          </span>
        </div>
        {/* Feesticoon op de plek en in de maat van het Christusicoon: helemaal zichtbaar (contain), zonder filter */}
        <img className="vg-christus" src="/images/Christus-afbeelding.webp" alt="Christus" width={640} height={633} fetchPriority={open ? 'high' : 'auto'} decoding="async" />
        {/* Schermlezer: "Vandaag, zondag 6 december"; de zichtbare datum met de middenstip is voor het oog */}
        <h1 className="vg-datum"><span className="sr-only">{`Vandaag, ${dag.weekdagNaam} ${formatDag(dag.civil)}`}</span><time dateTime={dag.ymd} aria-hidden="true">{dag.weekdagNaam} · {formatDag(dag.civil)}</time></h1>
        {/* Mobiel, bij de oude kalender: de kerkelijke datum klein onder de burgerlijke */}
        {mobiel && <p className="vg-kop-kerkdatum">{kerkDatumTekst}</p>}
        {mobiel && <p className="sr-only">Ikoon van Christus Pantocrator in kaarslicht</p>}
        <img className="vg-sierboog" src={`${BEELD}/sierboog.svg`} alt="" aria-hidden="true" width={1000} height={140} />
      </div>

      <div className={`vg-papier${mobiel ? ' vm2-papier' : ''}`}>
        {/* Feesttijd: de begroeting en de link naar het feest, in de stijl van de andere rijen op Vandaag */}
        {/* Feestdag buiten de feesttijd (bijv. Kruisverheffing): het feesticoon klein bovenaan het perkament */}
        {!feest && feestIcoonKnop && <div className="vg-feest-icoon-los">{feestIcoonKnop}</div>}
        {feest && (
          <section className="vg-feest" aria-labelledby="vg-feest-kop">
            <h2 id="vg-feest-kop" className="vg-label">{feest.fase === 'dag' ? 'Vandaag vieren wij' : 'In deze feesttijd vieren wij'}</h2>
            <p className="vg-feest-groet">
              {feest.groet}
              <span>{feest.antwoord}</span>
            </p>
            {/* Het feesticoon klein onder de begroeting; een tik opent het tropaar */}
            {feestIcoonKnop}
            <div className="vg-lezingen vg-feest-rij">
              {feest.id === 'pascha' ? <span className="vg-boek vg-feest-symbool" aria-hidden="true"><KruisTeken /></span> : <Star className="vg-boek" aria-hidden="true" />}
              <div>
                {/* Pascha: naar de Paschapagina; Geboorte: het venster van het feest (Feesten) boven deze pagina */}
                {feest.id === 'pascha' ? (
                  <a className="vg-rij vg-rij-kop" href="#pascha">
                    <span>{feest.linkLabel}</span>
                    <ChevronRight aria-hidden="true" />
                  </a>
                ) : (
                  <Actie className="vg-rij vg-rij-kop" href="#feesten" onClick={() => openPopup({ pagina: 'feesten', sleutel: 'kerstmis' })}>
                    <span>{feest.linkLabel}</span>
                    <ChevronRight aria-hidden="true" />
                  </Actie>
                )}
                <p className="vg-feest-sub">{feestNaam}</p>
              </div>
            </div>
          </section>
        )}

        {/* Vier hoofdonderdelen met dezelfde sectiekop (.vg-sectiekop): Pijlgebed, Dit gebedsuur, Vasten & feesten,
            Lezingen van vandaag. Vanaf 1024 px twee kolommen (Vandaag.css): links het gebed, rechts de dag. De kleine
            gecentreerde regels (.vg-cyclusregel) zijn de naam van het gebedsuur en de week-, kerkelijke en paascyclus. */}
        {mobiel ? mobielKaarten : (
        <div className="vg-kolommen">
          <div className="vg-kol">
            {/* 1. Het pijlgebed: het eigen pijlgebed uit Instellingen, anders het standaardgebed; de tekst linkt naar Instellingen. */}
            <section className="vg-gebed" aria-labelledby="vg-gebed-kop">
              <h2 id="vg-gebed-kop" className="vg-label vg-sectiekop">Pijlgebed</h2>
              <a href="#instellingen" className="vg-gebed-tekst" title="Pijlgebed aanpassen in Instellingen">{pijlgebed}</a>
              <img className="vg-sierlijn" src={`${BEELD}/sierlijn.svg`} alt="" aria-hidden="true" width={480} height={40} />
            </section>

            {/* 2. Het gebedsuur van nu (lib/etmaal.ts): de naam klein en gecentreerd, het kernvers met zijn psalm. */}
            <section className="vg-uur" aria-labelledby="vg-uur-kop">
              <h2 id="vg-uur-kop" className="vg-label vg-sectiekop vg-sectiekop-lees">
                {/* Mobiel: de olielamp links van de titel, zoals het kalendericoon bij Vasten & feesten */}
                <span className="vg-lamp-teken" aria-hidden="true" />
                <img className="vg-icoon-m" src="/images/vandaag/iconen/01_gebedsuur_lamp.webp" alt="" aria-hidden="true" width={81} height={75} decoding="async" />
                <span>Gebedsuur</span>
              </h2>
              <img className="vg-sierlijn vg-uur-sier" src={`${BEELD}/sierlijn.svg`} alt="" aria-hidden="true" width={480} height={40} />
              <p className="vg-cyclusregel vg-uurnaam">{uurMoment.title}</p>
              <blockquote className="vg-kernvers">“{uurMoment.kernvers.verses.join(' ')}”</blockquote>
              <p className="vg-bron"><a href={`#psalmen/${kernversRef.match(/\d+/)?.[0]}`}>{kernversRef}</a></p>
              <Actie className="vg-knop" href="#etmaal" onClick={openDienst}>Open het gebed <span aria-hidden="true">›</span></Actie>
            </section>
            <Scheiding />
          </div>
          <div className="vg-kol">
            {/* 3. Vasten & feesten: de dag in de week-, vaste en paascyclus, het feest of de gedachtenis, de heiligen en het vasten. */}
            <section className="vg-vf" aria-labelledby="vg-vf-kop">
              <h2 id="vg-vf-kop" className="vg-label vg-sectiekop vg-sectiekop-lees">
                {/* Mobiel: het kalendericoon links van de titel, in de kleur van het kruis bij de heiligen (Vandaag.css) */}
                <span className="vg-kal-teken" aria-hidden="true" />
                <img className="vg-icoon-m" src="/images/vandaag/iconen/02_vasten_feesten_kalender.webp" alt="" aria-hidden="true" width={66} height={71} decoding="async" />
                <span>Vasten &amp; feesten</span>
              </h2>
              <div className="vg-meer vg-cyclus">
                <div className="vg-cyclus-regels">
                {/* De weekdag opent meteen het venster van die dag uit de weekcyclus */}
                <Actie className="vg-cyclusregel vg-cyclus-link vg-cyclus-week" href="#week" onClick={() => openPopup({ pagina: 'week', sleutel: WEEKDAG_SLEUTELS[dag.weekdag] })}>
                  <span>{hoofdletter(dag.weekdagNaam)} · {weekthema.titel}</span>
                  <ChevronRight aria-hidden="true" />
                </Actie>
                {/* De kerkelijke datum opent de volledige dag, de paschacyclus het venster "Paschacyclus" van vandaag */}
                <button type="button" className="vg-cyclusregel vg-cyclus-link" onClick={() => openDag(dag.ymd)}>
                  <span>
                    {kerkDatumTekst}
                  </span>
                  <ChevronRight aria-hidden="true" />
                </button>
                <Actie className="vg-cyclusregel vg-cyclus-link" href="#pascha" onClick={() => openDagPascha(dag.ymd)}>
                  <span>{kerkDag.seizoen}{kerkDag.toon ? ` · Toon ${kerkDag.toon}` : ''}</span>
                  <ChevronRight aria-hidden="true" />
                </Actie>
                </div>
              </div>

              {/* Vanaf de vespers: het feest, de heiligen en de lezingen hieronder zijn al van de volgende dag */}
              {kerkLabel && <p className="vm2-kerklabel">{kerkLabel}</p>}
              {/* Het feest of de gedachtenis van de dag; alleen als de kalender er een heeft */}
              {hoofdFeest && (
                <div className="vg-ingang vg-feestdag">
                  <Star className="vg-ingang-icoon vg-ster" aria-hidden="true" />
                  <div>
                    <h3><Actie className="vg-ingang-link" href="#kalender" onClick={() => openDag(kerkDag.ymd)}>{feestLabel}<ChevronRight aria-hidden="true" /></Actie></h3>
                    <p className="vg-sub">{hoofdFeest.naam}</p>
                  </div>
                  <ChevronRight className="vg-ingang-pijl" aria-hidden="true" />
                </div>
              )}

              {/* De hele vlakken zijn klikbaar: de link in de kop strekt zich uit over het vlak (CSS). */}
              <div className="vg-duo">
                <div className="vg-ingang">
                  <span className="vg-ingang-icoon" aria-hidden="true"><KruisTeken /><img className="vg-icoon-m" src="/images/vandaag/iconen/03_heiligen_kruis.webp" alt="" width={69} height={77} decoding="async" /></span>
                  <div>
                    <h3><Actie className="vg-ingang-link" href="#heiligen" onClick={() => openDagHeiligen(kerkDag.ymd)}>Heiligen van <span className="vg-nw">vandaag<ChevronRight aria-hidden="true" /></span></Actie></h3>
                    <p className="vg-sub">{heiligenRegel}</p>
                  </div>
                  <ChevronRight className="vg-ingang-pijl" aria-hidden="true" />
                </div>
                <div className="vg-ingang">
                  {/* Mobiel de vis uit het iconenpakket; bij een ander vastenniveau het bestaande symbool (olie, zuivel …) */}
                  <span className={`vg-ingang-icoon${(groep ?? 'vis') === 'vis' ? ' met-icoon-m' : ''}`} aria-hidden="true"><VastenSymbool groep={groep ?? 'vis'} className="vg-vis" />{(groep ?? 'vis') === 'vis' && <img className="vg-icoon-m" src="/images/vandaag/iconen/04_vasten_vis.webp" alt="" width={70} height={32} decoding="async" />}</span>
                  <div>
                    <h3><Actie className="vg-ingang-link" href="#vasten" onClick={() => openPopup({ pagina: 'vasten', sleutel: dag.ymd })}>Vasten <span className="vg-nw">vandaag<ChevronRight aria-hidden="true" /></span></Actie></h3>
                    <p className="vg-sub">{dag.vasten.label}{dag.vasten.periode ? ` · ${dag.vasten.periode}` : ''}</p>
                  </div>
                  <ChevronRight className="vg-ingang-pijl" aria-hidden="true" />
                </div>
              </div>
            </section>
            <Scheiding />

            {/* 4. Lezingen van vandaag: de lezingen van de paschacyclus uit het leesrooster; alle lezingen van de dag erachter. */}
            <section className="vg-lezingen-sectie" aria-labelledby="vg-lezingen-kop">
              <h2 id="vg-lezingen-kop" className="vg-label vg-sectiekop">Lezingen van vandaag</h2>
              <div className="vg-lezingen">
                <BookOpen className="vg-boek" aria-hidden="true" />
                <img className="vg-icoon-m vg-boek-m" src="/images/vandaag/iconen/05_lezingen_boek.webp" alt="" aria-hidden="true" width={68} height={63} decoding="async" />
                <div>
                  <ul>
                    {lezingen === undefined ? (
                      <li className="vg-leeg">{rooster ? roosterMelding(kerkDag.ymd) : 'Lezingen worden geladen…'}</li>
                    ) : lezingen.length === 0 ? (
                      <li className="vg-leeg">Vandaag geen lezingen uit de paschacyclus.</li>
                    ) : (
                      <>
                        {lezingen.slice(0, 2).map(lezingRij)}
                        {/* Meer dan twee lezingen (bijvoorbeeld verschoven lezingen): de rest klapt uit. */}
                        {lezingen.length > 2 && (
                          <li>
                            <details className="vg-meer-lezingen">
                              <summary className="vg-rij">Nog {lezingen.length - 2} {lezingen.length - 2 === 1 ? 'lezing' : 'lezingen'}<ChevronRight aria-hidden="true" /></summary>
                              <ul>{lezingen.slice(2).map(lezingRij)}</ul>
                            </details>
                          </li>
                        )}
                      </>
                    )}
                    <li>
                      <Actie className="vg-rij vg-rij-kop" href="#kalender" onClick={() => openDagLezingen(dag.ymd)}>{/* Opent het venster met alle lezingen van de dag (ook buiten de paschacyclus); mobiel met een korter label */}
                      <span className="vg-niet-mobiel">Alle lezingen van vandaag</span><span className="vg-alleen-mobiel">Open de lezingen</span><ChevronRight aria-hidden="true" /></Actie>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Alleen tijdens de Paschacyclus of de Geboortecyclus (lib/seizoen.ts): de betekenis van vandaag */}
            {betekenis && (
              <>
                <Scheiding />
                {seizoenTitel && (
                  <a className="vg-seizoen" href="#geboorte">
                    <span className="vg-seizoen-label">De Geboortecyclus</span>
                    <span className="vg-seizoen-titel">{seizoenTitel}</span>
                    <ChevronRight aria-hidden="true" />
                  </a>
                )}
              </>
            )}
          </div>
        </div>
        )}
      </div>

      {/* E. Stilte: onderbanner met het olielampje op de steen (aangeleverd 11-12-2026), een eigen beeld voor licht en voor
          donker (vandaag-mobiel.css wisselt ze; het verborgen beeld wordt niet geladen). */}
      <div className="vg-stilte">
        {(['licht', 'donker'] as const).map((m) => (
          <img key={m} className={`vg-onderbanner is-${m}`} src={`/images/vandaag/onderbanner-${m}-800.webp`} srcSet={`/images/vandaag/onderbanner-${m}-800.webp 800w, /images/vandaag/onderbanner-${m}-1600.webp 1600w`} sizes="(min-width: 960px) 730px, 100vw" alt="" aria-hidden="true" width={2000} height={667} loading="lazy" decoding="async" />
        ))}
      </div>
      {/* Het feest van vandaag: icoon, tropaar (uitgelicht) en de korte betekenis, in het bestaande liturgische venster */}
      <LiturgicalPopup
        lezen
        open={tropaarOpen && !!feestIcoon}
        onClose={() => setTropaarOpen(false)}
        kop={feestIcoon?.troparion ? 'Tropaar' : 'Over de dag'}
        content={
          feestIcoon && {
            eyebrow: hoofdletter(formatDag(dag.civil)),
            title: feestIcoon.naam,
            highlight: feestIcoon.troparion,
            paragraphs: feestIcoon.tekst ? [feestIcoon.tekst] : [],
          }
        }
      />
      {mobiel && <HeiligePopup heilige={leesOnze} onClose={() => setLeesOnze(null)} />}
    </section>
  );
}

/** Mobiel: scheiding tussen de hoofdonderdelen, een gouden lijn met een ornament in het midden (web verborgen). */
function Scheiding() {
  return (
    <div className="vg-scheiding" aria-hidden="true">
      <svg viewBox="0 0 20 20" width="20" height="20"><path d="M10 1.5c1.1 2.3 1.1 4.6 0 6.9-1.1-2.3-1.1-4.6 0-6.9Zm0 17c-1.1-2.3-1.1-4.6 0-6.9 1.1 2.3 1.1 4.6 0 6.9ZM1.5 10c2.3-1.1 4.6-1.1 6.9 0-2.3 1.1-4.6 1.1-6.9 0Zm17 0c-2.3 1.1-4.6 1.1-6.9 0 2.3-1.1 4.6-1.1 6.9 0ZM10 8.3l1.7 1.7-1.7 1.7-1.7-1.7Z" fill="currentColor" /></svg>
    </div>
  );
}

/** Link met een eigen actie (pop-up); zonder JavaScript of met een nieuwe tab gewoon naar de pagina. */
function Actie({ className, href, onClick, children }: { className: string; href: string; onClick: () => void; children: ReactNode }) {
  return (
    <a className={className} href={href} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onClick(); }}>
      {children}
    </a>
  );
}
