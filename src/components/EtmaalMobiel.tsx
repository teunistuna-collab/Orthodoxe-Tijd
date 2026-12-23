import { hashNu } from '../lib/adres';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../lib/context';
import { ETMAAL_INFO, ETMAAL_INLEIDING } from '../lib/cyclusTeksten';
import { useDienstNu } from '../lib/gebedstijden';
import { naamVan, serviceConfig, slugVan, type ServiceMapping } from '../lib/etmaal';
import { OPEN_DIENST_EVENT } from '../lib/events';
import { gaNaar, terugNaarGroep, volgendeVan, vorigeVan } from '../lib/navigatie';
import { herkomstVan, vorigeAdres } from '../lib/vorigAdres';
import { Kop, Laag, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import Psalterlezing from './Psalterlezing';
import DienstTekst from './DienstTekst';
import Gebedsweg, { Dienstweg, Doorsturen } from './Gebedsweg';
import { DIENSTEN, bidPad, type DienstSleutel } from '../lib/gebedsweg';

// De vier blokken van Etmaal: een rij is een korte bidvorm (sleutel uit DIENSTEN) of een uur (titel uit serviceConfig)
const BLOKKEN = [
  { titel: 'Bidden in de avond', rijen: ['Vespers', 'avondgebed', 'Completen'] },
  { titel: 'Bidden in de nacht', rijen: ['Middernachtdienst'] },
  { titel: 'Bidden in de ochtend', rijen: ['Metten', 'ochtendgebed', 'Eerste Uur'] },
  { titel: 'Bidden overdag', rijen: ['Derde Uur', 'Zesde Uur', 'Negende Uur'] },
];
import { SIERKRUIS } from './symbolen';
import './etmaal-mobiel.css';

// Etmaal op mobiel (< 768 px), volgens de goedgekeurde mock-up (09-etmaal), vier weergaven via het adres:
//   #etmaal                    1. overzicht: banner, het actuele gebedsuur, de acht diensten en de verdieping
//   #etmaal/<dienst>           2. de dienst: sfeerbeeld, "Psalmen en gebeden van dit uur" (eerst) en "Over dit moment"
//   #etmaal/<dienst>/over      3. over dit moment (leesweergave)
//   #etmaal/<dienst>/bid…      4. de gebedsweg: begin van het uur, bidden, afsluiting (Gebedsweg.tsx); ook vanaf Vandaag,
//                                 Bidden en een herinnering. Het oude #etmaal/<dienst>/psalmen[/<nr>] stuurt hierheen door.
//   #etmaal/lees/<onderwerp>   een verdieping (ETMAAL_INFO)
// Inhoud alleen uit de site: lib/etmaal.ts (diensten, tijden, hoofdgedachtenis, kernvers, psalmen) en
// lib/cyclusTeksten.ts (ETMAAL_INFO); bij "Over dit moment" ook de diensttekst uit de PDF, zoals op desktop. Beelden: de aangeleverde kapellen, het
// klooster en het gebedenboek (public/images/etmaal/mobiel), alleen bijgesneden zodat er geen figuren in beeld staan.

const BEELD = '/images/etmaal/mobiel';

const DIENSTEN_TABEL = ETMAAL_INFO.diensten.sections?.[0];
const ORIENTATIE = DIENSTEN_TABEL?.paragraphs?.[0]?.split(/(?<=\.)\s+/).pop() ?? '';
const momentVan = (d: ServiceMapping) => DIENSTEN_TABEL?.table?.rows.find((r) => r[0] === d.title)?.[1];
// Eigen beeld per uur (officiebeelden, aangeleverd 15-12-2026): staand 864 × 1024, zonder tekst; de titel staat erover.
const beeldVan = (d: ServiceMapping) => ({ src: `/images/etmaal/uur/${slugVan(d)}.webp`, b: 864, h: 1024 });

type InfoKey = keyof typeof ETMAAL_INFO;
const VERDIEPING: { key: InfoKey; titel: string }[] = [
  { key: 'wat', titel: 'Wat is het etmaal?' },
  { key: 'diensten', titel: 'De liturgische diensten' },
  { key: 'betekenis', titel: 'De betekenis in ons leven' },
  { key: 'praktisch', titel: 'Praktisch' },
];

// Bidden met de Vroege Kerk: online sinds 17-12-2026 (false = alleen in de ontwikkelversie)
const DIENSTEN_AAN = true;

// Bidden of Ontdek, gelezen na de paginawissel in App (die de groep bijhoudt)
const useTerugNaarGroep = () => useSyncExternalStore((f) => volgHash(() => queueMicrotask(f)), terugNaarGroep);
const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#etmaal\/(.+)$/)?.[1] ?? '');

/** De vier blokken met de diensten (opzet Bidden met de Vroege Kerk, 17-12-2026), op Bidden: een tik opent het gebed.
 *  Het Ochtend- en Avondgebed staan als korter alternatief bij de Metten en de Vespers. */
export function UrenBlokken({ nu }: { nu: ServiceMapping }) {
  return (
    <>
        {BLOKKEN.map((blok) => (
          <section key={blok.titel}>
            <h2 className="am-label em-kop">{blok.titel}</h2>
            <ol className="em-lijst cy-lijst">
              {blok.rijen.map((r) => {
                if (r in DIENSTEN) {
                  if (!DIENSTEN_AAN) return null;
                  const g = DIENSTEN[r as DienstSleutel];
                  return (
                    <li key={r}>
                      <a href={bidPad(r)}>
                        {/* Alleen "Korter alternatief voor …": een eigen naam naast Vespers of Metten verwarde (17-12-2026) */}
                        <span className="cy-tekst">
                          <b>{g.onder}</b>
                        </span>
                        <ChevronRight className="am-pijl" aria-hidden="true" />
                      </a>
                    </li>
                  );
                }
                const d = serviceConfig.find((x) => x.title === r)!;
                return (
                  <li key={r}>
                    <a className={d === nu ? 'is-nu' : undefined} href={bidPad(slugVan(d))} aria-current={d === nu ? 'time' : undefined}>
                      <span className="cy-tekst">
                        <b>{naamVan(d)}{d === nu && <span className="cy-nu"><span className="cy-kruis" aria-hidden="true">{SIERKRUIS}</span>nu</span>}</b>
                        {d === nu && <span>{d.hoofdgedachtenis}</span>}
                      </span>
                      <ChevronRight className="am-pijl" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
    </>
  );
}

/** Bidden > Gebedsuren (#bidden/uren, 17-12-2026): een eigen scherm met alle uren, zodat Bidden zelf rustig blijft. */
export function UrenKeuze({ nu }: { nu: ServiceMapping }) {
  return (
    <Laag className="em-laag em-uren" label="Gebedsuren">
      <section id="gebedsuren" className="am em">
        <div className="em-banner">
          <img src={`${BEELD}/etmaal-kop.webp`} alt="" width={1248} height={1024} decoding="async" />
          <Kop terug="#bidden" merk slim />
          <div className="em-banner-tekst">
            <h1 className="em-titel" tabIndex={-1}>Gebedsuren</h1>
            <p className="am-onder">Bid de uren van dag en nacht</p>
            <Sierlijn />
          </div>
        </div>
        <div className="em-papier">
          <UrenBlokken nu={nu} />
        </div>
      </section>
    </Laag>
  );
}

// De acht uren in de volgorde van de blokken (voor "Over dit moment" op Etmaal)
const UREN = BLOKKEN.flatMap((b) => b.rijen).flatMap((r) => serviceConfig.filter((d) => d.title === r));

// 1. Overzicht
function Overzicht({ nu }: { nu: ServiceMapping }) {
  const terug = useTerugNaarGroep();
  return (
    <section id="etmaal" className="am em">
      <div className="em-banner">
        {/* Eigen kop voor Etmaal (15-12-2026): raam met avondlicht en een olielamp; de kapel met lamp blijft bij Pascha */}
        <img src={`${BEELD}/etmaal-kop.webp`} alt="" width={1248} height={1024} decoding="async" />
        <Kop terug={terug} merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Etmaal</h1>
          <p className="am-onder">Over de uren van de dag</p>
          <Sierlijn />
        </div>
      </div>
      <div className="em-papier">
        {/* Bidden van de uren staat sinds 17-12-2026 op Bidden (UrenBlokken); hier alleen de achtergrond: per uur
            "Over dit moment" en de verdieping */}
        <section>
          <h2 className="am-label em-kop">De uren</h2>
          <ol className="em-lijst cy-lijst">
            {UREN.map((d) => (
              <li key={d.title}>
                <a className={d === nu ? 'is-nu' : undefined} href={`#etmaal/${slugVan(d)}/over`} aria-current={d === nu ? 'time' : undefined}>
                  <span className="cy-tekst">
                    <b>{naamVan(d)}</b>
                    <span>{d.hoofdgedachtenis}</span>
                  </span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>
        {/* Verdieping met een eigen kop, zodat het niet bij Bidden overdag lijkt te horen (17-12-2026) */}
        <section>
          <h2 className="am-label em-kop">Verdieping</h2>
          <ul className="em-lijst cy-lijst">
            {VERDIEPING.map(({ key, titel }) => (
              <li key={key}>
                <a href={`#etmaal/lees/${key}`}>
                  <span className="cy-tekst"><b>{titel}</b></span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

// 2. De dienst
function Dienst({ d }: { d: ServiceMapping }) {
  const slug = slugVan(d);
  // Kwam je van buiten Etmaal (Vandaag, Bidden, Ontdek, zoeken), dan gaat Terug daarheen terug; ook nadat je vanuit
  // deze dienst hebt gebeden of "Over dit moment" las. Vanuit het overzicht (of rechtstreeks geopend): naar Etmaal.
  const [herkomst] = useState(() => herkomstVan(`#etmaal/${slug}`, '#etmaal'));
  return (
    <Laag className="em-laag em-dienst" label={naamVan(d)}>
      {/* Het merk alleen op het overzicht, niet op elk uur (10-12-2026) */}
      <Kop terug={herkomst} slim />
      <div className="em-dienst-beeld">
        <img src={beeldVan(d).src} alt="" width={beeldVan(d).b} height={beeldVan(d).h} decoding="async" />
        <div className="em-dienst-tekst">
          <h1 className="em-titel" tabIndex={-1}>{naamVan(d)}</h1>
          <Sierlijn />
          <p className="em-dienst-onder">{d.hoofdgedachtenis}</p>
        </div>
      </div>
      <div className="em-kaarten">
        {/* Eerst bidden: een gewone knop (17-12-2026, was een kaart in omlijsting), daaronder de achtergrond */}
        <a className="em-bid" href={bidPad(slug)}>Begin met bidden</a>
        <a className="em-kaart em-over" href={`#etmaal/${slug}/over`}>
          <span className="em-kaart-kruis">{SIERKRUIS}</span>
          <span className="em-kaart-tekst">
            <b>Over dit moment</b>
            <span>De betekenis en achtergrond van dit gebedsuur</span>
          </span>
          <ChevronRight className="am-pijl" aria-hidden="true" />
        </a>
      </div>
      {/* Onderbanner per uur (aangeleverd 30-10-2026) staat voorlopig uit (15-12-2026); beelden staan in /images/etmaal/onder/:
          <img className="em-klooster" src={`/images/etmaal/onder/${slug}.webp`} alt="" width={900} height={507} decoding="async" /> */}
    </Laag>
  );
}

// 3. Over dit moment
function Over({ d }: { d: ServiceMapping }) {
  const moment = momentVan(d);
  const kernvers = d.kernvers.reference.replace('Psalm Kernvers:', 'Psalm');
  return (
    <LeesWeergave slim className="em-laag em-lees" titel={naamVan(d)} ondertitel="Over dit moment" onder={d.hoofdgedachtenis} terug="#etmaal" deelPad={`etmaal/${slugVan(d)}/over`} boven={<span className="em-ornament">{SIERKRUIS}</span>}>
      {moment && (
        <section>
          <h2>Plaats in het etmaal</h2>
          <p>Schematisch moment: {moment}. {ORIENTATIE}</p>
        </section>
      )}
      <section>
        <h2>Kernvers</h2>
        <blockquote className="am-lees-citaat em-kernvers">
          {d.kernvers.verses.map((v) => <span key={v}>{v}</span>)}
          <cite>{kernvers}</cite>
        </blockquote>
      </section>
      <section>
        <h2>Psalmen van dit moment</h2>
        <p className="em-psalmlinks">
          {d.psalms.map((p, i) => (
            <span key={p.title}>
              {i > 0 && ', '}
              <a href={`#psalmen/${p.title.replace('Psalm ', '')}`}>{p.title}</a>
            </span>
          ))}
        </p>
      </section>
      {/* De dienst zelf, zoals in het dienstvenster op desktop (de PDF van de dienst) */}
      <section className="em-dienst-pdf">
        <h2>Bij deze dienst</h2>
        <DienstTekst dienst={d} />
      </section>
    </LeesWeergave>
  );
}

// 4. De gebedsweg (Gebedsweg.tsx). Terug vanaf het begin gaat naar waar je vandaan kwam (Vandaag, Bidden) of naar de
// pagina van het uur; per uur onthouden, zodat het ook klopt na het bidden.
const gebedHerkomst = new Map<string, string>();
/** Waar Terug heen gaat vanaf het begin van een gebed (een uur of een dienst): de plek buiten Etmaal waarvandaan het werd
 *  geopend, anders `standaard`; en of dat een echte stap terug in de geschiedenis is (slim). */
function useBidTerug(slug: string, standaard: string) {
  const [terug] = useState(() => {
    const v = vorigeAdres();
    if (!v.startsWith(`#etmaal/${slug}/bid/`)) {
      if (v && !v.startsWith('#etmaal')) gebedHerkomst.set(slug, v);
      else gebedHerkomst.delete(slug);
    }
    return gebedHerkomst.get(slug) ?? standaard;
  });
  // Alleen als je rechtstreeks van `terug` kwam is Terug een echte stap terug in de geschiedenis. Per weergave bepaald:
  // na het bidden (× of Amen) ligt er een stap van het gebed tussen, dan gaat Terug direct naar `terug`.
  return { terug, slim: vorigeAdres() === terug };
}

function DienstIngang({ sleutel, pad }: { sleutel: DienstSleutel; pad: string[] }) {
  const { terug, slim } = useBidTerug(sleutel, '#bidden');
  return <Dienstweg sleutel={sleutel} pad={pad} terug={terug} slim={slim} />;
}

function BidIngang({ d, pad }: { d: ServiceMapping; pad: string[] }) {
  const { vandaagYmd, mode } = useApp();
  const slug = slugVan(d);
  const kathisma = d.title === 'Metten' ? 'metten' : d.title === 'Vespers' ? 'vespers' : null;
  const { terug, slim } = useBidTerug(slug, '#bidden');
  return (
    <Gebedsweg
      d={d}
      pad={pad}
      terug={terug}
      slim={slim}
      extra={
        kathisma && (
          <section className="em-kathisma" aria-labelledby="em-kathisma-kop">
            <h2 id="em-kathisma-kop" className="am-label">Kathisma’s bij dit moment</h2>
            <Psalterlezing datum={vandaagYmd} mode={mode} dienst={kathisma} inGebed />
          </section>
        )
      }
    />
  );
}

// Een verdieping (bijv. "Over de gebedsuren" vanuit Ontdek): Terug gaat naar die ingang, anders naar Etmaal.
function EtmaalLees({ info }: { info: InfoKey }) {
  // Eén herkomst voor alle hoofdstukken: na "Volgende" gaat Terug nog naar de ingang (bijv. Ontdek)
  const [terug] = useState(() => herkomstVan('#etmaal/lees', '#etmaal', (v) => v.startsWith('#etmaal/lees/')));
  return (
    <LeesWeergave volgende={volgendeVan(VERDIEPING, info, 'etmaal')} vorige={vorigeVan(VERDIEPING, info, 'etmaal')} slim className="em-laag em-lees" titel={ETMAAL_INFO[info].title} ondertitel={ETMAAL_INFO[info].subtitle} onder={ETMAAL_INLEIDING[info]} terug={terug} deelPad={`etmaal/lees/${info}`} boven={<span className="em-ornament">{SIERKRUIS}</span>}>
      <PopupTekst inhoud={ETMAAL_INFO[info]} />
      {/* Van buiten Etmaal (Ontdek): verder naar de uren zelf en de andere verdiepingen */}
      {terug !== '#etmaal' && (
        <ul className="em-lijst em-verder">
          <li>
            <a href="#etmaal">
              <span>Alle gebedsuren en verdieping</span>
              <ChevronRight className="am-pijl" aria-hidden="true" />
            </a>
          </li>
        </ul>
      )}
    </LeesWeergave>
  );
}

export default function EtmaalMobiel() {
  const onderdeel = useOnderdeel();
  const nu = useDienstNu();
  // Vandaag opent het gebedsuur van nu: op mobiel direct het begin van de gebedsweg.
  useEffect(() => {
    const opDienst = (e: Event) => {
      const d = serviceConfig.find((s) => s.title === (e as CustomEvent<string>).detail);
      if (d) gaNaar(`etmaal/${slugVan(d)}/bid`);
    };
    window.addEventListener(OPEN_DIENST_EVENT, opDienst);
    return () => window.removeEventListener(OPEN_DIENST_EVENT, opDienst);
  }, []);

  const delen = onderdeel.split('/');
  const [eerste, tweede] = delen;
  const dienst = serviceConfig.find((d) => slugVan(d) === eerste);
  const info = eerste === 'lees' && tweede && tweede in ETMAAL_INFO ? (tweede as InfoKey) : null;
  const dienstdeel = DIENSTEN_AAN && eerste in DIENSTEN ? (eerste as DienstSleutel) : null;
  return (
    <>
      <Overzicht nu={nu} />
      {dienst && !tweede && <Dienst d={dienst} />}
      {dienst && tweede === 'over' && <Over d={dienst} />}
      {/* key: een ander uur krijgt een eigen terugadres (anders bleef dat van het eerst geopende uur staan) */}
      {dienst && tweede === 'bid' && <BidIngang key={slugVan(dienst)} d={dienst} pad={delen.slice(2)} />}
      {dienst && tweede === 'psalmen' && <Doorsturen adres={bidPad(slugVan(dienst))} />}
      {info && <EtmaalLees key={info} info={info} />}
      {dienstdeel && tweede === 'bid' && <DienstIngang key={dienstdeel} sleutel={dienstdeel} pad={delen.slice(2)} />}
      {dienstdeel && tweede !== 'bid' && <Doorsturen adres={bidPad(dienstdeel)} />}
    </>
  );
}
