import { Fragment, useEffect, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react';
import { ChevronLeft } from 'lucide-react';
import { vergrendelScroll } from '../lib/scrollLock';
import { SLUITDUUR, rustig } from '../lib/sluiten';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import DeelKnop from './DeelKnop';
import { huidigAdres, vorigeAdres } from '../lib/vorigAdres';
import Leesbediening from './Leesbediening';
import { useBegrippen } from './Begrippen';
import './adem-mobiel.css';

// Gedeelde onderdelen van de mobiele weergaven volgens de mock-ups (Adem, Etmaal): sierlijn, schermvullende laag en
// kopbalk met "Terug". Opmaak: adem-mobiel.css (.am-…).

export function Sierlijn({ licht }: { licht?: boolean }) {
  return (
    <span className={`am-sierlijn${licht ? ' is-licht' : ''}`} aria-hidden="true">
      <span />
      <svg viewBox="0 0 24 24"><path d="M12 4v16M6 12h12" /><path d="m12 4-1.5 2.5h3ZM12 20l-1.5-2.5h3ZM6 12l2.5-1.5v3ZM18 12l-2.5-1.5v3Z" /></svg>
      <span />
    </span>
  );
}

/** Schermvullende weergave (2, 3, 4): over de onderbalk heen, de pagina eronder scrolt niet mee. De focus gaat naar de
 *  titel (een h1 met tabIndex -1), zodat een schermlezer meldt waar je bent; Esc doet hetzelfde als "Terug". */
export function Laag({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const los = vergrendelScroll();
    // Na het sluiten de focus terug op wat het venster opende (als dat er nog is)
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const titel = ref.current?.querySelector<HTMLElement>('h1[tabindex="-1"]');
    (titel ?? ref.current)?.focus({ preventScroll: true });
    // De rest van de pagina achter het venster is niet bereikbaar met Tab of een schermlezer (aria-modal alleen is niet genoeg)
    // Ook de onderbalk (die onder het venster ligt). Geen aria-modal: dan zou een schermlezer ook de spelerbalk (Speler.tsx,
    // buiten het venster) verbergen; inert houdt de rest al onbereikbaar.
    // Alleen als het venster de onderbalk ook bedekt: een laag boven de onderbalk (.em-laag: Etmaal, Instellingen, Feesten,
    // Boeken, …) laat hem zichtbaar en bruikbaar.
    const nav = ref.current?.classList.contains('em-laag') ? null : document.querySelector<HTMLElement>('.bottom-nav');
    const achter = [...(ref.current?.parentElement?.children ?? []), ...(nav ? [nav] : [])].filter((e): e is HTMLElement => e !== ref.current && e instanceof HTMLElement && !e.inert);
    achter.forEach((e) => (e.inert = true));
    return () => {
      achter.forEach((e) => (e.inert = false));
      los();
      if (opener?.isConnected) requestAnimationFrame(() => opener.focus({ preventScroll: true }));
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`am-laag ${className}`}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        ref.current?.querySelector<HTMLAnchorElement>('.am-kop .am-terug')?.click();
      }}
    >
      {children}
    </div>
  );
}


/** Kopbalk met "Terug". Met `slim`: kwam je van een ander scherm van dezelfde pagina (bijv. #pascha → #pascha/goede-week),
 *  dan gaat Terug echt een stap terug (ook de terugknop van de telefoon blijft kloppen); anders naar `terug`, zonder een
 *  extra stap in de geschiedenis. */
export function Kop({ terug, licht, merk = licht, rechts, slim }: { terug: string; licht?: boolean; merk?: boolean; rechts?: ReactNode; slim?: boolean }) {
  const opKlik = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    // In een schermvullende laag (niet het gebedsscherm, dat per stap wisselt): eerst de uitgang spelen (index.css,
    // .am-laag.is-sluitend), dan pas weg. Escape klikt ook op Terug; de terugknop van de telefoon gaat meteen.
    const laag = e.currentTarget.closest<HTMLElement>('.am-laag:not(.gw)');
    if (laag && !rustig()) {
      e.preventDefault();
      if (laag.classList.contains('is-sluitend')) return;
      laag.classList.add('is-sluitend');
      setTimeout(() => {
        gaTerug();
        // Blijft de laag toch staan (zelfde adres), dan weer zichtbaar
        setTimeout(() => laag.classList.remove('is-sluitend'), 200);
      }, SLUITDUUR);
      return;
    }
    if (!slim) return;
    e.preventDefault();
    gaTerug();
  };
  const gaTerug = () => {
    if (!slim) {
      window.location.href = terug;
      return;
    }
    const pagina = (h: string) => h.split('/')[0];
    const vorigAdres = vorigeAdres();
    const nu = huidigAdres();
    // Kwam je terug uit een dieper scherm van dit scherm (bijv. na het bidden: …/bid/2 → het feest), dan is dat niet waar
    // je vandaan kwam: een stap terug zou dat scherm weer openen
    const dieper = !!vorigAdres?.startsWith(`${nu}/`);
    if (vorigAdres && vorigAdres !== nu && !dieper && (vorigAdres === terug || pagina(vorigAdres) === pagina(nu))) window.history.back();
    else window.location.replace(terug);
  };
  return (
    <div className={`am-kop${licht ? ' is-licht' : ''}`}>
      <a className="am-terug" href={terug} onClick={opKlik}>
        <ChevronLeft aria-hidden="true" /> Terug
      </a>
      {merk ? <span className="am-merk">Orthodoxe Tijd</span> : <span />}
      <span className="am-kop-rechts">{rechts}</span>
    </div>
  );
}


