import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useSwipe } from '../lib/swipe';
import { useTerugSluit } from '../lib/terug';
import { rustig, useSluiten } from '../lib/sluiten';
import { houdFocusBinnen } from '../lib/focus';
import Leesbediening, { type Deel } from './Leesbediening';
import { useSchermAan } from '../lib/schermAan';
import './popup.css';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  actions?: ReactNode;
  leadingActions?: ReactNode;
  maxWidth?: string;
  labelledBy?: string;
  centerTitle?: boolean;
  onVorige?: () => void;
  onVolgende?: () => void;
  // Echte leesinhoud (gebed, dienst, psalm, lezing): leesbediening onderaan, leesvoorkeuren toepassen en het scherm aan houden.
  lezen?: boolean;
  // Alleen psalmen: opname bij de leesbediening (verschijnt pas als er een echt bestand is).
  leesAudio?: string;
  // Deelknop bij de leesbediening, met een deeplink naar deze inhoud.
  deel?: Deel;
  /** Midden in de bovenbalk, in bordeaux: de datum bij een pop-up over een dag, anders het onderwerp ("Schriftlezing",
   *  "Gebedsuur", "Vasten"). Elke pop-up vult hem, zodat de balk overal hetzelfde zegt: waar je bent (10-12-2026). */
  kopDatum?: string;
  /** Toon "‹ vorige" en "volgende ›" in de bovenbalk (met onVorige/onVolgende). */
  kopNav?: boolean;
  vorigeLabel?: string;
  volgendeLabel?: string;
  /** Kleine regel onder de titel (bijv. de titel of functie van een heilige). */
  ondertitel?: string;
  /** Verandert deze waarde, dan springt het leesvlak terug naar boven (andere heilige in hetzelfde venster). */
  inhoudSleutel?: string;
};

