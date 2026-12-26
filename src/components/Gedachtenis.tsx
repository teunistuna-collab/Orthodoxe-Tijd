import { hashNu } from '../lib/adres';
import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { GEBEDEN, LIJSTEN, MAX_NAMEN, MAX_TEKST, WAARLIJK, hoortBij, vulGebed, type Lijst, type Naam } from '../lib/gedachtenis';
import { useGedachtenis, verwijder, voegToe, wijzig } from '../lib/gedachtenisOpslag';
import { formatDatum, parseYmd, vandaag, ymd } from '../lib/kalender';
import { Aanbidding, Slotgebed } from './Gebedsweg';
import Gebedstekst from './Gebedstekst';
import { Gebedshoek } from './Gebedshoek';
import { Kop, Sierlijn } from './MobielLaag';
import { NisLijst } from './Nis';
import Venster, { useVensterSluit } from './Venster';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './meer-mobiel.css';
import './gebedsweg.css';
import './gedachtenis.css';

// Gedachtenislijst (#gedachtenis; spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md): onder Bidden, alleen
// mobiel. Eén pagina: kies de levenden of de ontslapenen; daar staan de namen (toevoegen, wijzigen, verwijderen) en
// "Bid voor …", dat een eigen gebedsscherm opent (#gedachtenis/levenden, #gedachtenis/ontslapenen), zoals Bid kort, met
// het aangeleverde gebed en de namen op de puntjes. Alles blijft op dit toestel.

function NaamFormulier({ lijst, naam, onKlaar, onToegevoegd }: { lijst: Lijst; naam?: Naam; onKlaar?: () => void; onToegevoegd?: (id: string) => void }) {
  const [tekst, setTekst] = useState(naam?.naam ?? '');
  const [groep, setGroep] = useState<string>(naam?.groep ?? '');
  const [notitie, setNotitie] = useState(naam?.notitie ?? '');
  // Sterfdag (spec 2026-12-15-gedenkdagen): alleen bij ontslapenen, voor de gedenkdagen op Vandaag
  const [sterfdag, setSterfdag] = useState(naam?.sterfdag ?? '');
  const [fout, setFout] = useState('');
  const opslaan = (e: FormEvent) => {
    e.preventDefault();
    if (!tekst.trim()) return setFout('Vul een naam in.');
    if (!hoortBij(lijst, groep)) return setFout('Kies een groep.');
    const dood = lijst === 'ontslapenen' && sterfdag ? sterfdag : undefined;
    if (naam) wijzig(naam.id, { naam: tekst, groep, notitie, sterfdag: dood });
    else {
      const id = voegToe({ lijst, groep, naam: tekst, notitie, sterfdag: dood });
      if (id) onToegevoegd?.(id);
      // De groep blijft staan: vaak volgen meer namen in dezelfde groep
      setTekst('');
      setNotitie('');
      setSterfdag('');
    }
    setFout('');
    onKlaar?.();
  };
  return (
    <form className="oh-form" onSubmit={opslaan} noValidate>
      <label className="oh-veld">
        <span>Naam</span>
        <input value={tekst} onChange={(e) => setTekst(e.target.value)} maxLength={MAX_TEKST} autoComplete="off" />
      </label>
      {/* De groepen als keuzeknoppen: alles in één oogopslag en één tik, in plaats van een uitklaplijst */}
      <div className="oh-veld">
        <span id={`gd-groep-${naam?.id ?? 'nieuw'}`}>Groep</span>
        <div className="gd-lijstkeuze gd-groepkeuze" role="group" aria-labelledby={`gd-groep-${naam?.id ?? 'nieuw'}`}>
          {GEBEDEN[lijst].groepen.map((g) => (
            <button key={g.groep} type="button" aria-pressed={groep === g.groep} onClick={() => setGroep(g.groep)}>
              {g.label}
            </button>
          ))}
        </div>
      </div>
      <label className="oh-veld">
        <span>Notitie (niet verplicht)</span>
        <input
          value={notitie}
          onChange={(e) => setNotitie(e.target.value)}
          maxLength={MAX_TEKST}
          placeholder="bijvoorbeeld ziek, reiziger"
          autoComplete="off"
        />
      </label>
      {lijst === 'ontslapenen' && (
        <label className="oh-veld">
          <span>Sterfdag (niet verplicht)</span>
          <input type="date" value={sterfdag} max={ymd(vandaag())} onChange={(e) => setSterfdag(e.target.value)} />
        </label>
      )}
      {fout && (
        <p className="oh-fout" role="alert">
          {fout}
        </p>
      )}
      <div className="gd-knoppen">
        {/* Pas te kiezen als naam en groep er zijn: dan hoeft er achteraf geen foutmelding te komen */}
        <button type="submit" className="k-knop" disabled={!tekst.trim() || !groep}>
          {naam ? 'Opslaan' : 'Toevoegen'}
        </button>
        {naam && (
          <button type="button" className="oh-bewerk" onClick={onKlaar}>
            Annuleren
          </button>
        )}
      </div>
      {naam && (
        <button
          type="button"
          className="oh-verwijder"
          onClick={() => {
            if (!window.confirm(`${naam.naam} verwijderen uit de gedachtenislijst?`)) return;
            verwijder(naam.id);
            onKlaar?.();
          }}
        >
          Verwijderen
        </button>
      )}
    </form>
  );
}