/** Leesweergave op warm perkament (Adem en Etmaal): kopbalk met Terug, tekstgrootte en delen; daaronder het ornament,
 *  de titel, een sierlijn, de inleiding en de tekst. De tekst volgt de leesbediening (lees-vlak / lees-tekst). */
/** `vlak`: extra eigenschappen voor het leesvlak, bijv. ref en touch-handlers om te bladeren (lib/bladeren.ts). */
export function LeesWeergave({ titel, ondertitel, onder, boven, terug, deelPad, className = '', slim, vlak, children }: { titel: string; ondertitel?: string; onder?: ReactNode; boven?: ReactNode; terug: string; deelPad: string; className?: string; slim?: boolean; vlak?: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }; children: ReactNode }) {
  const [bediening, setBediening] = useState(false);
  return (
    <Laag className={`am-lees ${className}`} label={titel}>
      <Kop
        terug={terug}
        licht
        merk={false}
        slim={slim}
        rechts={
          <>
            <button type="button" className="am-knopje am-aa" aria-expanded={bediening} aria-label="Tekstgrootte en avondweergave" onClick={() => setBediening((b) => !b)}>
              Aa
            </button>
            <DeelKnop titel={titel} pad={deelPad} className="am-knopje" />
          </>
        }
      />
      {bediening && <Leesbediening className="am-lb" />}
      <article className="am-lees-vlak lees-vlak" {...vlak}>
        {boven}
        <h1 className="am-lees-titel" tabIndex={-1}>{titel}</h1>
        {ondertitel && <p className="am-lees-ondertitel">{ondertitel}</p>}
        <Sierlijn />
        {onder && <p className="am-lees-onder">{onder}</p>}
        <div className="lees-tekst">{children}</div>
        <Sierlijn />
      </article>
    </Laag>
  );
}

/** De tekst van een verdieping (lib/cyclusTeksten.ts): citaat, alinea's en secties met koppen, lijsten en tabellen. */
export function PopupTekst({ inhoud }: { inhoud: PopupInhoud }) {
  const b = useBegrippen(inhoud);
  return (
    <>
      {inhoud.highlight && <blockquote className="am-lees-citaat">{inhoud.highlight}</blockquote>}
      {inhoud.paragraphs.map((p, i) => (
        <Fragment key={i}>
          <p>{b.tekst(`p${i}`, p)}</p>
          {b.uitklap(`p${i}`)}
        </Fragment>
      ))}
      {inhoud.sections?.map((s, i) => (
        <section key={i}>
          {s.heading && <h2>{s.heading}</h2>}
          {s.paragraphs?.map((p, j) => (
            <Fragment key={j}>
              <p>{b.tekst(`s${i}p${j}`, p)}</p>
              {b.uitklap(`s${i}p${j}`)}
            </Fragment>
          ))}
          {s.items && (
            <ul>
              {s.items.map((it, j) => (
                <li key={j}>
                  {b.tekst(`s${i}i${j}`, it)}
                  {b.uitklap(`s${i}i${j}`)}
                </li>
              ))}
            </ul>
          )}
          {s.after?.map((p, j) => (
            <Fragment key={j}>
              <p>{b.tekst(`s${i}a${j}`, p)}</p>
              {b.uitklap(`s${i}a${j}`)}
            </Fragment>
          ))}
          {s.note && <p className="am-noot">{s.note}</p>}
          {s.table && (
            <div className="am-tabel-wrap">
              <table className="am-tabel">
                <thead>
                  <tr>{s.table.head.map((k) => <th key={k}>{k}</th>)}</tr>
                </thead>
                <tbody>
                  {s.table.rows.map((r, j) => (
                    <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </>
  );
}
