import { hashNu, zetStil } from '../lib/adres';
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { begripVan, perLetter, zoekBegrippen, type Begrip } from '../lib/begrippen';
import { LiturgicalPopup } from './CycleSections';
import { Kop, Sierlijn } from './MobielLaag';
import NaarBoven from './NaarBoven';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './feesten-mobiel.css';
import './meer-mobiel.css';
import './begrippen.css';

// De woordenlijst (#woordenlijst, spec docs/superpowers/specs/2026-12-07-woordenlijst-design.md): onder Meer, alleen
// mobiel. Zoeken, per beginletter een tussenkop en per begrip het uitlegvenster; #woordenlijst/<id> opent meteen dat begrip.

const leesId = () => decodeURIComponent(hashNu()).match(/^#woordenlijst\/(.+)$/)?.[1] ?? '';
// Het open begrip staat niet in het adres, maar in state: zo krijgt het venster één eigen stap in de geschiedenis
// (lib/terug.ts) en brengt Terug na sluiten je naar de vorige pagina, niet naar het begrip. Een link van buitenaf
// (#woordenlijst/<id>, bv. "Meer in de woordenlijst") opent het begrip en zet het adres terug naar #woordenlijst.
const zetAdresTerug = () => zetStil('#woordenlijst');

function ZieOok({ ids }: { ids: string[] }) {
  const lijst = ids.map(begripVan).filter((b): b is Begrip => !!b);
  if (!lijst.length) return null;
  return (
    <nav className="wl-zie" aria-label="Zie ook">
      <h3>Zie ook</h3>
      <ul>
        {lijst.map((b) => (
          <li key={b.id}>
            <a href={`#woordenlijst/${b.id}`}>{b.woord}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Letterbalk zoals in een telefoonboek: tik of veeg langs de letters; de lijst springt naar die letter en een bel toont hem.
function Letterbalk({ letters }: { letters: string[] }) {
  const [actief, setActief] = useState('');
  const [belY, setBelY] = useState(0); // de bel volgt de vinger langs de balk
  const balk = useRef<HTMLDivElement>(null);
  // Niet over de banner: pas zichtbaar als de banner uit beeld is
  const [inBeeld, setInBeeld] = useState(false);
  useEffect(() => {
    const kop = document.querySelector('#woordenlijst > .em-banner');
    if (!kop) return;
    const io = new IntersectionObserver(([e]) => setInBeeld(!e.isIntersecting));
    io.observe(kop);
    return () => io.disconnect();
  }, []);
  const kies = (e: PointerEvent) => {
    const r = balk.current!.getBoundingClientRect();
    const i = Math.min(letters.length - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * letters.length)));
    setBelY(((i + 0.5) / letters.length) * r.height);
    const l = letters[i];
    if (l === actief) return;
    setActief(l);
    navigator.vibrate?.(4); // een tikje per letter waar het toestel dat kan (niet op iPhone)
    document.getElementById(`wl-${l}`)?.scrollIntoView({ block: 'start' });
  };
  if (letters.length < 2) return null;
  // Altijd aanwezig, zodat hij zacht in- en uitvaagt als de banner uit of in beeld komt (begrippen.css)
  return (
    <div
      ref={balk}
      className={`wl-balk${inBeeld ? ' is-zichtbaar' : ''}${actief ? ' is-bezig' : ''}`}
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        kies(e);
      }}
      onPointerMove={(e) => actief && kies(e)}
      onPointerUp={() => setActief('')}
      onPointerCancel={() => setActief('')}
    >
      {letters.map((l) => (
        <span key={l} className={l === actief ? 'is-actief' : undefined}>{l}</span>
      ))}
      {actief && <b className="wl-bel" style={{ top: belY }}>{actief}</b>}
    </div>
  );
}

export default function Woordenlijst() {
  const [zoek, setZoek] = useState('');
  const [gekozen, setGekozen] = useState(leesId);
  useEffect(() => {
    if (leesId()) zetAdresTerug();
    const opAdres = () => {
      const id = leesId();
      if (!id) return;
      setGekozen(id);
      zetAdresTerug();
    };
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, []);
  // Links naar een begrip binnen deze pagina (lijst, Zie ook, uitklap in het venster) wisselen alleen de state
  const opKlik = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest('a')?.getAttribute('href')?.match(/^#woordenlijst\/(.+)$/)?.[1];
    if (!id) return;
    e.preventDefault();
    setGekozen(decodeURIComponent(id));
  };
  const open = begripVan(gekozen) ?? null;
  const lijst = zoekBegrippen(zoek);
  const groepen = perLetter(lijst);
  const gezocht = zoek.trim();
  return (
    <section id="woordenlijst" className="am mm wl" onClickCapture={opKlik}>
      {/* Banner zoals Meer en Ontdek (zelfde hoogte): het aangeleverde beeld van het open boek met olielamp */}
      <header className="em-banner vg-ontdek-banner">
        <img src="/images/woordenlijst/banner.webp" alt="" width={1400} height={583} decoding="async" />
        <Kop terug="#meer" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Woordenlijst</h1>
          <Sierlijn />
          <p className="am-onder">Begrippen uit de Orthodoxe Kerk</p>
        </div>
      </header>
      <div className="mm-papier wl-papier">
        <label className="vg-hl-zoek fm-zoek">
          <Search aria-hidden="true" />
          <span className="sr-only">Zoek een begrip</span>
          <input type="search" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="Zoek een begrip" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
          {zoek && (
            <button type="button" className="fm-wis" aria-label="Zoekopdracht wissen" onClick={() => setZoek('')}>
              <X aria-hidden="true" />
            </button>
          )}
        </label>
        <p className="sr-only" aria-live="polite">{gezocht ? `${lijst.length} ${lijst.length === 1 ? 'begrip' : 'begrippen'}` : ''}</p>
        {lijst.length === 0 ? (
          <p className="wl-leeg">Geen begrip gevonden voor ‘{gezocht}’.</p>
        ) : (
          groepen.map(([l, bs]) => (
            <section key={l} aria-labelledby={`wl-${l}`}>
              <h2 id={`wl-${l}`} className="wl-letter">{l}</h2>
              <ul className="ov-lijst">
                {bs.map((b) => (
                  <li key={b.id}>
                    <a className="ov-rij is-zonder-beeld" href={`#woordenlijst/${b.id}`}>
                      <span className="ov-tekst">
                        <b>
                          {b.woord}
                          {b.concept && <span className="bg-concept wl-concept">Concept</span>}
                        </b>
                        <span>{b.kort}</span>
                      </span>
                      <ChevronRight className="ov-pijl" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
      {!open && <Letterbalk letters={groepen.map(([l]) => l)} />}
      <NaarBoven />
      {/* key: bij Zie ook opent het venster opnieuw voor het nieuwe begrip (bovenaan, uitklap dicht) */}
      <LiturgicalPopup kop="Woordenlijst"
        key={open?.id}
        lezen
        open={!!open}
        onClose={() => setGekozen('')}
        eigen={open?.id}
        content={
          open && {
            title: open.woord,
            eyebrow: open.concept ? 'Concept · Woordenlijst' : 'Woordenlijst',
            paragraphs: open.uitleg,
            sections: open.concept ? [{ note: 'Deze uitleg is een concept en wordt nog gecontroleerd.' }] : undefined,
          }
        }
        na={open?.zie?.length ? <ZieOok ids={open.zie} /> : null}
      />
    </section>
  );
}
