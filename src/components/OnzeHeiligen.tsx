import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../lib/context';
import { formatMd, MAANDEN } from '../lib/kalender';
import { heiligeTitel, zoekVorm, type Resultaat } from '../lib/heiligenPopup';
import { dagenTot, geldigeMd, MAX_HEILIGEN, MAX_TEKST, opVolgorde, type OnzeHeilige } from '../lib/onzeHeiligen';
import { useOnzeHeiligen, verwijder, voegToe, wijzig } from '../lib/onzeHeiligenOpslag';
import Venster, { useVensterSluit } from './Venster';

// Onze heiligen (spec: docs/superpowers/specs/2026-11-06-onze-heiligen-design.md) op de Heiligen-pagina (mobiel): het
// blok met de lijst en "Voor wie?" (ook in het leesvenster). Zoals Gedachtenis (10-12-2026): toevoegen in een klein venster
// dat uit "+ Heilige toevoegen" groeit (zoeken of zelf invullen; Venster.tsx), wijzigen in de rij zelf.
// Opmaak: heiligen-mobiel.css (.oh-…) en gedachtenis.css (venster, knoppen).

const VOL = 'De lijst is vol: hooguit 30 heiligen.';
const VOOR_WIE = 'Bijvoorbeeld Sofia, ikzelf of parochie';

export function OnzeHeiligenBlok({ onLees, alle }: { onLees: (h: OnzeHeilige) => boolean; alle: Resultaat[] }) {
  const { vandaag, mode } = useApp();
  const lijst = useOnzeHeiligen();
  const rijen = useMemo(() => opVolgorde(lijst, vandaag, mode), [lijst, vandaag, mode]);
  const [toevoegen, setToevoegen] = useState(false);
  const [bewerk, setBewerk] = useState('');
  // De net toegevoegde heilige: na het sluiten van het venster in beeld schuiven; hij licht kort op (.is-nieuw)
  const [nieuw, setNieuw] = useState('');
  useEffect(() => {
    if (!nieuw || toevoegen) return;
    const zacht = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector(`.oh [data-id="${nieuw}"]`)?.scrollIntoView({ block: 'center', behavior: zacht ? 'smooth' : 'auto' });
  }, [nieuw, toevoegen]);
  return (
    <section className="oh" aria-labelledby="oh-kop">
      <div className="hm-kop is-midden">
        <h2 id="oh-kop" className="hm-label">Onze heiligen</h2>
      </div>
      {rijen.length ? (
        <ul className="oh-lijst">
          {rijen.map((h) =>
            bewerk === h.id ? (
              // Wijzigen in de rij zelf, zoals bij Gedachtenis
              <li key={h.id} className="gd-bewerk">
                {h.bron && <p className="oh-uitleg">{heiligeTitel(h.heilige)} · {formatMd(h.md)}</p>}
                <HeiligeFormulier h={h} onKlaar={() => setBewerk('')} />
              </li>
            ) : (
              <li key={h.id} data-id={h.id} className={h.id === nieuw ? 'oh-rij is-nieuw' : 'oh-rij'}>
                {/* Een heilige uit de lijst opent het leesvenster; zelf ingevuld: meteen wijzigen */}
                <button type="button" className="oh-open" onClick={() => onLees(h) || setBewerk(h.id)}>
                  <b>{heiligeTitel(h.heilige)}</b>
                  <span>{[h.voor, dagenTot(h, vandaag, mode) === 0 ? 'Vandaag' : formatMd(h.md)].filter(Boolean).join(' · ')}</span>
                </button>
                <button type="button" className="oh-bewerk" aria-label={`Wijzig ${heiligeTitel(h.heilige)}`} onClick={() => setBewerk(h.id)}>
                  Wijzig
                </button>
              </li>
            ),
          )}
        </ul>
      ) : (
        // Leeg: één korte regel, zodat het blok de heiligen van de dag nauwelijks omlaag duwt
        <p className="oh-leeg">De naam- en beschermheiligen van je gezin, met hun dag op Vandaag.</p>
      )}
      {lijst.length >= MAX_HEILIGEN ? (
        <p className="oh-leeg">{VOL}</p>
      ) : (
        <button type="button" className="k-link is-midden gd-plus oh-plus" onClick={() => setToevoegen(true)}>
          <span aria-hidden="true">+ </span>Heilige toevoegen
        </button>
      )}
      {toevoegen && (
        <Venster titel="Heilige toevoegen" opener=".oh-plus" onKlaar={() => setToevoegen(false)}>
          <Toevoegen alle={alle} onToegevoegd={setNieuw} />
        </Venster>
      )}
    </section>
  );
}

