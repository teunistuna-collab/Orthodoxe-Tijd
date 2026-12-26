import { hashNu } from '../lib/adres';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { BookOpen, ChevronRight, Search, X } from 'lucide-react';
import { FILTERS, OMSLAGEN_AAN, PLANKEN, boekOmslag, laadBoeken, onderwerpen, tijdelijkeOmslag, zoekBoeken, type Boek } from '../lib/boeken';
import { useFavorieten } from '../lib/favorieten';
import { Kop, Laag, Sierlijn } from './MobielLaag';
import Boekvenster from './Boekvenster';
import { rustig } from '../lib/sluiten';
import { vervangAdres, vorigeAdres } from '../lib/vorigAdres';
import Laadregels from './Laadregels';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './feesten-mobiel.css';
import './meer-mobiel.css';
import './instellingen-mobiel.css';
import './boeken-mobiel.css';
import './boekenkast.css';

// De boekenbibliotheek op mobiel (mock-up boeken), met een eigen adres per scherm: #boeken (overzicht met zoeken,
// filters en de boekenkast), #boeken/alle (de hele catalogus), #boeken/lijst (Mijn boekenlijst) en #boeken/<slug>
// (een boek). Gegevens: lib/boeken.ts. Bewaren: dezelfde favorieten als psalmen en gebeden (lib/favorieten.ts, op dit
// toestel), met de sleutel "boeken/<slug>". Omslagen: voorlopig een vaste plek in perkament (Omslag), zie OMSLAGEN_AAN.

const pad = (b: Boek) => `boeken/${b.slug}`;

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#boeken\/(.+)$/)?.[1] ?? '');

/** De omslag in vaste verhouding 2 : 3. Zolang de echte omslagen uit staan: de tijdelijke afbeelding van de categorie
 *  (lib/boeken.ts), anders een rustig perkamentvlak met een boeksymbool. */
function Omslag({ boek }: { boek: Boek }) {
  const echt = (OMSLAGEN_AAN || boek.omslag?.startsWith('/')) && boek.omslag;
  const src = echt ? boek.omslag : tijdelijkeOmslag(boek);
  return (
    <span className={`bkm-omslag${src && !echt ? ' is-tijdelijk' : ''}`} data-omslag={boek.slug} aria-hidden="true">
      {/* Zacht verschijnen zodra de omslag geladen is (boeken-mobiel.css) */}
      {src ? <img src={src} alt="" loading="lazy" decoding="async" onLoad={(e) => e.currentTarget.classList.add('is-geladen')} /> : <BookOpen strokeWidth={1.1} />}
    </span>
  );
}

// Het label: de gekozen categorie als het boek daarin valt, anders de eerste
const labelVan = (boek: Boek, filter?: string) => {
  const cat = FILTERS.find((f) => f.id === filter)?.categorie;
  return cat && boek.categorieen.includes(cat) ? cat : onderwerpen(boek)[0];
};

// De boekenkast: vier planken met drie boeken (24-12-2026). "Alle 11" toont alle boeken over dat onderwerp, net als de knop bovenaan.
function Kast({ boeken, bewaard, kies }: { boeken: Boek[]; bewaard: string[]; kies: (filter: string) => void }) {
  // De letters van de bladzijde alvast laden: gebeurt dat pas bij het eerste boek, dan hapert het openslaan
  useEffect(() => {
    const letter = getComputedStyle(document.documentElement).getPropertyValue('--font-lees') || 'serif';
    for (const stijl of ['italic 400', '400', '600']) document.fonts?.load(`${stijl} 16px ${letter}`).catch(() => undefined);
  }, []);
  return (
    <div className="bkk">
      <div className="bkk-hout bkk-kroon" aria-hidden="true" />
      {PLANKEN.map(({ naam, filter, boeken: slugs }) => (
        <section key={naam} className="bkk-plank" aria-label={naam}>
          <div className="bkk-kop">
            <h2>{naam}</h2>
            {filter && <button type="button" className="bkk-alle" aria-label={`Alle boeken: ${naam}`} onClick={() => kies(filter)}>Alle {zoekBoeken(boeken, '', filter).length} <ChevronRight aria-hidden="true" /></button>}
          </div>
          <ul className="bkk-rij">
            {slugs.map((s) => boeken.find((b) => b.slug === s)).filter((b) => b !== undefined).map((b) => (
              <li key={b.slug}><a className={`bkk-boek${bewaard.includes(pad(b)) ? ' is-bewaard' : ''}`} data-omslag={b.slug} href={`#${pad(b)}`} aria-label={`${b.titel}, ${b.auteur}${bewaard.includes(pad(b)) ? ', bewaard' : ''}`}><img src={boekOmslag(b)} alt="" decoding="async" /></a></li>
            ))}
          </ul>
          <div className="bkk-hout" aria-hidden="true" />
        </section>
      ))}
    </div>
  );
}

