import { naarAdres } from '../lib/adres';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { bladerKlik } from '../lib/bladeren';
import { BidVlak } from './Gebedshoek';
import { sluitNaar, useStartVan } from '../lib/bidstap';
import { ChevronRight, Headphones, Moon, Sun } from 'lucide-react';
import { useApp } from '../lib/context';
import { naamVan, serviceConfig, slugVan, type ServiceMapping } from '../lib/etmaal';
import { GEBEDEN } from '../lib/gebeden';
import { AANBIDDING, DIENSTEN, SLOTGEBED, bidPad, zonderAmen, laadDienst, uurVan, type DienstBestand, type DienstSleutel, type DienstVorm, gebedTitel, heelUurLabel, isAvonduur, isZonOfFeestdag, kortVan, laadUurBestand, onderdelenVan, opnamesVan, stapIndex, type KortStap, type Onderdeel, type UurBestand, metPsalmenSlot, psalmSlotStap } from '../lib/gebedsweg';
import { heiligeTitel, zelfdeGedachtenis } from '../lib/heiligenPopup';
import { useGebedstijden, useLiturgischeDatum } from '../lib/gebedstijden';
import { useGekozenVorm } from '../lib/jezusgebed';
import { dagInfo, formatDag, hoofdletter } from '../lib/kalender';
import { useLeesvoorkeur, vergroot, verklein, zetKleur } from '../lib/leesvoorkeur';
import { PSALMEN, laadPsalmTeksten, type PsalmTeksten } from '../lib/psalmen';
import { useSchermAan } from '../lib/schermAan';
import { Gebedsregels } from './AdemMobiel';
import { Kop, Laag, Sierlijn } from './MobielLaag';
import { PsalmMiniatuur, Verzen } from './PsalterMobiel';
import { useHexaPsalm } from '../lib/hexapsalm';
import HexaStrofen from './HexaStrofen';
import { heeftOpname, speel } from '../lib/speler';
import { NA_STASE, SLOT_PSALMEN, alsGebed } from '../lib/psalmSlot';
import { LuisterKnop } from './Speler';
import { SIERKRUIS } from './symbolen';
import './gebedsweg.css';

// De gebedsweg op mobiel (spec: docs/superpowers/specs/2026-11-05-gebedsweg-design.md), onder #etmaal/<slug>/bid:
//   …/bid             het begin van het uur: de Kerk van vandaag, Kort of Het hele uur, de inhoud van het uur
//   …/bid/kort/<n>    stap n van Kort (aanbidding, kernverzen, slotgebed)
//   …/bid/heel/<n>    stap n van Het hele uur (alleen de onderdelen met tekst)
//   …/bid/einde       de afsluiting
// Teksten alleen uit lib/etmaal.ts, lib/gebeden.ts en public/data/psalmen.json.

/** Vervangt het adres (geen extra stap in de geschiedenis), bijvoorbeeld van een oud of onbekend adres naar het begin. */
export function Doorsturen({ adres }: { adres: string }) {
  useEffect(() => naarAdres(adres, true), [adres]);
  return null;
}

const ZESDE = serviceConfig.find((s) => s.title === 'Zesde Uur')!;

/** De onderdelen van het uur, of null zolang het aangeleverde bestand (public/data/uren/<slug>.json) nog laadt (of als
 *  er geen uur is gevraagd: dan wordt niets geladen). */
function useOnderdelen(d: ServiceMapping | null): Onderdeel[] | null {
  const slug = d ? slugVan(d) : null;
  const { vandaag, vandaagYmd, mode } = useApp();
  const zonOfFeest = useMemo(() => isZonOfFeestdag(dagInfo(vandaag, mode, vandaagYmd)), [vandaag, mode, vandaagYmd]);
  const [bestand, setBestand] = useState<{ slug: string; b: UurBestand | null } | null>(null);
  useEffect(() => {
    if (!slug) return;
    let actief = true;
    laadUurBestand(slug).then((b) => actief && setBestand({ slug, b }));
    return () => {
      actief = false;
    };
  }, [slug]);
  return useMemo(
    () => (d && bestand?.slug === slug ? onderdelenVan(d, bestand.b, (nr) => !!PSALMEN[nr - 1]?.hasText, true, zonOfFeest) : null),
    [bestand, slug, d, zonOfFeest],
  );
}