/** "Voor wie?" en opslaan, voor een heilige uit de lijst (leesvenster en toevoegen). */
function VoorWie({ heilige, onKlaar, onAnnuleer, knop = 'Toevoegen aan onze heiligen' }: { heilige: Resultaat; onKlaar: (id: string) => void; onAnnuleer?: () => void; knop?: string }) {
  const [voor, setVoor] = useState('');
  const lijst = useOnzeHeiligen();
  if (lijst.length >= MAX_HEILIGEN) return <p className="oh-leeg">{VOL}</p>;
  return (
    <form
      className="oh-form"
      onSubmit={(e) => {
        e.preventDefault();
        onKlaar(voegToe({ heilige: heilige.naam, md: heilige.md, voor, bron: heilige.id }));
      }}
    >
      <label className="oh-veld">
        <span>Voor wie?</span>
        <input value={voor} onChange={(e) => setVoor(e.target.value)} maxLength={MAX_TEKST} placeholder={VOOR_WIE} autoComplete="off" />
      </label>
      <div className="gd-knoppen">
        <button type="submit" className="k-knop">{knop}</button>
        {onAnnuleer && <button type="button" className="oh-bewerk" onClick={onAnnuleer}>Annuleren</button>}
      </div>
    </form>
  );
}

/** In het leesvenster van een heilige (alleen op de Heiligen-pagina, mobiel). Met key={heilige.id} gebruiken. */
export function ToevoegenInLeesvenster({ heilige }: { heilige: Resultaat }) {
  const [stap, setStap] = useState<'knop' | 'voor' | 'klaar'>('knop');
  return (
    <section className="exact-popup-sectie oh-popup">
      {stap === 'klaar' ? (
        <p>Toegevoegd aan onze heiligen.</p>
      ) : stap === 'voor' ? (
        <VoorWie heilige={heilige} onKlaar={() => setStap('klaar')} />
      ) : (
        <button type="button" className="k-knop" onClick={() => setStap('voor')}>Toevoegen aan onze heiligen</button>
      )}
    </section>
  );
}