function Rij({ boek, filter }: { boek: Boek; filter?: string }) {
  const label = labelVan(boek, filter);
  return (
    <li>
      <a className="bkm-rij" href={`#${pad(boek)}`}>
        <Omslag boek={boek} />
        <span className="bkm-rij-tekst">
          <b>{boek.titel}</b>
          <span className="bkm-auteur">{boek.auteur}</span>
          <span className="bkm-samenvatting">{boek.samenvatting}</span>
          {label && <span className="bkm-label">{label}</span>}
        </span>
        <ChevronRight className="hm-pijl" aria-hidden="true" />
      </a>
    </li>
  );
}

// De eerste knop toont op het overzicht de aanbevolen boeken, in de bibliotheek alle boeken
// Alle onderwerpen op één regel die je opzij schuift (26-12-2026); het gekozen onderwerp schuift naar het midden
function Filters({ filter, setFilter, eerste }: { filter: string; setFilter: (f: string) => void; eerste: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rij = ref.current;
    const knop = rij?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (rij && knop) rij.scrollTo({ left: knop.offsetLeft - (rij.clientWidth - knop.offsetWidth) / 2, behavior: rustig() ? 'instant' : 'smooth' });
  }, [filter]);
  return (
    <div ref={ref} className="k-onderwerpen bkm-onderwerpen" role="group" aria-label="Onderwerp">
      {FILTERS.map((f) => (
        <button key={f.id} type="button" className="k-onderwerp" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.id === 'alle' ? eerste : f.label}</button>
      ))}
    </div>
  );
}
const aantal = (n: number) => (n === 1 ? '1 boek' : `${n} boeken`);