export default function Modal({ open, onClose, title, eyebrow, children, actions, leadingActions, maxWidth = 'max-w-3xl', labelledBy, centerTitle = false, onVorige, onVolgende, lezen = false, leesAudio, deel, kopDatum, kopNav = false, vorigeLabel = 'Vorige', volgendeLabel = 'Volgende', ondertitel, inhoudSleutel }: ModalProps) {
  // Bladeren onthoudt de richting, zodat de nieuwe inhoud uit die richting binnenschuift (zie het effect op inhoudSleutel)
  const richting = useRef<'l' | 'r' | null>(null);
  const blader = (r: 'l' | 'r') => {
    richting.current = r;
    (r === 'l' ? onVorige : onVolgende)?.();
  };
  const veeg = useSwipe(onVorige && (() => blader('l')), onVolgende && (() => blader('r')));
  const eigenId = useId();
  const titelId = labelledBy ?? eigenId;
  useSchermAan(open && lezen);
  // Sluiten door de gebruiker (×, naast het venster, Escape, terugknop) speelt eerst de uitgang; een paginawissel sluit meteen
  const [sluitend, sluit] = useSluiten(open, onClose);
  useTerugSluit(open, sluit);
  // Naar een andere pagina (bijv. via de onderbalk): de pop-up hoort bij de vorige pagina en sluit. Binnen dezelfde pagina
  // (#vasten → #vasten/…) blijft hij open, want sommige pop-ups zetten zelf een adres.
  const sluitRef = useRef(onClose);
  useEffect(() => {
    sluitRef.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const pagina = () => window.location.hash.split('/')[0];
    const begin = pagina();
    const opAdres = () => pagina() !== begin && sluitRef.current();
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, [open]);

  // Focus naar de pop-up (schermlezer en toetsenbord beginnen in het venster) en bij sluiten terug naar waar hij vandaan kwam.
  const frameRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const terug = document.activeElement as HTMLElement | null;
    frameRef.current?.focus({ preventScroll: true });
    return () => terug?.focus?.({ preventScroll: true });
  }, [open]);

  // Leesvensters: dunne gouden voortgangslijn bovenaan, en bij een lange tekst "Verder lezen" waar je gebleven was.
  // De plek wordt per tekst op dit toestel bewaard (sleutel: deeplink of titel) en vergeten zodra de tekst uit is.
  const papierRef = useRef<HTMLDivElement | null>(null);
  const balkRef = useRef<HTMLSpanElement | null>(null);
  const [hervat, setHervat] = useState<number | null>(null);
  const leesSleutel = `leesplek:${deel?.pad ?? title}`;
  useEffect(() => {
    const papier = papierRef.current;
    if (!open || !lezen || !papier) return;
    let bewaard = 0;
    try {
      bewaard = Number(localStorage.getItem(leesSleutel)) || 0;
    } catch {
      /* geen opslag */
    }
    setHervat(bewaard > 400 ? bewaard : null);
    let frame = 0;
    const opScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = papier.scrollHeight - papier.clientHeight;
        const deelGelezen = max > 0 ? papier.scrollTop / max : 0;
        balkRef.current?.style.setProperty('--gelezen', String(deelGelezen));
        if (papier.scrollTop > 200) setHervat(null);
        try {
          if (deelGelezen > 0.97) localStorage.removeItem(leesSleutel);
          else if (papier.scrollTop > 400) localStorage.setItem(leesSleutel, String(Math.round(papier.scrollTop)));
        } catch {
          /* geen opslag */
        }
      });
    };
    opScroll();
    papier.addEventListener('scroll', opScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      papier.removeEventListener('scroll', opScroll);
    };
  }, [open, lezen, leesSleutel]);

  useEffect(() => {
    const papier = papierRef.current;
    papier?.scrollTo({ top: 0 });
    // Na vorige/volgende: 8px uit de richting van het bladeren en invagen (180ms), bij "minder beweging" alleen invagen
    const r = richting.current;
    richting.current = null;
    if (!papier || !r) return;
    const stil = rustig();
    papier.animate(stil ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${r === 'r' ? 8 : -8}px)` }, { opacity: 1, transform: 'none' }], { duration: stil ? 150 : 180, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }, [inhoudSleutel]);

  // Mobiel: de sheet aan de bovenbalk naar beneden trekken om te sluiten (10-12-2026). Het venster volgt de vinger, naar
  // boven met toenemende weerstand. Bij loslaten telt waar de beweging heen gaat (snelheid meegerekend, zoals iOS): voorbij
  // de helft sluit hij vanaf de plek waar hij is, anders veert hij terug. Knoppen in de balk blijven gewoon knoppen.
  const sleep = useRef<{ y: number; t: number; dy: number; v: number } | null>(null);
  const kopSleep = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' || !window.matchMedia('(max-width: 767.98px)').matches || (e.target as HTMLElement).closest('button')) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      sleep.current = { y: e.clientY, t: e.timeStamp, dy: 0, v: 0 };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const s = sleep.current;
      const frame = frameRef.current;
      if (!s || !frame) return;
      const dy = e.clientY - s.y;
      const dt = e.timeStamp - s.t;
      if (dt > 0) s.v = ((dy - s.dy) / dt) * 1000;
      s.dy = dy;
      s.t = e.timeStamp;
      const h = frame.offsetHeight;
      const y = dy >= 0 ? dy : (dy * h * 0.55) / (h - 0.55 * dy); // rubberband naar boven
      frame.style.animation = 'none';
      frame.style.transition = 'none';
      frame.style.transform = `translateY(${y}px)`;
    },
    onPointerUp: () => {
      const s = sleep.current;
      const frame = frameRef.current;
      sleep.current = null;
      if (!s || !frame || s.dy === 0) return;
      const eind = s.dy + ((s.v / 1000) * 0.998) / (1 - 0.998); // waar de beweging uitkomt (projectie van iOS)
      if (s.dy > 0 && eind > frame.offsetHeight / 2) {
        frame.style.animation = ''; // de uitgang (popup.css) start vanaf de huidige plek
        sluit();
        return;
      }
      frame.style.transition = rustig() ? 'none' : 'transform .3s cubic-bezier(.22, 1, .36, 1)';
      frame.style.transform = '';
    },
  };

  if (!open) return null;

  return (
    <div className={`exact-modal-backdrop${sluitend ? ' is-sluitend' : ''}`} onClick={sluit}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titelId}
        ref={frameRef}
        tabIndex={-1}
        className={`exact-modal-frame pk ${maxWidth}${sluitend ? ' is-sluitend' : ''}`}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={houdFocusBinnen}
        {...veeg}
      >
        {/* Bovenbalk (blijft staan bij scrollen): vorige · datum · volgende · sluiten */}
        <header className="pk-kop" {...kopSleep} onPointerCancel={kopSleep.onPointerUp}>
          <div className="pk-links">
            {kopNav && onVorige ? <button type="button" className="pk-nav" onClick={() => blader('l')} aria-label={vorigeLabel}><span aria-hidden="true">‹</span><span className="pk-nav-woord"> vorige</span></button> : leadingActions}
          </div>
          <p className="pk-datum">{kopDatum}</p>
          <div className="pk-rechts">
            {kopNav && onVolgende && <button type="button" className="pk-nav" onClick={() => blader('r')} aria-label={volgendeLabel}><span className="pk-nav-woord">volgende </span><span aria-hidden="true">›</span></button>}
            {actions}
            <button type="button" onClick={sluit} className="exact-modal-close pk-sluit" aria-label="Sluiten"><X /></button>
          </div>
        </header>
        <div className="exact-modal-vlak">
          {lezen && <span ref={balkRef} className="lees-voortgang" aria-hidden="true" />}
          <div ref={papierRef} className={`exact-modal-paper${centerTitle ? ' exact-modal-centered' : ''}${lezen ? ' lees-vlak' : ''}`}>
            {/* Kop van het blad: label, titel, ondertitel en sierlijn (zie index.css, Bouw 163) */}
            <div className="pk-titelblok">
              {eyebrow && <p className="pk-label">{eyebrow}</p>}
              <h2 id={titelId} className="pk-titel">{title}</h2>
              {ondertitel && <p className="pk-onder">{ondertitel}</p>}
              <span className="pk-sierlijn" aria-hidden="true" />
            </div>
            {lezen && (
              <div className="pk-lees">
                <Leesbediening audioSrc={leesAudio} deel={deel} />
              </div>
            )}
            {children}
          </div>
          {lezen && hervat !== null && (
            <button
              type="button"
              className="lees-hervat"
              onClick={() => {
                papierRef.current?.scrollTo({ top: hervat, behavior: 'smooth' });
                setHervat(null);
              }}
            >
              Verder lezen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