/** Systeem: donker bij de avond- en nachturen of als het toestel donker staat; een eigen keuze blijft gelden. */
function useNacht(d: ServiceMapping) {
  const v = useLeesvoorkeur();
  return v.kleur === 'systeem' ? v.nacht || isAvonduur(d) : v.nacht;
}

/** "De psalm als opname" bij één psalm, anders "2 van 3 psalmen als opname" */
const opnameTekst = (opnames: number, totaal: number) => (totaal === 1 ? 'De psalm als opname' : `${opnames} van ${totaal} psalmen als opname`);

// Het Griekse woord nous blijft onvertaald en staat cursief (zoals bij Louth en Behr; aangegeven 18-12-2026)
const metNous = (regel: string) => regel.split(/\b(nous)\b/).map((deel, k) => (k % 2 ? <i key={k}>{deel}</i> : deel));

export default function Gebedsweg({ d, pad, terug, slim, extra }: { d: ServiceMapping; pad: string[]; terug: string; slim: boolean; extra?: ReactNode }) {
  const delen = useOnderdelen(d);
  const nacht = useNacht(d);
  const slug = slugVan(d);
  const [weg, n] = pad;
  if (weg === 'einde') return <Afsluiting d={d} nacht={nacht} terug={terug} />;
  if (weg === 'kort' || weg === 'heel') {
    if (!delen) return null; // het uurbestand laadt nog (kort)
    const beschikbaar: Array<Onderdeel | KortStap | PsalmSlotStap> = delen.filter((o) => o.beschikbaar);
    // Kleine uren: na de derde psalm een eigen pagina met het slot van de psalmen (lib/psalmSlot.ts)
    const slotNa = metPsalmenSlot(d) ? psalmSlotStap(delen) : -1;
    if (slotNa >= 0) beschikbaar.splice(slotNa + 1, 0, { soort: 'psalmslot' });
    const stappen: Array<Onderdeel | KortStap | PsalmSlotStap> = weg === 'kort' ? kortVan(d, delen) : beschikbaar;
    const i = stapIndex(n, stappen.length);
    if (i === null) return <Doorsturen adres={bidPad(slug)} />;
    // Kort sluit met Amen direct af (terug naar waar je vandaan kwam); het hele uur eindigt met de afsluiting
    return <Stap key={weg} d={d} weg={weg} stap={stappen[i]} i={i} aantal={stappen.length} nacht={nacht} amen={weg === 'kort' ? terug : bidPad(slug, 'einde')} />;
  }
  if (weg) return <Doorsturen adres={bidPad(slug)} />;
  return <UurBegin d={d} delen={delen} terug={terug} slim={slim} extra={extra} />;
}

function Kernvers({ kernvers }: { kernvers: ServiceMapping['kernvers'] }) {
  return (
    <blockquote className="gw-groot">
      {kernvers.verses.map((v) => <span key={v}>{v}</span>)}
      <cite>{kernvers.reference.replace('Psalm Kernvers:', 'Psalm')}</cite>
    </blockquote>
  );
}

