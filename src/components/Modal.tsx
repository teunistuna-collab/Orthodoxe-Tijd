import { hashNu } from '../lib/adres';
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useSwipe } from '../lib/swipe';
import { useTerugSluit } from '../lib/terug';
import { SLUITDUUR, grijpTerug, losLaten, rustig, useSluiten } from '../lib/sluiten';
import { achteruit } from '../lib/achteruit';
import { houdFocusBinnen } from '../lib/focus';
import AaKnop from './AaKnop';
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
  const [sluitend, sluitNu, herstel] = useSluiten(open, onClose);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const achterRef = useRef<HTMLDivElement | null>(null);
  const sleepKlok = useRef(0);
  // Na terug grijpen staat de CSS-animatie inline uit: eerst weer vrijgeven, zodat de uitgang speelt
  const sluit = () => {
    losLaten(frameRef.current);
    losLaten(achterRef.current);
    sluitNu();
  };
  useTerugSluit(open, sluit);
  // Het venster ligt in de bovenste laag van de browser (popover): boven alles, en los van de pagina eronder, die zo
  // achteruit kan wijken zonder het venster mee te nemen (lib/achteruit.ts). Waar popover ontbreekt: gewoon fixed.
  useLayoutEffect(() => {
    const achter = achterRef.current;
    if (open && achter && !achter.matches(':popover-open')) achter.showPopover?.();
  }, [open]);
  useEffect(() => {
    if (!open || sluitend || frameRef.current?.querySelector('.keuze-menu')) return;
    return achteruit();
  }, [open, sluitend]);
  // Tijdens de uitgang terug te grijpen (11-12-2026): het venster stopt waar het is en veert terug
  const grijp = () => {
    if (!herstel()) return;
    window.clearTimeout(sleepKlok.current);
    grijpTerug(frameRef.current);
    grijpTerug(achterRef.current);
  };
  // Naar een andere pagina (bijv. via de onderbalk): de pop-up hoort bij de vorige pagina en sluit. Binnen dezelfde pagina
  // (#vasten → #vasten/…) blijft hij open, want sommige pop-ups zetten zelf een adres.
  const sluitRef = useRef(onClose);
  useEffect(() => {
    sluitRef.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const pagina = () => hashNu().split('/')[0];
    const begin = pagina();
    const opAdres = () => pagina() !== begin && sluitRef.current();
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, [open]);

  // Focus naar de pop-up (schermlezer en toetsenbord beginnen in het venster) en bij sluiten terug naar waar hij vandaan kwam.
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
  // De grote titel is uit beeld gescrold: hij staat dan klein in de bovenbalk, op de plek van de datum (25-12-2026)
  const [titelWeg, setTitelWeg] = useState(false);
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
        const titelVak = papier.querySelector('.pk-titel');
        setTitelWeg(!!titelVak && titelVak.getBoundingClientRect().bottom < papier.getBoundingClientRect().top);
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

  // Mobiel: de sheet naar beneden trekken om te sluiten (10-12-2026). Aan de bovenbalk altijd; op de inhoud alleen als die
  // bovenaan staat en de beweging omlaag gaat (anders scrollt of bladert hij gewoon). Het venster volgt de vinger, naar boven
  // met toenemende weerstand, en de verduistering erachter wordt lichter naarmate het zakt. Bij loslaten telt waar de
  // beweging heen gaat (snelheid meegerekend, zoals iOS): voorbij de helft glijdt hij met de vaart van de vinger verder weg
  // (afremmend, niet eerst stil en dan versnellen), anders veert hij terug. Knoppen in de balk blijven gewoon knoppen.
  const sleep = useRef<{ y: number; t: number; dy: number; v: number } | null>(null);
  const sleepBegin = (y: number, t: number) => {
    sleep.current = { y, t, dy: 0, v: 0 };
  };
  const sleepNaar = (y: number, t: number) => {
    const s = sleep.current;
    const frame = frameRef.current;
    if (!s || !frame) return;
    const dy = y - s.y;
    const dt = t - s.t;
    if (dt > 0) s.v = ((dy - s.dy) / dt) * 1000;
    s.dy = dy;
    s.t = t;
    const h = frame.offsetHeight;
    const ty = dy >= 0 ? dy : (dy * h * 0.55) / (h - 0.55 * dy); // rubberband naar boven
    frame.style.animation = 'none';
    frame.style.transition = 'none';
    frame.style.transform = `translateY(${ty}px)`;
    const achter = frame.parentElement;
    if (achter) {
      achter.style.animation = 'none';
      achter.style.transition = 'none';
      achter.style.opacity = String(1 - Math.max(0, ty) / h);
    }
  };
  const sleepEind = (t: number) => {
    const s = sleep.current;
    const frame = frameRef.current;
    sleep.current = null;
    if (!s || !frame || s.dy === 0) return;
    if (t - s.t > 100) s.v = 0; // stilgehouden voor het loslaten: geen vaart meer
    const h = frame.offsetHeight;
    const achter = frame.parentElement;
    const eind = s.dy + ((s.v / 1000) * 0.998) / (1 - 0.998); // waar de beweging uitkomt (projectie van iOS)
    if (s.dy > 0 && eind > h / 2) {
      const duur = rustig() ? 0 : Math.min(SLUITDUUR, Math.max(100, ((h - s.dy) / Math.max(s.v, 1)) * 1000));
      frame.style.transition = `transform ${duur}ms cubic-bezier(.2, .6, .4, 1)`;
      frame.style.transform = `translateY(${h}px)`;
      if (achter) {
        achter.style.transition = `opacity ${duur}ms linear`;
        achter.style.opacity = '0';
      }
      sluitNu();
      // Sluit de ouder het venster toch niet, dan staat het er weer gewoon
      sleepKlok.current = window.setTimeout(() => {
        if (!frame.isConnected) return;
        frame.style.cssText = '';
        achter?.style.removeProperty('animation');
        achter?.style.removeProperty('transition');
        achter?.style.removeProperty('opacity');
      }, SLUITDUUR + 60);
      return;
    }
    const zacht = !rustig();
    frame.style.transition = zacht ? 'transform .3s cubic-bezier(.22, 1, .36, 1)' : 'none';
    frame.style.transform = '';
    if (achter) {
      achter.style.transition = zacht ? 'opacity .3s var(--ease)' : 'none';
      achter.style.opacity = '';
    }
  };
  const kopSleep = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' || !window.matchMedia('(max-width: 767.98px)').matches || (e.target as HTMLElement).closest('button')) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      sleepBegin(e.clientY, e.timeStamp);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => sleepNaar(e.clientY, e.timeStamp),
    onPointerUp: (e: PointerEvent<HTMLElement>) => sleepEind(e.timeStamp),
  };
  // Trekken op de inhoud: met touch-events, want alleen die kunnen het scrollen tegenhouden zodra duidelijk is dat de vinger
  // het blad omlaag trekt
  const sleepRef = useRef({ sleepBegin, sleepNaar, sleepEind });
  useEffect(() => {
    sleepRef.current = { sleepBegin, sleepNaar, sleepEind };
  });
  useEffect(() => {
    const papier = papierRef.current;
    if (!open || !papier || !window.matchMedia('(max-width: 767.98px)').matches || papier.closest('.exact-modal-frame')?.querySelector('.keuze-menu')) return;
    let start: { x: number; y: number } | null = null;
    let trekt = false;
    const begin = (e: TouchEvent) => {
      const t = e.touches[0];
      start = e.touches.length === 1 && papier.scrollTop <= 0 ? { x: t.clientX, y: t.clientY } : null;
      trekt = false;
    };
    const beweeg = (e: TouchEvent) => {
      if (!start) return;
      const t = e.touches[0];
      if (!trekt) {
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        // Omhoog (scrollen) of opzij (bladeren): niet trekken
        if (dy <= Math.abs(dx) || papier.scrollTop > 0) {
          start = null;
          return;
        }
        trekt = true;
        sleepRef.current.sleepBegin(t.clientY, e.timeStamp);
      }
      e.preventDefault();
      sleepRef.current.sleepNaar(t.clientY, e.timeStamp);
    };
    const eind = (e: TouchEvent) => {
      if (trekt) sleepRef.current.sleepEind(e.timeStamp);
      start = null;
      trekt = false;
    };
    papier.addEventListener('touchstart', begin, { passive: true });
    papier.addEventListener('touchmove', beweeg, { passive: false });
    papier.addEventListener('touchend', eind);
    papier.addEventListener('touchcancel', eind);
    return () => {
      papier.removeEventListener('touchstart', begin);
      papier.removeEventListener('touchmove', beweeg);
      papier.removeEventListener('touchend', eind);
      papier.removeEventListener('touchcancel', eind);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div ref={achterRef} popover="manual" className={`exact-modal-backdrop${sluitend ? ' is-sluitend' : ''}`} onClick={sluit}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titelId}
        ref={frameRef}
        tabIndex={-1}
        className={`exact-modal-frame pk ${maxWidth}${sluitend ? ' is-sluitend' : ''}`}
        onClick={(event) => event.stopPropagation()}
        onPointerDownCapture={grijp}
        onKeyDown={houdFocusBinnen}
        {...veeg}
      >
        {/* Bovenbalk (blijft staan bij scrollen): vorige · datum · volgende · sluiten */}
        <header className="pk-kop" {...kopSleep} onPointerCancel={kopSleep.onPointerUp}>
          <div className="pk-links">
            {kopNav && onVorige ? <button type="button" className="pk-nav" onClick={() => blader('l')} aria-label={vorigeLabel}><span aria-hidden="true">‹</span><span className="pk-nav-woord"> vorige</span></button> : leadingActions}
          </div>
          {titelWeg ? <p key="titel" className="pk-datum is-titel" aria-hidden="true">{title}</p> : <p key="datum" className="pk-datum">{kopDatum}</p>}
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
                <AaKnop />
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