// Eén lijst tegelijk (levenden of ontslapenen), zodat je niet langs de andere lijst hoeft te scrollen
function Namen({ namen, lijst: l, nieuw }: { namen: Naam[]; lijst: Lijst; nieuw: string }) {
  const [bewerk, setBewerk] = useState('');
  return (
    <>
      <section className="gd-lijst" aria-labelledby={`gd-namen-${l}`}>
        <h2 id={`gd-namen-${l}`} className="sr-only">
          {GEBEDEN[l].titel}
        </h2>
        {GEBEDEN[l].groepen.map(({ groep, label }) => {
          const inGroep = namen.filter((n) => n.lijst === l && n.groep === groep);
          if (!inGroep.length) return null;
          return (
            <div key={groep} className="gd-groep">
              <h3>{label}</h3>
              <ul className="oh-lijst">
                {inGroep.map((n) =>
                  bewerk === n.id ? (
                    <li key={n.id} className="gd-bewerk">
                      <NaamFormulier lijst={l} naam={n} onKlaar={() => setBewerk('')} />
                    </li>
                  ) : (
                    <li key={n.id} data-id={n.id} className={n.id === nieuw ? 'oh-rij is-nieuw' : 'oh-rij'}>
                      <span className="gd-naam">
                        <b>{n.naam}</b>
                        {n.notitie && <span>{n.notitie}</span>}
                        {n.sterfdag && <span>† {formatDatum(parseYmd(n.sterfdag))}</span>}
                      </span>
                      <button type="button" className="oh-bewerk" aria-label={`Wijzig ${n.naam}`} onClick={() => setBewerk(n.id)}>
                        Wijzig
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </div>
          );
        })}
      </section>
    </>
  );
}

function NaamInVenster({ lijst, onToegevoegd }: { lijst: Lijst; onToegevoegd: (id: string) => void }) {
  return <NaamFormulier lijst={lijst} onKlaar={useVensterSluit()} onToegevoegd={onToegevoegd} />;
}

// Naam toevoegen in een klein venster dat uit "+ Naam toevoegen" groeit (Venster.tsx, ook bij Onze heiligen)
function ToevoegVenster({ lijst, onKlaar, onToegevoegd }: { lijst: Lijst; onKlaar: () => void; onToegevoegd: (id: string) => void }) {
  return (
    <Venster titel="Naam toevoegen" onder={GEBEDEN[lijst].titel} opener=".gd-plus" onKlaar={onKlaar}>
      <NaamInVenster lijst={lijst} onToegevoegd={onToegevoegd} />
    </Venster>
  );
}

const VOL = `De lijst is vol (${MAX_NAMEN} namen).`;

type Bid = { lijst: Lijst; stap: number };
const leesBid = (): Bid | null => {
  const m = decodeURIComponent(hashNu()).match(/^#gedachtenis\/(levenden|ontslapenen)(?:\/([234]))?$/);
  return m ? { lijst: m[1] as Lijst, stap: Number(m[2] ?? 1) } : null;
};

// Het gebedsscherm (Gebedshoek.tsx) in vier stappen, zoals Bid kort: het openingsgebed (aanbidding), het gebed met de
// namen, Waarlijk, het is waardig, het slotgebed. #gedachtenis/<lijst> is stap 1, daarna /2, /3 en /4.
function Bidscherm({ lijst, stap, namen, kaars, steekAan }: Bid & { namen: Naam[]; kaars: boolean; steekAan: () => void }) {
  return (
    <Gebedshoek
      context="Gedachtenis"
      label={`Gebed ${GEBEDEN[lijst].titel.toLowerCase()}`}
      terug="#gedachtenis"
      terugLabel="Stoppen en terug naar de gedachtenislijst"
      stap={stap}
      stapAdres={(n) => (n === 1 ? `#gedachtenis/${lijst}` : `#gedachtenis/${lijst}/${n}`)}
      kaars={kaars}
      steekAan={steekAan}
      beeld="plank"
      titels={['Aanbidding', GEBEDEN[lijst].titel, 'Waarlijk, het is waardig', 'Slotgebed']}
      stappen={[
        <Aanbidding key="1" />,
        <Fragment key="2">
          <h1 className="sr-only" tabIndex={-1}>
            {GEBEDEN[lijst].titel}
          </h1>
          <Gebedstekst tekst={vulGebed(lijst, namen)} />
        </Fragment>,
        <Fragment key="3">
          <h1 className="sr-only" tabIndex={-1}>
            Waarlijk, het is waardig
          </h1>
          <Gebedstekst tekst={WAARLIJK} />
        </Fragment>,
        <Slotgebed key="4" />,
      ]}
    />
  );
}

export default function Gedachtenis() {
  const namen = useGedachtenis();
  const [lijst, setLijst] = useState<Lijst>('levenden');
  const [bid, setBid] = useState(leesBid);
  const [kaars, setKaars] = useState(false);
  const [toevoegen, setToevoegen] = useState(false);
  // De net toegevoegde naam: na het sluiten van het venster in beeld schuiven; hij licht kort op (.is-nieuw)
  const [nieuw, setNieuw] = useState('');
  useEffect(() => {
    if (!nieuw || toevoegen) return;
    const zacht = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector(`[data-id="${nieuw}"]`)?.scrollIntoView({ block: 'center', behavior: zacht ? 'smooth' : 'auto' });
  }, [nieuw, toevoegen]);
  const aantal = namen.filter((n) => n.lijst === lijst).length;
  const vol = namen.length >= MAX_NAMEN;
  useEffect(() => {
    const opAdres = () => setBid(leesBid());
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, []);
  // Na het gebed de focus terug op "Bid voor …" (de knop die het opende bestaat na Verder niet meer)
  const rij = useRef<HTMLAnchorElement>(null);
  const open = useRef(false);
  useEffect(() => {
    if (bid) open.current = true;
    else if (open.current) {
      open.current = false;
      setKaars(false);
      requestAnimationFrame(() => rij.current?.focus({ preventScroll: true }));
    }
  }, [bid]);
  return (
    <section id="gedachtenis" className="am mm gd">
      <header className="em-banner vg-ontdek-banner">
        <img src="/images/banners/gedachtenis.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug="#bidden" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Gedachtenis</h1>
          <Sierlijn />
          <p className="am-onder">Voor de levenden en de ontslapenen</p>
        </div>
      </header>
      <div className="mm-papier gd-papier">
        {/* Tabbladen op een gouden lijn, zoals in het Psalter */}
        <div className="gd-tabs" role="group" aria-label="Lijst">
          {LIJSTEN.map((l) => (
            <button key={l} type="button" className="pc-tab" aria-pressed={lijst === l} onClick={() => setLijst(l)}>
              {GEBEDEN[l].titel}
            </button>
          ))}
        </div>
        {/* De hoofdkeuze in de gouden lijst en de andere als rij, zoals bij een gebedsuur. Zolang deze lijst leeg is, is dat
            een naam toevoegen; daarna bidden, met de namen op de puntjes (26-12-2026) */}
        <div className="gw-kerk m-kader nis">
          <NisLijst />
          {aantal ? (
            <a ref={rij} className="gw-hoofd" href={`#gedachtenis/${lijst}`}>
              <b>Bid {GEBEDEN[lijst].titel.toLowerCase()}</b>
              <span className="gw-keuze-onder">{`Met ${aantal} ${aantal === 1 ? 'naam' : 'namen'}`}</span>
              <ChevronRight className="gw-keuze-pijl" aria-hidden="true" />
            </a>
          ) : vol ? (
            <p className="gw-keuze-onder">{VOL}</p>
          ) : (
            <button type="button" className="gw-hoofd gd-plus" onClick={() => setToevoegen(true)}>
              <b>Naam toevoegen</b>
              <span className="gw-keuze-onder">Voor wie wil je bidden?</span>
              <Plus className="gw-keuze-pijl" aria-hidden="true" />
            </button>
          )}
        </div>
        {!aantal ? (
          <a ref={rij} className="gw-rij" href={`#gedachtenis/${lijst}`}>
            <b>Bid zonder namen</b>
            <ChevronRight className="gw-keuze-pijl" aria-hidden="true" />
          </a>
        ) : vol ? (
          <p className="oh-leeg">{VOL}</p>
        ) : (
          <button type="button" className="gw-rij gd-plus" onClick={() => setToevoegen(true)}>
            <b>Naam toevoegen</b>
            <Plus className="gw-keuze-pijl" aria-hidden="true" />
          </button>
        )}
        <Namen namen={namen} lijst={lijst} nieuw={nieuw} />
        <p className="gd-opslag">
          Bid zo mogelijk de gebeden uit je gebedenboek. De namen staan alleen op dit toestel; wis je de browsergegevens, dan zijn ze weg.
        </p>
      </div>
      {toevoegen && <ToevoegVenster lijst={lijst} onKlaar={() => setToevoegen(false)} onToegevoegd={setNieuw} />}
      {bid && <Bidscherm {...bid} namen={namen} kaars={kaars} steekAan={() => setKaars(true)} />}
    </section>
  );
}