/** Naam, gedenkdag en voor wie: zelf invullen (zonder h) of bewerken. Bij een heilige uit de lijst alleen voor wie. */
function HeiligeFormulier({ h, onKlaar }: { h?: OnzeHeilige; onKlaar: (id?: string) => void }) {
  const [m0, d0] = (h?.md ?? '0-0').split('-').map(Number);
  const [naam, setNaam] = useState(h?.heilige ?? '');
  const [dag, setDag] = useState(d0);
  const [maand, setMaand] = useState(m0);
  const [voor, setVoor] = useState(h?.voor ?? '');
  const [fout, setFout] = useState('');
  const uitLijst = !!h?.bron;
  const opslaan = (e: FormEvent) => {
    e.preventDefault();
    const md = `${maand}-${dag}`;
    if (!uitLijst && !naam.trim()) return setFout('Vul de naam van de heilige in.');
    if (!uitLijst && !geldigeMd(md)) return setFout('Kies een bestaande dag en maand.');
    if (h) {
      wijzig(h.id, uitLijst ? { voor } : { heilige: naam, md, voor });
      onKlaar();
    } else onKlaar(voegToe({ heilige: naam, md, voor }));
  };
  return (
    <form className="oh-form" onSubmit={opslaan} noValidate>
      {!uitLijst && (
        <>
          <label className="oh-veld">
            <span>Naam van de heilige</span>
            <input value={naam} onChange={(e) => setNaam(e.target.value)} maxLength={MAX_TEKST} autoComplete="off" />
          </label>
          <fieldset className="oh-datum">
            <legend>Gedenkdag (kerkelijke kalender)</legend>
            <label>
              <span className="sr-only">Dag</span>
              <select value={dag} onChange={(e) => setDag(Number(e.target.value))}>
                <option value={0}>Dag</option>
                {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Maand</span>
              <select value={maand} onChange={(e) => setMaand(Number(e.target.value))}>
                <option value={0}>Maand</option>
                {MAANDEN.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
              </select>
            </label>
          </fieldset>
        </>
      )}
      <label className="oh-veld">
        <span>Voor wie?</span>
        <input value={voor} onChange={(e) => setVoor(e.target.value)} maxLength={MAX_TEKST} placeholder={VOOR_WIE} autoComplete="off" />
      </label>
      {fout && <p className="oh-fout" role="alert">{fout}</p>}
      <div className="gd-knoppen">
        <button type="submit" className="k-knop">{h ? 'Opslaan' : 'Toevoegen'}</button>
        <button type="button" className="oh-bewerk" onClick={() => onKlaar()}>Annuleren</button>
      </div>
      {h && (
        <button
          type="button"
          className="oh-verwijder"
          onClick={() => {
            if (!window.confirm(`${heiligeTitel(h.heilige)} verwijderen uit onze heiligen?`)) return;
            verwijder(h.id);
            onKlaar();
          }}
        >
          Verwijderen
        </button>
      )}
    </form>
  );
}

/** De inhoud van het venster "Heilige toevoegen": zoeken, dan "Voor wie?"; of zelf invullen. */
function Toevoegen({ alle, onToegevoegd }: { alle: Resultaat[]; onToegevoegd: (id: string) => void }) {
  const sluit = useVensterSluit();
  const [zoek, setZoek] = useState('');
  const [gekozen, setGekozen] = useState<Resultaat | null>(null);
  const [zelf, setZelf] = useState(false);
  const klaar = (id?: string) => {
    if (id) onToegevoegd(id);
    sluit();
  };
  const q = zoekVorm(zoek);
  // Zelfde rangorde als het zoekveld van de Heiligen-pagina: wie precies zo heet, dan wie zo begint, dan de rest
  const gevonden = useMemo(() => {
    if (!q) return [];
    const score = (h: Resultaat) => {
      const naam = zoekVorm(h.naam);
      return naam === q ? 0 : naam.startsWith(q) && !h.naam.includes(',') ? 1 : 2;
    };
    return alle
      .filter((h) => zoekVorm(`${h.naam} ${h.titel} ${(h.namen ?? []).join(' ')}`).includes(q))
      .map((h, i) => ({ h, i, s: score(h) }))
      .sort((x, y) => x.s - y.s || x.i - y.i)
      .slice(0, 50)
      .map((x) => x.h);
  }, [alle, q]);
  if (gekozen)
    return (
      <>
        <p className="oh-uitleg oh-gekozen"><b>{heiligeTitel(gekozen.naam)}</b> · gedenkdag {formatMd(gekozen.md)}</p>
        <VoorWie heilige={gekozen} knop="Toevoegen" onKlaar={klaar} onAnnuleer={() => setGekozen(null)} />
      </>
    );
  if (zelf) return <HeiligeFormulier onKlaar={klaar} />;
  return (
    <div className="oh-zoeken">
      <label className="vg-hl-zoek">
        <Search aria-hidden="true" />
        <span className="sr-only">Zoek een heilige</span>
        <input type="search" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="Zoek een heilige" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
        {zoek && (
          <button type="button" className="fm-wis" aria-label="Zoekopdracht wissen" onClick={(e) => { setZoek(''); e.currentTarget.parentElement?.querySelector('input')?.focus(); }}>
            <X aria-hidden="true" />
          </button>
        )}
      </label>
      {!alle.length && <p className="oh-leeg">De heiligen worden geladen…</p>}
      {q && alle.length > 0 && !gevonden.length && <p className="oh-leeg">Geen heilige gevonden.</p>}
      {gevonden.length > 0 && (
        <ul className="oh-lijst">
          {gevonden.map((h) => (
            <li key={h.id} className="oh-rij">
              <button type="button" className="oh-open" onClick={() => setGekozen(h)}>
                <b>{heiligeTitel(h.naam)}</b>
                <span>{formatMd(h.md)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="k-link is-midden oh-zelf" onClick={() => setZelf(true)}>
        Staat je heilige er niet bij? Zelf invullen <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}
