import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { GEBEDEN, LIJSTEN, MAX_NAMEN, MAX_TEKST, WAARLIJK, hoortBij, vulGebed, type Lijst, type Naam } from '../lib/gedachtenis';
import { useGedachtenis, verwijder, voegToe, wijzig } from '../lib/gedachtenisOpslag';
import { useLeesvoorkeur, vergroot, verklein } from '../lib/leesvoorkeur';
import { useSchermAan } from '../lib/schermAan';
import { vorigeAdres } from '../lib/vorigAdres';
import { Aanbidding, Slotgebed } from './Gebedsweg';
import { Kop, Laag, Sierlijn } from './MobielLaag';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './meer-mobiel.css';
import './gebedsweg.css';
import './gedachtenis.css';

// Gedachtenislijst (#gedachtenis; spec docs/superpowers/specs/2026-12-08-gedachtenislijst-design.md): onder Bidden, alleen
// mobiel. Eén pagina: kies de levenden of de ontslapenen; daar staan de namen (toevoegen, wijzigen, verwijderen) en
// "Bid voor …", dat een eigen gebedsscherm opent (#gedachtenis/levenden, #gedachtenis/ontslapenen), zoals Bid kort, met
// het aangeleverde gebed en de namen op de puntjes. Alles blijft op dit toestel.

function NaamFormulier({ lijst, naam, onKlaar }: { lijst: Lijst; naam?: Naam; onKlaar?: () => void }) {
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
      voegToe({ lijst, groep, naam: tekst, notitie });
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
      <label className="oh-veld">
        <span>Groep</span>
        <select value={groep} onChange={(e) => setGroep(e.target.value)}>
          <option value="">Kies een groep</option>
          {GEBEDEN[lijst].groepen.map((g) => (
            <option key={g.groep} value={g.groep}>
              {g.label}
            </option>
          ))}
        </select>
      </label>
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
        <button type="submit" className="oh-knop">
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
function Namen({ namen, lijst: l }: { namen: Naam[]; lijst: Lijst }) {
  const [bewerk, setBewerk] = useState('');
  const vol = namen.length >= MAX_NAMEN;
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
                    <li key={n.id} className="oh-rij">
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
        <h3 className="gd-toevoegen">Naam toevoegen</h3>
        {vol ? <p className="oh-leeg">De lijst is vol ({MAX_NAMEN} namen).</p> : <NaamFormulier lijst={l} />}
      </section>
    </>
  );
}

// Het gebedsscherm in vier stappen, zoals Bid kort: het openingsgebed (aanbidding), het gebed met de namen, Waarlijk, het
// is waardig, het slotgebed. #gedachtenis/<lijst> is stap 1, daarna /2, /3 en /4.
type Bid = { lijst: Lijst; stap: number };
const leesBid = (): Bid | null => {
  const m = decodeURIComponent(window.location.hash).match(/^#gedachtenis\/(levenden|ontslapenen)(?:\/([234]))?$/);
  return m ? { lijst: m[1] as Lijst, stap: Number(m[2] ?? 1) } : null;
};
const STAPPEN = 4;

// Gewone klik (geen nieuw tabblad): het adres vervangen of een stap terug, zonder extra plek in de geschiedenis
const gewoneKlik = (e: MouseEvent<HTMLAnchorElement>) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault();
  return true;
};
// Verder vervangt het adres, zodat het gebed één plek in de geschiedenis houdt. Sluiten (×, Amen, Escape): kwam je van de
// lijst, dan een echte stap terug, zodat de terugknop van de telefoon het gebed niet opnieuw opent; anders het adres vervangen.
const verder = (e: MouseEvent<HTMLAnchorElement>) => {
  if (gewoneKlik(e)) window.location.replace(e.currentTarget.href);
};
const sluit = (e: MouseEvent<HTMLAnchorElement>) => {
  if (!gewoneKlik(e)) return;
  if (vorigeAdres() === '#gedachtenis') window.history.back();
  else window.location.replace('#gedachtenis');
};

