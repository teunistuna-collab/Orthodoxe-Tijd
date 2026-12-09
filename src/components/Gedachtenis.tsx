import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { GEBEDEN, LIJSTEN, MAX_NAMEN, MAX_TEKST, WAARLIJK, hoortBij, vulGebed, type Lijst, type Naam } from '../lib/gedachtenis';
import { useGedachtenis, verwijder, voegToe, wijzig } from '../lib/gedachtenisOpslag';
import { Aanbidding, Slotgebed } from './Gebedsweg';
import { Gebedshoek } from './Gebedshoek';
import { Kop, Sierlijn } from './MobielLaag';
import { X } from 'lucide-react';
import { vergrendelScroll } from '../lib/scrollLock';
import { useTerugSluit } from '../lib/terug';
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
  const [fout, setFout] = useState('');
  const opslaan = (e: FormEvent) => {
    e.preventDefault();
    if (!tekst.trim()) return setFout('Vul een naam in.');
    if (!hoortBij(lijst, groep)) return setFout('Kies een groep.');
    if (naam) wijzig(naam.id, { naam: tekst, groep, notitie });
    else {
      const id = voegToe({ lijst, groep, naam: tekst, notitie });
      if (id) onToegevoegd?.(id);
      // De groep blijft staan: vaak volgen meer namen in dezelfde groep
      setTekst('');
      setNotitie('');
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
      {fout && (
        <p className="oh-fout" role="alert">
          {fout}
        </p>
      )}
      <div className="gd-knoppen">
        {/* Pas te kiezen als naam en groep er zijn: dan hoeft er achteraf geen foutmelding te komen */}
        <button type="submit" className="oh-knop" disabled={!tekst.trim() || !groep}>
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

// Naam toevoegen in een klein venster (native dialog: focus blijft erin, Escape sluit, de pagina erachter wordt zacht
// en wazig via ::backdrop). Een klik naast het venster, × of de terugknop sluit het; na Toevoegen gaat het dicht.
// Het venster groeit uit "+ Naam toevoegen" en gaat langs dezelfde weg terug (gedachtenis.css); pas na die overgang
// verdwijnt het uit de pagina.
const SLUITDUUR = 220;
function ToevoegVenster({ lijst, onKlaar, onToegevoegd }: { lijst: Lijst; onKlaar: () => void; onToegevoegd: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const dicht = useRef(false);
  const sluit = () => {
    if (dicht.current) return;
    dicht.current = true;
    ref.current?.close();
    setTimeout(onKlaar, SLUITDUUR);
  };
  useTerugSluit(true, sluit);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    // Oorsprong van de groei: het midden van de knop, gezien vanuit het venster
    const knop = document.querySelector('.gd-plus')?.getBoundingClientRect();
    const v = d.getBoundingClientRect();
    if (knop) d.style.transformOrigin = `${Math.round(knop.left + knop.width / 2 - v.left)}px ${Math.round(knop.top + knop.height / 2 - v.top)}px`;
    d.querySelector('input')?.focus();
    const ontgrendel = vergrendelScroll();
    return () => {
      ontgrendel();
      // Terug op de knop die het opende (een tik op een knop geeft op iPhone geen focus, dus niet activeElement)
      document.querySelector<HTMLElement>('.gd-plus')?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="gd-venster"
      aria-labelledby="gd-venster-titel"
      onCancel={(e) => {
        e.preventDefault();
        sluit();
      }}
      // Een tik naast het venster sluit alleen als er nog niets is ingevuld: anders gaat getypte tekst per ongeluk verloren
      onClick={(e) => {
        const ingevuld = [...e.currentTarget.querySelectorAll('input')].some((i) => i.value.trim());
        if (e.target === e.currentTarget && !ingevuld) sluit();
      }}
    >
      <div className="gd-venster-binnen">
        <button type="button" className="gd-venster-sluit" aria-label="Sluiten" onClick={sluit}>
          <X aria-hidden="true" />
        </button>
        <h2 id="gd-venster-titel">Naam toevoegen</h2>
        <p className="gd-venster-onder">{GEBEDEN[lijst].titel}</p>
        <NaamFormulier lijst={lijst} onKlaar={sluit} onToegevoegd={onToegevoegd} />
      </div>
    </dialog>
  );
}

type Bid = { lijst: Lijst; stap: number };
const leesBid = (): Bid | null => {
  const m = decodeURIComponent(window.location.hash).match(/^#gedachtenis\/(levenden|ontslapenen)(?:\/([234]))?$/);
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
      stappen={[
        <Aanbidding key="1" />,
        <Fragment key="2">
          <h1 className="sr-only" tabIndex={-1}>
            {GEBEDEN[lijst].titel}
          </h1>
          <p className="gw-gebed">{vulGebed(lijst, namen)}</p>
        </Fragment>,
        <Fragment key="3">
          <h1 className="sr-only" tabIndex={-1}>
            Waarlijk, het is waardig
          </h1>
          <p className="gw-gebed gw-slot">
            {WAARLIJK.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </p>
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
        <img src="/images/bidden/banner-800.webp" alt="" width={800} height={737} decoding="async" />
        <Kop terug="#bidden" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Gedachtenis</h1>
          <Sierlijn />
          <p className="am-onder">Voor de levenden en de ontslapenen</p>
        </div>
      </header>
      <div className="mm-papier gd-papier">
        <div className="gd-lijstkeuze" role="group" aria-label="Lijst">
          {LIJSTEN.map((l) => (
            <button key={l} type="button" aria-pressed={lijst === l} onClick={() => setLijst(l)}>
              {GEBEDEN[l].titel}
            </button>
          ))}
        </div>
        {/* Bidden opent het gebedsscherm van deze lijst, met de namen hieronder op de puntjes */}
        <a ref={rij} className="oh-knop gd-bidknop" href={`#gedachtenis/${lijst}`}>
          <b>Bid {GEBEDEN[lijst].titel.toLowerCase()}</b>
          <span>{aantal ? `Met ${aantal} ${aantal === 1 ? 'naam' : 'namen'}` : 'Nog zonder namen'}</span>
        </a>
        {namen.length >= MAX_NAMEN ? (
          <p className="oh-leeg">De lijst is vol ({MAX_NAMEN} namen).</p>
        ) : (
          <button type="button" className="gd-plus" onClick={() => setToevoegen(true)}>
            <span aria-hidden="true">+ </span>Naam toevoegen
          </button>
        )}
        <Namen namen={namen} lijst={lijst} nieuw={nieuw} />
        <p className="gd-opslag">
          Als het mogelijk is, bid dan in plaats van deze korte gebeden de gebeden voor de levenden en ontslapenen uit je gebedenboek.
        </p>
        <p className="gd-opslag">De namen staan alleen op dit toestel. Wis je de browsergegevens of gebruik je een ander toestel, dan is de lijst er niet.</p>
      </div>
      {toevoegen && <ToevoegVenster lijst={lijst} onKlaar={() => setToevoegen(false)} onToegevoegd={setNieuw} />}
      {bid && <Bidscherm key={bid.stap} {...bid} namen={namen} kaars={kaars} steekAan={() => setKaars(true)} />}
    </section>
  );
}