// 1. Het begin van het uur
function UurBegin({ d, delen, terug, slim, extra }: { d: ServiceMapping; delen: Onderdeel[] | null; terug: string; slim: boolean; extra?: ReactNode }) {
  const { vandaag, vandaagYmd, mode, heiligen } = useApp();
  const burgerDag = useMemo(() => dagInfo(vandaag, mode, vandaagYmd), [vandaag, mode, vandaagYmd]);
  // De Kerk vandaag volgt de liturgische dag (vanaf de vespers de volgende); het vasten blijft bij de gewone dag
  const litDatum = useLiturgischeDatum();
  const dag = useMemo(() => dagInfo(litDatum, mode, vandaagYmd), [litDatum, mode, vandaagYmd]);
  const vanafVespers = dag.ymd !== burgerDag.ymd;
  const slug = slugVan(d);
  // Zelfde afleiding als de kaart "Feesten & heiligen" op Vandaag
  const hoofdFeest = dag.feesten[0];
  const lijst = heiligen?.HEILIGEN[dag.kerkKey]?.filter((h) => h.type === 'saint') ?? [];
  const heilige = lijst.find((h) => !(hoofdFeest && zelfdeGedachtenis(h.naam, hoofdFeest.naam)));
  const meer = lijst.length - 1;
  const gedachtenis = hoofdFeest
    ? hoofdFeest.naam
    : heilige
      ? `${heiligeTitel(heilige.naam)}${meer > 0 ? ` en nog ${meer} ${meer === 1 ? 'heilige' : 'heiligen'}` : ''}`
      : null;
  const ritme = [dag.toon ? `Toon ${dag.toon}` : null, dag.seizoen, burgerDag.vasten.label.toLowerCase()].filter(Boolean).join(' · ');
  const tebidden = delen?.filter((o) => o.beschikbaar) ?? [];
  const kort = delen ? kortVan(d, delen).filter((s) => s.soort === 'kernvers').length : 1; // aantal kernverzen in Kort
  // Derde en zesde uur samen: bij het Derde uur ook de psalmen van het Zesde uur beluisteren
  const samen = useGebedstijden().derdeZesdeSamen && d.title === 'Derde Uur';
  const zesdeDelen = useOnderdelen(samen ? ZESDE : null);
  // Per uur (met het slotfragment na de derde psalm), bij Derde en Zesde samen achter elkaar
  const uren = [opnamesVan(delen ?? [], heeftOpname, metPsalmenSlot(d)), ...(samen && zesdeDelen ? [opnamesVan(zesdeDelen, heeftOpname, true)] : [])];
  const luister = uren.flatMap((u) => u.lijst);
  const opnames = uren.reduce((n, u) => n + u.opnames, 0);
  const aantalPsalmen = uren.reduce((n, u) => n + u.totaal, 0);
  return (
    <Laag className="gw gw-begin" label={gebedTitel(d)}>
      <div className="gw-banner">
        {/* Zelfde beeld als de dienstpagina van dit uur (17-12-2026), niet meer de oude onderbanner */}
        <img src={`/images/etmaal/uur/${slug}.webp`} alt="" width={864} height={1024} decoding="async" />
        <Kop terug={terug} slim={slim} />
        <div className="gw-banner-tekst">
          <h1 tabIndex={-1}>{gebedTitel(d)}</h1>
          <p>{d.hoofdgedachtenis}</p>
        </div>
      </div>
      <div className="gw-papier">
        {/* Kaartvorm van het pijlgebed op Vandaag (.m-kader), maar compact en ingetogen: wie hier komt, komt om te bidden */}
        <section className="gw-kerk m-kader" aria-label={vanafVespers ? 'De Kerk vanaf de vespers' : 'De Kerk vandaag'}>
          <p className="gw-label">{vanafVespers ? 'De Kerk vanaf de vespers' : 'De Kerk vandaag'}</p>
          <b className="m-kader-titel">{hoofdletter(dag.weekdagNaam)} {formatDag(mode === 'oud' ? dag.kerk : dag.civil)}</b>
          {gedachtenis && <span className="m-kader-onder">{gedachtenis}</span>}
          <span className="m-kader-onder">{ritme}</span>
        </section>
        {/* Het hele uur is de hoofdkeuze (21-12-2026); Kort en Beluister rustiger eronder. Een pijltje rechts nodigt uit om te tikken. */}
        <div className="gw-keuzes">
          {tebidden.length ? (
            <a className="gw-keuze is-hoofd" href={bidPad(slug, 'heel', 1)}>
              {/* Zegt wat de knop werkelijk opent: het hele uur, of alleen de onderdelen die er al zijn */}
              <b>{heelUurLabel(delen ?? [])}</b>
              <span className="gw-keuze-onder">{tebidden.map((o) => o.titel).join(' · ')}</span>
              <ChevronRight className="gw-keuze-pijl" aria-hidden="true" />
            </a>
          ) : (
            <p className="gw-keuze is-sober is-uit" aria-disabled="true">
              <b>Bid het hele uur</b>
              <span className="gw-keuze-onder">{delen ? 'De teksten van dit uur volgen nog' : 'Wordt geladen…'}</span>
            </p>
          )}
          <a className="gw-keuze is-sober" href={bidPad(slug, 'kort', 1)}>
            <b>Bid kort · 2 min</b>
            <span className="gw-keuze-onder">{kort > 1 ? `${kort} kernverzen en het slotgebed` : 'Het kernvers en het slotgebed'}</span>
            <ChevronRight className="gw-keuze-pijl" aria-hidden="true" />
          </a>
          {/* Beluister dit uur: de psalmen van dit uur met een opname achter elkaar (spelerbalk onderaan) */}
          {luister.length > 0 && (
            <button type="button" className="gw-keuze is-sober gw-luister" onClick={() => speel(luister, samen ? 'Derde en zesde uur' : naamVan(d))}>
              <b>Beluister dit uur</b>
              <span className="gw-keuze-onder">{opnameTekst(opnames, aantalPsalmen)}</span>
              <Headphones className="gw-keuze-pijl" aria-hidden="true" />
            </button>
          )}
        </div>
        <h2 className="gw-label gw-inhoud-kop">Inhoud van dit uur</h2>
        <ul className="gw-inhoud">
          {delen?.map((o, i) => (
            <li key={i}>
              {o.beschikbaar ? (
                // Elk onderdeel met tekst opent die stap van Het hele uur (daarna gaat Verder door het uur)
                <a className="gw-inhoud-link" href={bidPad(slug, 'heel', tebidden.indexOf(o) + 1)}>
                  <span>{o.titel}</span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              ) : (
                <>
                  <span>{o.titel}</span>
                  {o.soort === 'psalm' && o.pdf ? (
                    <a href={o.pdf} target="_blank" rel="noreferrer">Als PDF</a>
                  ) : (
                    <em>Volgt nog</em>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
        {extra}
      </div>
    </Laag>
  );
}

// 2. Bidden: één onderdeel, niets anders
function Stap({ d, weg, stap, i, aantal, nacht, amen, basis, titel, context }: { d: ServiceMapping; weg: string; stap: Onderdeel | KortStap | PsalmSlotStap; i: number; aantal: number; nacht: boolean; amen: string; basis?: string; titel?: string; context?: string }) {
  useSchermAan(true);
  const lees = useLeesvoorkeur();
  // Bij een dienst (ochtend of avond) lopen de adressen via de dienst, het uur van de stap staat bovenin
  const slug = basis ?? slugVan(d);
  // Het donkere kaarslicht van Bid kort alleen bij een uur; Kort van een dienst is een gewone leesweergave
  const kortBeeld = weg === 'kort' && !basis;
  const laatste = i === aantal - 1;
  // Vegen of Verder bladert door de stappen en vervangt het adres; × en Amen (Kort) vervagen en sluiten (lib/bidstap.ts)
  const begin = bidPad(slug);
  useStartVan(begin, i === 0);
  return (
    <Laag className={`gw gw-bid${kortBeeld ? ` is-kort gw-kort ${i === 0 ? 'is-ontsteek' : 'is-aan'}` : nacht ? ' is-nacht' : ''}`} label={`${titel ?? gebedTitel(d)}, ${i + 1} van ${aantal}`}>
      <div className="am-kop">
        <a className="am-terug" href={begin} onClick={sluitNaar(begin)} aria-label="Stoppen en terug naar het begin van het uur">×</a>
        <span className="gw-context">{context ?? naamVan(d)}</span>
        {/* Rechtsboven: tekstgrootte en donker of licht scherm (de leesvoorkeur, ook voor de afsluiting en andere
            leesteksten); Bid kort heeft altijd het donkere beeld van het pijlgebed, dus daar alleen de tekstgrootte */}
        <div className="gw-bediening" role="group" aria-label="Leesweergave">
          <button type="button" className="gw-nachtknop gw-aa" onClick={verklein} disabled={lees.min} aria-label="Tekst verkleinen" title="Tekst verkleinen">A<sup>−</sup></button>
          <button type="button" className="gw-nachtknop gw-aa" onClick={vergroot} disabled={lees.max} aria-label="Tekst vergroten" title="Tekst vergroten">A<sup>+</sup></button>
          {!kortBeeld && (
            <button type="button" className="gw-nachtknop" onClick={() => zetKleur(nacht ? 'licht' : 'donker')} aria-pressed={nacht} aria-label={nacht ? 'Licht scherm' : 'Donker scherm'} title={nacht ? 'Licht scherm' : 'Donker scherm'}>
              {nacht ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
      <BidVlak key={i} vorige={i > 0 ? bidPad(slug, weg, i) : undefined} volgende={laatste ? undefined : bidPad(slug, weg, i + 2)}>
        <StapInhoud stap={stap} d={d} laatste={laatste} />
      </BidVlak>
      {/* Onderbalk (18-12-2026): links Vorige (zichtbaar naast het vegen; op stap 1 een lege plek, zodat Verder niet
          verspringt), in het midden de teller, rechts Verder of op de laatste stap Amen, op dezelfde plek onder de duim */}
      <div className="gw-voet gw-stapvoet">
        {i > 0 ? <a className="gw-vorige" href={bidPad(slug, weg, i)} onClick={bladerKlik('vorige')}>Vorige</a> : <span aria-hidden="true" />}
        {/* Amen op de laatste stap in het midden, de teller dan rechts (20-12-2026). Kort sluit af (vervagen), het hele uur
            gaat door naar de afsluiting */}
        {laatste ? (
          <>
            <a className="gw-verder is-amen" href={amen} onClick={kortBeeld ? sluitNaar(amen) : bladerKlik('volgende')}>Amen</a>
            <span className="gw-teller">{i + 1} van {aantal}</span>
          </>
        ) : (
          <>
            <span className="gw-teller">{i + 1} van {aantal}</span>
            <a className="gw-verder" href={bidPad(slug, weg, i + 2)} onClick={bladerKlik('volgende')}>Verder</a>
          </>
        )}
      </div>
    </Laag>
  );
}

/** Openingsgebed (aanbidding) en slotgebed van Bid kort; ook gebruikt door het gebedsscherm van de gedachtenislijst */
export function Aanbidding() {
  return (
    <>
      <h1 className="sr-only" tabIndex={-1}>Aanbidding</h1>
      {/* Elke regel vast afgebroken vóór "voor", zodat de drie regels gelijk lopen ("… aanbidden en neerknielen" / "voor …") */}
      {AANBIDDING.map((alinea) => {
        const i = alinea.indexOf(' voor ');
        return (
          <p key={alinea} className="gw-gebed gw-aanbidding">
            <span>{alinea.slice(0, i)}</span>
            <span>{alinea.slice(i + 1)}</span>
          </p>
        );
      })}
    </>
  );
}

/** Bid kort van een gebedsuur (15-12-2026): eerst wat na de psalmen gezegd wordt (lib/psalmSlot.ts, zoals na stase 1 en 2),
 *  dan de slotbede van het slotgebed */
const SLOT_KORT = [...alsGebed(NA_STASE), SLOTGEBED[SLOTGEBED.length - 1]];

export function Slotgebed({ delen = SLOTGEBED }: { delen?: { regels: string[]; herhaal?: string }[] }) {
  return (
    <>
      <h1 className="sr-only" tabIndex={-1}>Slotgebed</h1>
      {delen.map((a, k) => (
        <p key={k} className="gw-gebed gw-slot">
          {a.regels.map((r, i) => (
            <span key={r}>
              {/* Altijd de laatste stap: het slot-Amen staat al op de knop */}
              {k === delen.length - 1 && i === a.regels.length - 1 ? zonderAmen(r) : r}
              {a.herhaal && i === a.regels.length - 1 && <> <span className="gw-rubriek">{a.herhaal}</span></>}
            </span>
          ))}
        </p>
      ))}
    </>
  );
}

/** Eigen pagina na de drie psalmen van een klein uur */
type PsalmSlotStap = { soort: 'psalmslot' };

function StapInhoud({ stap, d, laatste }: { stap: Onderdeel | KortStap | PsalmSlotStap; d: ServiceMapping; laatste: boolean }) {
  if (stap.soort === 'psalmslot')
    return (
      <>
        <h1 className="gw-titel" tabIndex={-1}>Na de psalmen</h1>
        <Sierlijn />
        <HexaStrofen strofen={SLOT_PSALMEN} />
      </>
    );
  if (stap.soort === 'kernvers')
    return (
      <>
        <h1 className="sr-only" tabIndex={-1}>Kernvers</h1>
        <Kernvers kernvers={stap.kernvers} />
      </>
    );
  if (stap.soort === 'slotgebed') return <Slotgebed delen={SLOT_KORT} />;
  if (stap.soort === 'aanbidding') return <Aanbidding />;
  if (stap.soort === 'psalm') return <PsalmStap nr={stap.nr} titel={stap.titel} d={d} />;
  if (stap.soort === 'hexapsalm') return <HexapsalmStap nr={stap.nr} d={d} />;
  const bron = (stap.soort === 'gebed' ? GEBEDEN.find((g) => g.id === stap.id)?.tekst : stap.tekst) ?? '';
  const tekst = laatste ? zonderAmen(bron) : bron;
  return (
    <>
      <h1 className="gw-titel" tabIndex={-1}>{stap.titel}</h1>
      <Sierlijn />
      {/* Alinea's apart, versregels elk evenwichtig afgebroken (zoals op Gebeden) */}
      {(tekst ?? '').split(/\n\s*\n/).map((alinea, i) => (
        <p key={i} className={/\n\s/.test(alinea) ? 'gw-gebed is-psalmvorm' : 'gw-gebed'}>
          {/* Een regel die met een spatie begint springt in, zoals in de Psalmen; dan ook een hangende inspringing bij
              afbreken, zodat een afgebroken regel niet als een nieuwe regel leest. Vier spaties: dubbel (het antwoord
              "Heer ontferm u." bij de voorbeden, 18-12-2026) */}
          {alinea.split('\n').map((regel, j) => <span key={j} className={/^\s{3}/.test(regel) ? 'gw-vers is-in is-in2' : /^\s/.test(regel) ? 'gw-vers is-in' : 'gw-vers'}>{metNous(regel.trim())}</span>)}
        </p>
      ))}
    </>
  );
}

export function Jezusgebed() {
  const vorm = useGekozenVorm();
  return (
    <>
      <h1 className="sr-only" tabIndex={-1}>Het Jezusgebed</h1>
      <p className="gw-groot"><Gebedsregels tekst={vorm.tekst} /></p>
      <p className="gw-noot">Bid het in stilte</p>
    </>
  );
}

function HexapsalmStap({ nr, d }: { nr: number; d: ServiceMapping }) {
  const psalm = useHexaPsalm(nr);
  return (
    <>
      <p className="gw-label gw-hexa-label">Hexapsalm</p>
      <h1 className="gw-titel" tabIndex={-1}>Psalm {nr}</h1>
      <Sierlijn />
      <LuisterKnop nr={nr} titel={naamVan(d)} />
      {psalm === null ? (
        <p className="gw-noot">De tekst wordt geladen…</p>
      ) : psalm === 'fout' ? (
        <p className="gw-noot">De tekst kon niet worden geladen.</p>
      ) : (
        <>
          {psalm.voor && <HexaStrofen strofen={psalm.voor} />}
          <HexaStrofen strofen={psalm.strofen} />
        </>
      )}
    </>
  );
}

function PsalmStap({ nr, titel, d }: { nr: number; titel: string; d: ServiceMapping }) {
  const [teksten, setTeksten] = useState<PsalmTeksten | null>(null);
  const [fout, setFout] = useState(false);
  useEffect(() => {
    laadPsalmTeksten().then(setTeksten, () => setFout(true));
  }, []);
  const tekst = teksten?.[nr];
  return (
    <>
      <h1 className="gw-titel" tabIndex={-1}>{titel}</h1>
      <Sierlijn />
      <LuisterKnop nr={nr} titel={naamVan(d)} />
      {tekst ? <Verzen verzen={tekst.verzen} idVoorvoegsel="gw-vers" /> : <p className="gw-noot">{fout ? 'De tekst kon niet worden geladen.' : 'De tekst wordt geladen…'}</p>}
      {tekst && <PsalmMiniatuur />}
    </>
  );
}

// Waar "Terug" na het bidden heen gaat, in woorden: de ingang waarvandaan het uur werd geopend.
const INGANG: Record<string, string> = { '#vandaag': 'Vandaag', '#bidden': 'Bidden', '#cycli': 'Ontdek', '#etmaal': 'Etmaal' };
const terugTekst = (terug: string) => (INGANG[terug] ? `Terug naar ${INGANG[terug]}` : terug.startsWith('#etmaal/') ? 'Terug naar het gebedsuur' : 'Terug');

// 3. De afsluiting
function Afsluiting({ d, nacht, terug, titel }: { d: ServiceMapping; nacht: boolean; terug: string; titel?: string }) {
  useSchermAan(true);
  const samen = useGebedstijden().derdeZesdeSamen;
  const naam = titel ?? gebedTitel(d);
  return (
    <Laag className={`gw gw-einde${nacht ? ' is-nacht' : ''}`} label={`${naam}: einde`}>
      <h1 className="sr-only" tabIndex={-1}>Einde van {naam.toLowerCase()}</h1>
      <span className="gw-kruis">{SIERKRUIS}</span>
      <Kernvers kernvers={d.kernvers} />
      {/* Derde en zesde uur samen (lib/gebedstijden.ts): verder met het Zesde uur */}
      {samen && d.title === 'Derde Uur' && <a className="gw-verder" href={bidPad('zesde-uur', 'heel', 1)}>Verder met het Zesde uur</a>}
      <a className="gw-verder" href={terug}>{terugTekst(terug)}</a>
    </Laag>
  );
}

// 4. Bidden met de Vroege Kerk (opzet 20261216), onder #etmaal/<ochtendgebed|avondgebed>/bid: het korte gebed in de
// volgorde van public/data/diensten/<sleutel>.json; het adres van een stap is #etmaal/<sleutel>/bid/kort/<n>.
function useDienst(sleutel: DienstSleutel): DienstBestand | null | undefined {
  const [b, zet] = useState<{ k: DienstSleutel; b: DienstBestand | null } | null>(null);
  useEffect(() => {
    let actief = true;
    laadDienst(sleutel).then((x) => actief && zet({ k: sleutel, b: x }));
    return () => {
      actief = false;
    };
  }, [sleutel]);
  return b?.k === sleutel ? b.b : undefined;
}

const delenVan = (bestand: DienstBestand | null | undefined, v: DienstVorm) =>
  bestand ? onderdelenVan(uurVan(v.uur), bestand[v.sleutel], (nr) => !!PSALMEN[nr - 1]?.hasText, true) : null;

export function Dienstweg({ sleutel, pad, terug, slim }: { sleutel: DienstSleutel; pad: string[]; terug: string; slim: boolean }) {
  const dienst = DIENSTEN[sleutel];
  const bestand = useDienst(sleutel);
  const [weg, n] = pad;
  const vorm = dienst.vormen.find((v) => v.pad === weg);
  const d = uurVan((vorm ?? dienst.vormen[0]).uur);
  const nacht = useNacht(d);
  if (weg === 'einde') return <Afsluiting d={d} nacht={nacht} terug={terug} titel={dienst.titel} />;
  if (vorm) {
    if (bestand === undefined) return null;
    const stappen = (delenVan(bestand, vorm) ?? []).filter((o) => o.beschikbaar);
    const i = stapIndex(n, stappen.length);
    if (i === null) return <Doorsturen adres={bidPad(sleutel)} />;
    return <Stap key={weg} d={d} basis={sleutel} titel={dienst.titel} context={vorm.naam} weg={weg} stap={stappen[i]} i={i} aantal={stappen.length} nacht={nacht} amen={bidPad(sleutel, 'einde')} />;
  }
  if (weg) return <Doorsturen adres={bidPad(sleutel)} />;
  return <DienstBegin sleutel={sleutel} bestand={bestand} terug={terug} slim={slim} />;
}

function DienstBegin({ sleutel, bestand, terug, slim }: { sleutel: DienstSleutel; bestand: DienstBestand | null | undefined; terug: string; slim: boolean }) {
  const dienst = DIENSTEN[sleutel];
  const vorm = dienst.vormen[0];
  const naam = vorm.naam;
  const delen = delenVan(bestand, vorm);
  const geladen = bestand !== undefined;
  const weg = vorm.pad;
  const tebidden = delen?.filter((o) => o.beschikbaar) ?? [];
  const { lijst: luister, opnames, totaal } = opnamesVan(delen ?? [], heeftOpname);
  return (
    <Laag className="gw gw-begin" label={dienst.titel}>
      <div className="gw-banner">
        {/* Eigen beeld per dienst (aangeleverd 17-12-2026, staand 864 × 1024; ook mobiel/breed/panorama in de zip) */}
        <img src={`/images/etmaal/dienst/${sleutel}.webp`} alt="" width={864} height={1024} decoding="async" />
        <Kop terug={terug} slim={slim} />
        <div className="gw-banner-tekst">
          <h1 tabIndex={-1}>{dienst.titel}</h1>
          <p>{dienst.onder}</p>
        </div>
      </div>
      <div className="gw-papier">
        <div className="gw-keuzes">
          {tebidden.length ? (
            <a className="gw-keuze is-sober" href={bidPad(sleutel, weg, 1)}>
              <b>{naam}</b>
              <span className="gw-keuze-onder">{tebidden.length === delen?.length ? 'Het hele gebed' : `${tebidden.length} van ${delen?.length} delen zijn er al`}</span>
              <ChevronRight className="gw-keuze-pijl" aria-hidden="true" />
            </a>
          ) : (
            <p className="gw-keuze is-sober is-uit" aria-disabled="true">
              <b>{naam}</b>
              <span className="gw-keuze-onder">{geladen ? 'De teksten volgen nog' : 'Wordt geladen…'}</span>
            </p>
          )}
          {luister.length > 0 && (
            <button type="button" className="gw-keuze is-sober gw-luister" onClick={() => speel(luister, naam)}>
              <b>Beluister de psalmen</b>
              <span className="gw-keuze-onder">{opnameTekst(opnames, totaal)}</span>
              <Headphones className="gw-keuze-pijl" aria-hidden="true" />
            </button>
          )}
        </div>
        <h2 className="gw-label gw-inhoud-kop">{naam}</h2>
        <ul className="gw-inhoud">
          {delen?.map((o, j) => (
            <li key={j}>
              {o.beschikbaar ? (
                <a className="gw-inhoud-link" href={bidPad(sleutel, weg, tebidden.indexOf(o) + 1)}>
                  <span>{o.titel}</span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              ) : (
                <>
                  <span>{o.titel}</span>
                  <em>Volgt nog</em>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Laag>
  );
}