// Het scherm op de gebedshoek van de gebruiker; de kaarsen steek je zelf aan
function Bidscherm({ lijst, stap, namen, kaars, steekAan }: Bid & { namen: Naam[]; kaars: boolean; steekAan: () => void }) {
  useSchermAan(true);
  const lees = useLeesvoorkeur();
  const laatste = stap === STAPPEN;
  return (
    <Laag className={`gw gw-bid is-kort gd-bid${kaars ? ' is-aan' : ''}`} label={`Gebed ${GEBEDEN[lijst].titel.toLowerCase()}, ${stap} van ${STAPPEN}`}>
      <div className="am-kop">
        <a className="am-terug" href="#gedachtenis" onClick={sluit} aria-label="Stoppen en terug naar de gedachtenislijst">
          ×
        </a>
        <span className="gw-context">Gedachtenis</span>
        {/* Tekstgrootte zoals bij Bid kort (de leesvoorkeur, --lees-schaal) */}
        <div className="gw-bediening" role="group" aria-label="Leesweergave">
          <button type="button" className="gw-nachtknop gw-aa" onClick={verklein} disabled={lees.min} aria-label="Tekst verkleinen" title="Tekst verkleinen">
            A<sup>−</sup>
          </button>
          <button type="button" className="gw-nachtknop gw-aa" onClick={vergroot} disabled={lees.max} aria-label="Tekst vergroten" title="Tekst vergroten">
            A<sup>+</sup>
          </button>
        </div>
      </div>
      <div className="gw-vlak">
        {stap === 1 && <Aanbidding />}
        {stap === 2 && (
          <>
            <h1 className="sr-only" tabIndex={-1}>
              {GEBEDEN[lijst].titel}
            </h1>
            <p className="gw-gebed">{vulGebed(lijst, namen)}</p>
          </>
        )}
        {stap === 3 && (
          <>
            <h1 className="sr-only" tabIndex={-1}>
              Waarlijk, het is waardig
            </h1>
            <p className="gw-gebed gw-slot">
              {WAARLIJK.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </p>
          </>
        )}
        {laatste && <Slotgebed />}
      </div>
      <div className="gw-voet">
        {/* Op het begin: de kaarsen in de gebedshoek aansteken (bij elk gebed opnieuw uit) */}
        {stap === 1 && !kaars && (
          <button type="button" className="gw-verder" onClick={steekAan}>
            Steek de kaarsen aan
          </button>
        )}
        {laatste ? (
          <a className="gw-verder" href="#gedachtenis" onClick={sluit}>
            Amen
          </a>
        ) : (
          <a className="gw-verder" href={`#gedachtenis/${lijst}/${stap + 1}`} onClick={verder}>
            Verder
          </a>
        )}
        <span className="gw-teller">
          {stap} van {STAPPEN}
        </span>
      </div>
    </Laag>
  );
}

export default function Gedachtenis() {
  const namen = useGedachtenis();
  const [lijst, setLijst] = useState<Lijst>('levenden');
  const [bid, setBid] = useState(leesBid);
  const [kaars, setKaars] = useState(false);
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
        <ul className="ov-lijst gd-keuzes">
          <li>
            <a ref={rij} className="ov-rij is-zonder-beeld" href={`#gedachtenis/${lijst}`}>
              <span className="ov-tekst">
                <b>Bid {GEBEDEN[lijst].titel.toLowerCase()}</b>
                <span>{aantal ? `Met ${aantal} ${aantal === 1 ? 'naam' : 'namen'}` : 'Nog zonder namen'}</span>
              </span>
              <ChevronRight className="ov-pijl" aria-hidden="true" />
            </a>
          </li>
        </ul>
        <Namen namen={namen} lijst={lijst} />
        <p className="gd-opslag">
          Als het mogelijk is, bid dan in plaats van deze korte gebeden de gebeden voor de levenden en ontslapenen uit je gebedenboek.
        </p>
        <p className="gd-opslag">De namen staan alleen op dit toestel. Wis je de browsergegevens of gebruik je een ander toestel, dan is de lijst er niet.</p>
      </div>
      {bid && <Bidscherm key={bid.stap} {...bid} namen={namen} kaars={kaars} steekAan={() => setKaars(true)} />}
    </section>
  );
}
