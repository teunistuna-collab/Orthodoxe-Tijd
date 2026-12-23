import { Bladwijzer } from './Knoppen';
import { hashNu } from '../lib/adres';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { bladerKlik, useVeegBlader } from '../lib/bladeren';
import { BidVlak } from './Gebedshoek';
import { amenNaar, sluitNaar, useStartVan } from '../lib/bidstap';
import { useLeesvoorkeur, vergroot, verklein } from '../lib/leesvoorkeur';
import { CalendarDays, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../lib/context';
import { bidBeeld, icoonVan } from '../lib/bidbeelden';
import type { Feest } from '../lib/feesten';
import { addDays, dagInfo, daysBetween, formatDag, formatLang, formatLangDitJaar, formatKerkLang, hoofdletter, julianKey, kerkDatum, kerkRegel, MAANDEN_KORT, parseYmd, ymd } from '../lib/kalender';
import { stapIndex } from '../lib/gebedsweg';
import { roosterMelding, vertaalRef, vertaalTag } from '../lib/htc';
import { useSchermAan } from '../lib/schermAan';
import { Doorsturen, Jezusgebed } from './Gebedsweg';
import { FEEST_HEILIGENJAAR, GEKOPPELDE_FEESTTEKSTEN } from '../lib/feestHeiligenjaar';
import { useHeiligenjaarTekst } from '../lib/heiligenjaarTekst';
import { bannerFeest } from '../lib/feestdagen';
import { normaliseer } from '../lib/heiligenPopup';
import { Kop, Laag, Sierlijn } from './MobielLaag';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './feesten-mobiel.css';

// Feesten op mobiel (mock-up 16_feesten), vier schermen met een eigen adres (de terugknop werkt):
// 1. #feesten: banner (het aangeleverde icoon van het Laatste Avondmaal), zoeken, de feesten van een gekozen dag, een
//    voorproef van de grote feesten en de link naar de Kalender; 2. #feesten/zoek: zoekresultaten tijdens het typen;
//    3. #feesten/groot: alle grote feesten; 4. #feesten/<id>: een feest met icoon, datum, betekenis en liturgie.
// Gegevens uit Feesten.tsx (alle feesten met hun eerstvolgende datum), lib/kalender.ts (de feesten van een dag) en het
// Heiligenjaar (teksten van gekoppelde feesten). Iconen: alleen bestaande, authentieke bestanden (public/images/feesten).

export type FeestItem = { f: Feest; datum: Date; dagen: number };


/** Titel en ondertitel uit de bestaande naam: "Theofanie — Doop van de Heer in de Jordaan", "… (Palmzondag)". */
function titels(f: Feest): { titel: string; onder?: string } {
  if (f.id === 'pascha') return { titel: 'Pascha', onder: 'De Verrijzenis van onze Heer' };
  const [a, b] = f.naam.split(' — ');
  if (b) return { titel: a, onder: b };
  const haak = f.naam.match(/^(.*) \((.+)\)$/);
  if (haak) return { titel: haak[1], onder: haak[2] };
  return { titel: f.naam };
}
const soortTekst = (f: Feest) => (f.soort === 'pascha' ? 'Feest der feesten' : f.groot ? 'Een van de twaalf grote feesten' : f.offset !== undefined ? 'Beweeglijk feest' : f.id.startsWith('hj-') ? 'Uit het Heiligenjaar' : f.soort === 'feest' ? 'Vast feest' : 'Vaste gedachtenis');

// Gangbare Nederlandse namen, alleen om op te zoeken (geen tekst op de pagina)
const ANDERE_NAMEN: Record<string, string> = {
  pascha: 'Pasen Paaszondag Verrijzenis Opstanding',
  kerstmis: 'Kerst Kerstfeest',
  theofanie: 'Driekoningen Doop van de Heer Epifanie',
  ontmoeting: 'Lichtmis Maria-Lichtmis Opdracht van de Heer',
  annunciatie: 'Maria-Boodschap Verkondiging Aankondiging',
  transfiguratie: 'Gedaanteverandering',
  ontslaping: 'Maria-Hemelvaart Ontslapenis',
  hemelvaart: 'Hemelvaartsdag',
  pinksteren: 'Pinksteren Heilige Geest',
  palmzondag: 'Intocht in Jeruzalem',
  kruisverheffing: 'Kruisverheffing Heilig Kruis',
};
const zoektekst = (f: Feest) => normaliseer(`${f.naam} ${f.kort ?? ''} ${titels(f).onder ?? ''} ${ANDERE_NAMEN[f.id] ?? ''}`);
const metJaar = (d: Date, jaar: number) => (d.getUTCFullYear() === jaar ? formatDag(d) : `${formatDag(d)} ${d.getUTCFullYear()}`);

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#feesten\/(.+)$/)?.[1] ?? '');

// Zonder icoon: het kruis van de site (ook in de webkop), op perkament
const KRUIS = () => <img className="fm-kruis" src="/images/ui/kruis.webp" alt="" width={218} height={256} decoding="async" />;

function Beeld({ id, direct }: { id: string; direct?: boolean }) {
  const src = icoonVan(id);
  return (
    <span className="hm-beeld" aria-hidden="true">
      {src ? <img src={src} alt="" loading={direct ? undefined : 'lazy'} decoding="async" /> : <span className="hm-kader"><KRUIS /></span>}
    </span>
  );
}

/** Een feestregel op de hoofdpagina Feesten (referentie 19-11-2026): links een vaste datumkolom (dag boven de afgekorte
 *  maand, de burgerlijke datum), rechts de naam met de aanvullende informatie kleiner eronder; de hele regel opent het feest. */
function DatumRij({ f, datum, onder }: { f: Feest; datum: Date; onder?: string }) {
  return (
    <li>
      <a className="fm-rij" href={`#feesten/${f.id}`}>
        <span className="fm-rij-datum" aria-hidden="true">
          <b>{String(datum.getUTCDate()).padStart(2, '0')}</b>
          <small>{MAANDEN_KORT[datum.getUTCMonth()]}</small>
        </span>
        <span className="fm-rij-tekst">
          <span className="sr-only">{hoofdletter(formatLang(datum))}: </span>
          <b>{titels(f).titel}</b>
          {onder && <span>{onder}</span>}
        </span>
        <ChevronRight className="fm-rij-pijl" aria-hidden="true" />
      </a>
    </li>
  );
}

function Kaart({ f, onder, klein, direct }: { f: Feest; onder: string; klein?: string; direct?: boolean }) {
  const t = titels(f);
  return (
    <li>
      <a className="hm-kaart fm-kaart" href={`#feesten/${f.id}`}>
        <Beeld id={f.id} direct={direct} />
        <span className="hm-tekst">
          <b>{t.titel}</b>
          <span>{onder}</span>
          {klein && <span className="fm-klein-datum">{klein}</span>}
        </span>
        <ChevronRight className="hm-pijl" aria-hidden="true" />
      </a>
    </li>
  );
}

/** De banner van de pagina Feesten: op de dag van een feest met een eigen icoon hetzelfde beeld als op de detailpagina van
 *  dat feest (lib/feestdagen.ts bannerFeest, volgens de gekozen kalender); anders, en vanaf de dag erna weer, het Laatste
 *  Avondmaal. */
function Banner() {
  const { vandaag, mode } = useApp();
  const feest = bannerFeest(vandaag, mode);
  return (
    <div className={`em-banner fm-banner${feest ? ' is-feest' : ''}`}>
      {feest ? (
        <img src={icoonVan(feest.id)!} alt={`Ikoon: ${titels(feest).titel}`} decoding="async" />
      ) : (
        <img src="/images/banners/feesten.webp" alt="" width={1170} height={657} decoding="async" />
      )}
      <Kop terug="#cycli" merk slim />
      <div className="em-banner-tekst">
        <h1 className="em-titel">Feesten</h1>
        <Sierlijn />
        <p className="am-onder">De heilswerken van Christus</p>
      </div>
    </div>
  );
}

// Zoeken gebeurt in hetzelfde veld op het overzicht: geen sprong naar een ander scherm, zodat het toetsenbord open blijft
function Zoekveld({ zoek, setZoek }: { zoek: string; setZoek: (z: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <label className="vg-hl-zoek fm-zoek">
      <Search aria-hidden="true" />
      <span className="sr-only">Zoek een feest</span>
      <input
        ref={ref}
        type="search"
        value={zoek}
        placeholder="Zoek een feest"
        autoComplete="off"
        enterKeyHint="search"
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        onChange={(e) => setZoek(e.target.value)}
      />
      {zoek && (
        <button type="button" className="fm-wis" aria-label="Zoekopdracht wissen" onClick={() => { setZoek(''); ref.current?.focus(); }}>
          <X aria-hidden="true" />
        </button>
      )}
    </label>
  );
}

// 1. Overzicht
function Overzicht({ alle, groot, zoek, setZoek, verschuiving, setVerschuiving }: {
  alle: FeestItem[];
  groot: FeestItem[];
  zoek: string;
  setZoek: (z: string) => void;
  verschuiving: number;
  setVerschuiving: (v: number) => void;
}) {
  const { vandaag, mode, heiligen } = useApp();
  const dag = addDays(vandaag, verschuiving);
  const info = dagInfo(dag, mode);
  // De feesten van de dag: de kalender (vaste en beweeglijke feesten) en de feesten uit het Heiligenjaar die niet al bij een
  // feest van de site horen.
  const hj = (heiligen?.HEILIGEN[info.kerkKey] ?? []).filter((h) => h.type === 'feast' && !h.needsReview && !GEKOPPELDE_FEESTTEKSTEN.has(h.id));
  const vanDag: Feest[] = [...info.feesten, ...hj.map((h) => ({ id: h.id, naam: h.naam, soort: 'gedachtenis' as const, md: info.kerkKey, rang: 2 }))];
  // Voorproef: de eerstvolgende twee grote feesten
  const voorproef = [...groot].sort((a, b) => a.dagen - b.dagen).slice(0, 2);
  // Komende feesten (geen kleine gedachtenissen) en, op een dag zonder feest, het eerstvolgende
  // De grote feesten uit de voorproef hierboven niet nog eens
  const komend = alle.filter(({ f, dagen }) => dagen > 0 && f.soort !== 'gedachtenis' && !voorproef.some((v) => v.f.id === f.id)).sort((a, b) => a.dagen - b.dagen).slice(0, 5);
  const volgend = vanDag.length ? null : [...alle].filter(({ datum }) => datum > dag).sort((a, b) => a.datum.getTime() - b.datum.getTime())[0];
  // Richting van de laatste stap (ook via het datumveld): de feesten van de nieuwe dag schuiven in vanuit die kant
  const [gezien, setGezien] = useState(verschuiving);
  const [richting, setRichting] = useState<'l' | 'r' | null>(null);
  if (verschuiving !== gezien) {
    setRichting(verschuiving > gezien ? 'r' : 'l');
    setGezien(verschuiving);
  }
  // Vegen over de dag om naar de vorige of volgende te gaan (lib/bladeren.ts): de dag volgt de vinger en glijdt weg, de nieuwe
  // schuift in vanuit dezelfde kant (10-12-2026)
  const dagRef = useRef<HTMLDivElement>(null);
  const veegDag = useVeegBlader(dagRef, () => setVerschuiving(verschuiving - 1), () => setVerschuiving(verschuiving + 1));
  const q = normaliseer(zoek.trim());
  return (
    <section id="feesten" className="am hm fm">
      <Banner />
      <div className="vg-papier hm-papier">
        <Zoekveld zoek={zoek} setZoek={setZoek} />
        {q ? <Resultaten alle={alle} q={q} zoek={zoek} /> : (
        <>
        <div className="hm-kop">
          <h2 className="hm-label">Feesten van de dag</h2>
          {/* Rechts in het kopje, zoals de links bij de andere kopjes: verschijnen schuift niets op */}
          {verschuiving !== 0 && <button type="button" className="hm-vandaag" onClick={() => setVerschuiving(0)}>Vandaag <ChevronRight aria-hidden="true" /></button>}
        </div>
        <div className="hm-dagnav">
          <button type="button" className="hm-stap" aria-label="Vorige dag" onClick={() => setVerschuiving(verschuiving - 1)}><ChevronLeft aria-hidden="true" /></button>
          <label className="hm-datum">
            <span>{hoofdletter(formatLangDitJaar(dag, vandaag))}</span>
            <CalendarDays aria-hidden="true" />
            <input type="date" aria-label="Kies een datum" value={ymd(dag)} onChange={(e) => e.target.value && setVerschuiving(daysBetween(vandaag, parseYmd(e.target.value)))} />
          </label>
          <button type="button" className="hm-stap" aria-label="Volgende dag" onClick={() => setVerschuiving(verschuiving + 1)}><ChevronRight aria-hidden="true" /></button>
        </div>
        <p className="kerk-regel">{kerkRegel(dag, mode)}</p>
        {/* Een schermlezer hoort de dag en hoeveel feesten er zijn */}
        <p className="sr-only" aria-live="polite">{verschuiving === 0 ? '' : `${hoofdletter(formatLang(dag))}: ${vanDag.length === 0 ? 'geen feest' : vanDag.length === 1 ? '1 feest' : `${vanDag.length} feesten`}`}</p>
        <div key={verschuiving} ref={dagRef} className={`hm-dagwissel${richting ? ` is-${richting}` : ''}`} {...veegDag}>
        {vanDag.length ? (
          <ul className="fm-rijen">{vanDag.map((f) => <DatumRij key={f.id} f={f} datum={dag} onder={soortTekst(f)} />)}</ul>
        ) : (
          <>
            <p className="vg-hl-leeg">Voor deze dag staat geen feest in de kalender.</p>
            {volgend && <ul className="fm-rijen"><DatumRij f={volgend.f} datum={volgend.datum} onder="Eerstvolgend feest" /></ul>}
          </>
        )}
        </div>

        <div className="hm-kop fm-kop">
          <h2 className="hm-label">De grote feesten</h2>
          <a href="#feesten/groot">Alle grote feesten <ChevronRight aria-hidden="true" /></a>
        </div>
        {/* Geen onderregel: de kop zegt al dat het de grote feesten zijn (review 11-12-2026) */}
        <ul className="fm-rijen">{voorproef.map(({ f, datum }) => <DatumRij key={f.id} f={f} datum={datum} />)}</ul>

        <div className="hm-kop fm-kop">
          <h2 className="hm-label">Komende feesten</h2>
          <a href="#kalender">Bekijk de kalender <ChevronRight aria-hidden="true" /></a>
        </div>
        {/* Alleen een onderregel als die iets zegt; "Vast feest" en "Vaste gedachtenis" vallen weg */}
        <ul className="fm-rijen">{komend.map(({ f, datum }) => <DatumRij key={f.id} f={f} datum={datum} onder={/^Vast/.test(soortTekst(f)) ? undefined : soortTekst(f)} />)}</ul>
        </>
        )}
        {/* Altijd aanwezig, zodat ook het eerste aantal resultaten wordt voorgelezen */}
        <p className="sr-only" aria-live="polite">{q ? aantalTekst(alle.filter(({ f }) => zoektekst(f).includes(q)).length) : ''}</p>
      </div>
    </section>
  );
}

// 2. Zoekresultaten: op het overzicht zelf, in plaats van de lijsten (een leeg veld toont het overzicht weer)
const aantalTekst = (n: number) => (n === 1 ? '1 resultaat' : `${n} resultaten`);
function Resultaten({ alle, q, zoek }: { alle: FeestItem[]; q: string; zoek: string }) {
  const { vandaag } = useApp();
  const gevonden = alle.filter(({ f }) => zoektekst(f).includes(q));
  return (
    <>
      <div className="hm-kop">
        <h2 className="hm-label">Zoekresultaten</h2>
        <span>{aantalTekst(gevonden.length)}</span>
      </div>
      {gevonden.length === 0 ? (
        <div className="vg-hl-leeg fm-leegblok">
          <p>Geen feest gevonden voor „{zoek.trim()}”. Probeer een deel van de naam.</p>
          <a className="k-knop" href="#feesten/groot">Bekijk de grote feesten</a>
        </div>
      ) : (
        <ul className="hm-lijst">{gevonden.map(({ f, datum }) => <Kaart key={f.id} f={f} onder={titels(f).onder ?? soortTekst(f)} klein={metJaar(datum, vandaag.getUTCFullYear())} />)}</ul>
      )}
    </>
  );
}

// 3. De grote feesten
function Groot({ groot }: { groot: FeestItem[] }) {
  const { vandaag, mode } = useApp();
  const jaar = vandaag.getUTCFullYear();
  // In de volgorde van het kerkelijk jaar (vanaf 1 september): eerst Pascha, dan de vaste feesten op kerkelijke datum, de
  // beweeglijke met hun datum van dit jaar.
  return (
    <Laag className="em-laag fm-laag" label="De grote feesten">
      {/* Smalle banner van de hoofdpagina (21-12-2026) */}
      <div className="em-banner fm-banner is-smal">
        <img src="/images/banners/feesten.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug="#feesten" merk slim />
      </div>
      <div className="fm-laag-papier">
        <h1 className="fm-titel" tabIndex={-1}>De grote feesten</h1>
        <p className="fm-onder">De belangrijkste feesten van het kerkelijk jaar</p>
        <Sierlijn />
        <ul className="hm-lijst">
          {groot.map(({ f, datum }) => (
            <Kaart key={f.id} f={f} direct onder={f.offset !== undefined ? `Beweeglijk · ${metJaar(datum, jaar)}` : metJaar(f.md ? kerkDatum(datum, mode) : datum, jaar)} />
          ))}
        </ul>
      </div>
    </Laag>
  );
}

/** De tekst uit het Heiligenjaar; na een laadfout opnieuw te proberen (een nieuwe poging laadt de maand opnieuw). */
function HjTekst({ id }: { id: string }) {
  const [poging, setPoging] = useState(0);
  return <HjAlineas key={poging} id={id} opnieuw={() => setPoging((p) => p + 1)} />;
}
function HjAlineas({ id, opnieuw }: { id: string; opnieuw: () => void }) {
  const tekst = useHeiligenjaarTekst(id);
  if (!tekst) return <p className="fm-tekst fm-leeg" aria-busy="true">De tekst wordt geladen…</p>;
  const fout = tekst.length === 1 && tekst[0].startsWith('De tekst kon niet worden geladen');
  return (
    <>
      {tekst.map((p, i) => <p key={i} className={`fm-tekst${fout ? ' fm-leeg' : ''}`}>{p}</p>)}
      {fout && <button type="button" className="k-knop" onClick={opnieuw}>Opnieuw proberen</button>}
    </>
  );
}

function Onbekend() {
  return (
    <Laag className="em-laag fm-laag" label="Feest niet gevonden">
      <Kop terug="#feesten" merk slim />
      <div className="fm-laag-papier">
        <h1 className="fm-titel" tabIndex={-1}>Feest niet gevonden</h1>
        <Sierlijn />
        <div className="vg-hl-leeg fm-leegblok">
          <p>Dit feest staat niet (meer) in de lijst.</p>
          <a className="k-knop" href="#feesten/groot">Bekijk de grote feesten</a>
        </div>
      </div>
    </Laag>
  );
}

// 5. Bid met het feest (#feesten/<id>/bid/<n>): het troparion en het Jezusgebed, schermvullend op een beeld van het feest.
// Achtergrond: het analogion-beeld (lib/bidbeelden.ts), zonder eigen beeld het icoon van het feest.
const bidAchtergrond = (id: string) => bidBeeld(id) ?? icoonVan(id);

function FeestBidden({ f, n }: { f: Feest; n?: string }) {
  useSchermAan(true);
  const i = stapIndex(n, 2);
  const feest = `#feesten/${f.id}`;
  // Zoals Bid kort: vegen of Verder bladert, × en Amen vervagen en sluiten; A− en A+ rechtsboven (10-12-2026)
  useStartVan(feest, i === 0);
  const lees = useLeesvoorkeur();
  if (i === null) return <Doorsturen adres={`${feest}/bid/1`} />;
  const titel = titels(f).titel;
  const beeld = bidAchtergrond(f.id);
  return (
    <Laag className="gw gw-bid is-kort is-feest" label={`Bid met het feest: ${titel}, ${i + 1} van 2`}>
      {beeld && <img className="gw-feestbeeld" src={beeld} alt="" decoding="async" />}
      <div className="am-kop">
        <a className="am-terug" href={feest} onClick={sluitNaar(feest)} aria-label="Stoppen en terug naar het feest">×</a>
        <span className="gw-context">{titel}</span>
        <div className="gw-bediening" role="group" aria-label="Leesweergave">
          <button type="button" className="gw-nachtknop gw-aa" onClick={verklein} disabled={lees.min} aria-label="Tekst verkleinen" title="Tekst verkleinen">A<sup>−</sup></button>
          <button type="button" className="gw-nachtknop gw-aa" onClick={vergroot} disabled={lees.max} aria-label="Tekst vergroten" title="Tekst vergroten">A<sup>+</sup></button>
        </div>
      </div>
      <BidVlak key={i} vorige={i === 1 ? `${feest}/bid/1` : undefined} volgende={i === 0 ? `${feest}/bid/2` : undefined}>
        {i === 0 ? (
          <>
            <h1 className="sr-only" tabIndex={-1}>Tropaar</h1>
            <p className="gw-groot gw-troparion">{f.troparion}</p>
            <p className="gw-noot">Tropaar</p>
          </>
        ) : (
          <Jezusgebed />
        )}
      </BidVlak>
      <Bladwijzer
        label="Bladeren door het gebed"
        deel={{ nr: i + 1, aantal: 2 }}
        vorige={i === 1 ? { href: `${feest}/bid/1`, titel: 'Tropaar', onClick: bladerKlik('vorige') } : null}
        volgende={i === 0 ? { href: `${feest}/bid/2`, titel: 'Jezusgebed', onClick: bladerKlik('volgende') } : null}
        amen={i === 1 ? { href: feest, onClick: amenNaar(feest) } : undefined}
      />
    </Laag>
  );
}

/** De lezingen van de eerstvolgende datum van het feest; een tik opent de tekst (zoals in de kalender). */
function Lezingen({ datum }: { datum: Date }) {
  const { rooster, vraagRooster, openLezing } = useApp();
  const dag = ymd(datum);
  useEffect(() => vraagRooster(dag), [dag, vraagRooster]);
  const lezingen = rooster?.[dag] ?? [];
  if (!lezingen.length) return <p className="fm-tekst fm-leeg">{roosterMelding(dag)}</p>;
  return (
    <ul className="fm-lezingen">
      {lezingen.map((l, i) => {
        const ref = vertaalRef(l.ref);
        return (
          <li key={i}>
            <button type="button" className="fm-lezing" onClick={() => openLezing({ ref: l.ref, tag: l.tag, julianKey: julianKey(datum), civil: datum })}>
              <span>
                <small>{vertaalTag(l.tag, ref)}</small>
                <b>{ref}</b>
              </span>
              <ChevronRight aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// 4. Een feest
function Detail({ item, terug }: { item: FeestItem; terug: string }) {
  const { openDag, mode } = useApp();
  const { f, datum } = item;
  const t = titels(f);
  const hjId = FEEST_HEILIGENJAAR[f.id] ?? (f.id.startsWith('hj-') ? f.id : undefined);
  const icoon = icoonVan(f.id);
  return (
    <Laag className="em-laag fm-laag fm-detail" label={t.titel}>
      <Kop terug={terug} merk slim />
      <div className={`fm-icoon${icoon ? '' : ' is-leeg'}`}>
        {icoon ? <img src={icoon} alt={`Ikoon: ${t.titel}`} decoding="async" /> : <span className="hm-kader"><KRUIS /></span>}
      </div>
      <div className="fm-laag-papier">
        <h1 className="fm-titel" tabIndex={-1}>{t.titel}</h1>
        {t.onder && <p className="fm-onder">{t.onder}</p>}
        <p className="fm-soort">{soortTekst(f)}</p>
        <Sierlijn />
        <p className="fm-datum">
          <CalendarDays aria-hidden="true" />
          <span>
            {f.id === 'pascha'
              ? `Eerstvolgend: ${formatLang(datum)}`
              : f.offset !== undefined
                ? `Beweeglijk, met de datum van Pascha; eerstvolgend: ${formatLang(datum)}`
                : `Eerstvolgend: ${(f.md ? formatKerkLang(datum, mode) : formatLang(datum))}`}
          </span>
        </p>
        {/* De toelichting is de betekenis; de langere tekst uit het Heiligenjaar volgt apart na de liturgie */}
        <h2 className="hm-label hm-lijnlabel">Betekenis</h2>
        {f.toelichting ? <p className="fm-tekst">{f.toelichting}</p> : hjId ? <HjTekst id={hjId} /> : <p className="fm-tekst fm-leeg">Voor dit feest is nog geen uitleg beschikbaar.</p>}
        {(f.troparion || f.traditie) && (
          <>
            <h2 className="hm-label hm-lijnlabel">In de liturgie</h2>
            {f.troparion && (
              <>
                <p className="fm-klein">Tropaar</p>
                <blockquote className="fm-troparion">{f.troparion}</blockquote>
                <div className="gw-keuzes fm-bid">
                  <a className="gw-keuze is-hoofd" href={`#feesten/${f.id}/bid/1`}>
                    <b>Bid het tropaar</b>
                    <span className="gw-keuze-onder">Het tropaar en het Jezusgebed</span>
                    <ChevronRight className="gw-keuze-pijl" aria-hidden="true" />
                  </a>
                </div>
              </>
            )}
            {f.traditie && <p className="fm-tekst"><b>Gebruiken:</b> {f.traditie}</p>}
          </>
        )}
        <h2 className="hm-label hm-lijnlabel">Lezingen</h2>
        <Lezingen datum={datum} />
        {f.toelichting && hjId && (
          <>
            <h2 className="hm-label hm-lijnlabel">Uit het Heiligenjaar</h2>
            <HjTekst id={hjId} />
          </>
        )}
        <div className="fm-links">
          {f.id === 'pascha' && <a className="k-knop is-breed gm-knop" href="#pascha">Naar de Paschacyclus <ChevronRight aria-hidden="true" /></a>}
          {f.id === 'kerstmis' && <a className="k-knop is-breed gm-knop" href="#geboorte">Naar de Geboortecyclus <ChevronRight aria-hidden="true" /></a>}
          <button type="button" className="k-knop is-breed gm-knop" onClick={() => openDag(ymd(datum))}>Bekijk deze dag in de kalender <ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
    </Laag>
  );
}

export default function FeestenMobiel({ alle, groot }: { alle: FeestItem[]; groot: FeestItem[] }) {
  const onderdeel = useOnderdeel();
  // Zoekopdracht en gekozen dag blijven bewaard zolang de pagina open is (ook bij terugkeer uit een feest).
  const [zoek, setZoek] = useState('');
  const [verschuiving, setVerschuiving] = useState(0);
  const lijst = onderdeel === '' || onderdeel === 'zoek' || onderdeel === 'groot';
  // #feesten/<id> of #feesten/<id>/bid/<n> (bidden met het feest, alleen met een troparion)
  const [id, sub, n] = onderdeel.split('/');
  const item = !lijst ? alle.find(({ f }) => f.id === id) : undefined;
  const bidden = item && sub === 'bid' && item.f.troparion;
  // Terug uit een feest gaat naar de lijst waar het feest geopend werd (overzicht, zoekresultaten of de grote feesten).
  const [herkomst, setHerkomst] = useState('');
  if (lijst && herkomst !== onderdeel) setHerkomst(onderdeel);
  return (
    <>
      <Overzicht alle={alle} groot={groot} zoek={zoek} setZoek={setZoek} verschuiving={verschuiving} setVerschuiving={setVerschuiving} />
      {/* De lijst blijft onder een geopend feest staan: terug kom je op dezelfde plek */}
      {/* Oude links naar het zoekscherm: zoeken staat nu op het overzicht */}
      {onderdeel === 'zoek' && <Doorsturen adres="#feesten" />}
      {(onderdeel === 'groot' || (item && herkomst === 'groot')) && <Groot groot={groot} />}
      {item && <Detail key={item.f.id} item={item} terug={herkomst ? `#feesten/${herkomst}` : '#feesten'} />}
      {bidden && <FeestBidden f={item.f} n={n} />}
      {item && sub && !bidden && <Doorsturen adres={`#feesten/${item.f.id}`} />}
      {!lijst && !item && <Onbekend />}
    </>
  );
}