function Zoekveld({ zoek, setZoek }: { zoek: string; setZoek: (z: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <label className="vg-hl-zoek fm-zoek">
      <Search aria-hidden="true" />
      <span className="sr-only">Zoek een boek</span>
      <input ref={ref} type="search" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="Zoek een boek" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
      {zoek && (
        <button
          type="button"
          className="fm-wis"
          aria-label="Zoekopdracht wissen"
          onClick={() => {
            setZoek('');
            ref.current?.focus();
          }}
        >
          <X aria-hidden="true" />
        </button>
      )}
    </label>
  );
}

// 1. Overzicht
function Overzicht({ boeken, fout, opnieuw, lijst, bewaard, zoek, setZoek, filter, setFilter }: { boeken: Boek[] | null; fout: boolean; opnieuw: () => void; lijst: number; bewaard: string[]; zoek: string; setZoek: (z: string) => void; filter: string; setFilter: (f: string) => void }) {
  const wis = () => {
    setZoek('');
    setFilter('alle');
  };
  const gefilterd = boeken && (zoek.trim() || filter !== 'alle') ? zoekBoeken(boeken, zoek, filter) : null;
  const zoekRef = useRef<HTMLDivElement>(null);
  const kies = (f: string) => {
    setFilter(f);
    zoekRef.current?.scrollIntoView({ block: 'start' });
  };
  return (
    <section id="boeken" className="am hm bkm">
      <div className="em-banner vg-ontdek-banner bkm-banner">
        <img src="/images/banners/boeken.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug="#meer" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Boeken</h1>
          <Sierlijn />
          <p className="am-onder">Een kleine Orthodoxe bibliotheek</p>
        </div>
      </div>
      <div ref={zoekRef} className="vg-papier hm-papier">
        <Zoekveld zoek={zoek} setZoek={setZoek} />
        <Filters filter={filter} setFilter={setFilter} eerste="Aanbevolen" />
        {/* Een schermlezer hoort alleen het aantal, niet de hele lijst */}
        <p className="sr-only" aria-live="polite">{gefilterd ? aantal(gefilterd.length) : ''}</p>
        {!boeken ? (
          <Laden fout={fout} opnieuw={opnieuw} />
        ) : gefilterd ? (
          <section aria-label="Gevonden boeken">
            <div className="hm-kop">
              <h2 className="hm-label">{zoek.trim() ? 'Gevonden' : FILTERS.find((f) => f.id === filter)?.label}</h2>
              <span>{aantal(gefilterd.length)}</span>
            </div>
            {gefilterd.length ? <ul className="bkm-lijst">{gefilterd.map((b) => <Rij key={b.slug} boek={b} filter={filter} />)}</ul> : <GeenResultaat filter={filter} wis={wis} />}
          </section>
        ) : (
          <Kast boeken={boeken} bewaard={bewaard} kies={kies} />
        )}
        {/* De ingangen blijven, ook tijdens zoeken of filteren */}
        {boeken && (
            /* Zelfde rijen als op Meer (ov-rij zonder beeld), links uitgelijnd (9-12-2026) */
            <ul className="ov-lijst bkm-ingangen">
              <li>
                <a className="ov-rij is-zonder-beeld" href="#boeken/alle">
                  <span className="ov-tekst"><b>De hele bibliotheek</b><span>{boeken.length} boeken</span></span>
                  <ChevronRight className="ov-pijl" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a className="ov-rij is-zonder-beeld" href="#boeken/lijst">
                  <span className="ov-tekst"><b>Mijn boekenlijst</b><span>{lijst === 0 ? 'Nog geen boeken bewaard' : `${aantal(lijst)} bewaard`}</span></span>
                  <ChevronRight className="ov-pijl" aria-hidden="true" />
                </a>
              </li>
            </ul>
        )}
      </div>
    </section>
  );
}

function Laden({ fout, opnieuw }: { fout: boolean; opnieuw: () => void }) {
  return fout ? (
    <div className="vg-hl-leeg bkm-leeg">
      <p>De boeken konden niet worden geladen.</p>
      <button type="button" className="k-knop" onClick={opnieuw}>Opnieuw proberen</button>
    </div>
  ) : (
    <Laadregels melding="De boeken worden geladen…" />
  );
}

function GeenResultaat({ filter, wis }: { filter: string; wis: () => void }) {
  return (
    <div className="vg-hl-leeg bkm-leeg">
      <p>Geen boek gevonden. Probeer een ander woord{filter !== 'alle' ? ' of een andere categorie' : ''}.</p>
      <button type="button" className="k-knop" onClick={wis}>Wis zoekopdracht</button>
    </div>
  );
}

// 2. De hele bibliotheek (met zoeken en categorieën), of Mijn boekenlijst
function Lijst({ titel, onder, boeken, leeg, zoeken }: { titel: string; onder: string; boeken: Boek[]; leeg: ReactNode; zoeken?: { zoek: string; setZoek: (z: string) => void; filter: string; setFilter: (f: string) => void } }) {
  const getoond = zoeken ? zoekBoeken(boeken, zoeken.zoek, zoeken.filter) : boeken;
  const gefilterd = !!zoeken && (zoeken.zoek.trim() !== '' || zoeken.filter !== 'alle');
  return (
    <Laag className="em-laag fm-laag bkm-laag" label={titel}>
      <Kop terug="#boeken" merk slim />
      <div className="fm-laag-papier">
        <h1 className="fm-titel" tabIndex={-1}>{titel}</h1>
        <p className="fm-onder">{gefilterd ? `${aantal(getoond.length)} van ${boeken.length}` : onder}</p>
        <Sierlijn />
        {zoeken && (
          <>
            <Zoekveld zoek={zoeken.zoek} setZoek={zoeken.setZoek} />
            <Filters filter={zoeken.filter} setFilter={zoeken.setFilter} eerste="Alle" />
            <p className="sr-only" aria-live="polite">{gefilterd ? aantal(getoond.length) : ''}</p>
          </>
        )}
        {getoond.length ? (
          <ul className="bkm-lijst">{getoond.map((b) => <Rij key={b.slug} boek={b} filter={zoeken?.filter} />)}</ul>
        ) : zoeken ? (
          <GeenResultaat filter={zoeken.filter} wis={() => { zoeken.setZoek(''); zoeken.setFilter('alle'); }} />
        ) : (
          <div className="vg-hl-leeg bkm-leeg">{leeg}</div>
        )}
      </div>
    </Laag>
  );
}

// 3. Een boek (Boekvenster.tsx) ligt over de lijst, zodat zoekopdracht, filter en plek eronder blijven staan. Het adres blijft
// #boeken/<boek>, dus delen en een gedeelde link werken. Kwam je van de lijst, dan bij sluiten de stap(pen) terug (ook die van
// het venster zelf); anders (gedeelde link) de lijst op dit adres.
function sluitBoek(terug: string) {
  if (vorigeAdres() === terug) history.go((history.state as { otPopup?: boolean } | null)?.otPopup ? -2 : -1);
  else vervangAdres(terug);
}

function Onbekend() {
  return (
    <Laag className="em-laag fm-laag bkm-laag" label="Boek niet gevonden">
      <Kop terug="#boeken" merk slim />
      <div className="fm-laag-papier">
        <h1 className="fm-titel" tabIndex={-1}>Boek niet gevonden</h1>
        <Sierlijn />
        <div className="vg-hl-leeg bkm-leeg">
          <p>Dit boek staat niet (meer) in de bibliotheek.</p>
          <a className="k-knop" href="#boeken/alle">Naar de hele bibliotheek</a>
        </div>
      </div>
    </Laag>
  );
}

export default function BoekenMobiel() {
  const onderdeel = useOnderdeel();
  const favorieten = useFavorieten();
  const [boeken, setBoeken] = useState<Boek[] | null>(null);
  const [fout, setFout] = useState(false);
  useEffect(() => {
    laadBoeken().then(setBoeken, () => setFout(true));
  }, []);
  // Na een laadfout opnieuw proberen (laadBoeken begint dan opnieuw)
  const laad = useCallback(() => {
    setFout(false);
    laadBoeken().then(setBoeken, () => setFout(true));
  }, []);
  // Zoekopdracht en filter blijven staan als je een boek opent en terugkomt; Terug uit een boek gaat naar waar je vandaan kwam.
  const [zoek, setZoek] = useState('');
  const [filter, setFilter] = useState('alle');
  const [herkomst, setHerkomst] = useState('');
  const lijstScherm = onderdeel === '' || onderdeel === 'alle' || onderdeel === 'lijst';
  if (lijstScherm && herkomst !== onderdeel) setHerkomst(onderdeel);
  const boek = !lijstScherm ? boeken?.find((b) => b.slug === onderdeel) : undefined;
  const bewaard = (boeken ?? []).filter((b) => favorieten.includes(pad(b)));
  return (
    <>
      <Overzicht boeken={boeken} fout={fout} opnieuw={laad} lijst={bewaard.length} bewaard={favorieten} zoek={zoek} setZoek={setZoek} filter={filter} setFilter={setFilter} />
      {/* De lijst blijft onder een geopend boek staan: terug kom je op dezelfde plek */}
      {(onderdeel === 'alle' || (boek && herkomst === 'alle')) && boeken && <Lijst titel="De hele bibliotheek" onder={`${boeken.length} Nederlandstalige boeken`} boeken={boeken} leeg="Geen boeken." zoeken={{ zoek, setZoek, filter, setFilter }} />}
      {(onderdeel === 'lijst' || (boek && herkomst === 'lijst')) && boeken && (
        <Lijst
          titel="Mijn boekenlijst"
          onder={bewaard.length ? `${aantal(bewaard.length)}, bewaard op dit apparaat` : 'Bewaard op dit apparaat'}
          boeken={bewaard}
          leeg={
            <>
              <p>Je hebt nog geen boeken bewaard. Open een boek en tik op ‘Bewaar in mijn boekenlijst’.</p>
              <a className="k-knop" href="#boeken/alle">Naar de hele bibliotheek</a>
            </>
          }
        />
      )}
      {boek && <Boekvenster key={boek.slug} boek={boek} sleutel={pad(boek)} bewaard={favorieten.includes(pad(boek))} naarLijst={herkomst !== 'lijst'} onSluit={() => sluitBoek(herkomst ? `#boeken/${herkomst}` : '#boeken')} />}
      {!lijstScherm && boeken && !boek && <Onbekend />}
    </>
  );
}
