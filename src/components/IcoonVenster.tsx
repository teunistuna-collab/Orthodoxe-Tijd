import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';
import { rustig } from '../lib/sluiten';
import { useTerugSluit } from '../lib/terug';
import './icoonvenster.css';

// Een icoon van dichtbij (25-12-2026): tik op het beeld bovenaan een feest en het schuift vanuit zijn uitsnede naar het
// midden, in zijn geheel. Twee keer tikken of knijpen zoomt in, slepen verschuift; het kruisje, een tik naast het icoon,
// Escape of de terugknop brengt het terug naar zijn plek in de pagina.

const ZACHT = 'cubic-bezier(.22, 1, .36, 1)';
const BOVEN = 72; // ruimte voor het kruisje
const ONDER = 88; // ruimte voor de titel

export default function IcoonKnop({ src, titel }: { src: string; titel: string }) {
  const klein = useRef<HTMLImageElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="fm-icoon-knop" aria-label={`Bekijk het icoon van dichtbij: ${titel}`} onClick={() => klein.current?.naturalWidth && setOpen(true)}>
        <img ref={klein} src={src} alt="" decoding="async" style={{ visibility: open ? 'hidden' : undefined }} />
        <span className="fm-icoon-teken" aria-hidden="true"><Maximize2 strokeWidth={1.6} /></span>
      </button>
      {open && <Venster klein={klein} src={src} titel={titel} onSluit={() => setOpen(false)} />}
    </>
  );
}

function Venster({ klein, src, titel, onSluit }: { klein: RefObject<HTMLImageElement | null>; src: string; titel: string; onSluit: () => void }) {
  const venster = useRef<HTMLDialogElement>(null);
  const groot = useRef<HTMLImageElement>(null);
  // Plaats en maat van het hele icoon op het scherm (b, h, x0, y0) en de stand van het zoomen (s, x, y)
  const m = useRef({ b: 0, h: 0, x0: 0, y0: 0, s: 1, x: 0, y: 0, max: 1, bezig: true });
  const vingers = useRef(new Map<number, { id: number; x: number; y: number }>());
  const tik = useRef({ laatste: 0, bewogen: 0 });
  const [kanZoomen, setKanZoomen] = useState(true);

  const maat = () => {
    const k = klein.current!;
    const v = k.naturalWidth / k.naturalHeight;
    const o = m.current;
    o.b = Math.min(innerWidth, 560, (innerHeight - BOVEN - ONDER) * v);
    o.h = o.b / v;
    o.x0 = (innerWidth - o.b) / 2;
    o.y0 = BOVEN + (innerHeight - BOVEN - ONDER - o.h) / 2;
    // Niet verder inzoomen dan het bestand scherp genoeg is; kleine bestanden zoomen niet
    const max = Math.min(3, (k.naturalWidth * 1.3) / o.b);
    o.max = max < 1.25 ? 1 : max;
    setKanZoomen(o.max > 1);
    Object.assign(groot.current!.style, { width: `${o.b}px`, height: `${o.h}px`, left: `${o.x0}px`, top: `${o.y0}px` });
  };
  // Zo ligt het grote icoon precies op de uitsnede (object-fit: cover) in de pagina
  const uitsnede = () => {
    const { b, h, x0, y0 } = m.current;
    const k = klein.current!.getBoundingClientRect();
    const [px, py] = getComputedStyle(klein.current!).objectPosition.split(' ').map((p) => parseFloat(p) / 100);
    const f = Math.max(k.width / b, k.height / h);
    const dx = (k.width - b * f) * px;
    const dy = (k.height - h * f) * py;
    return {
      transform: `translate(${k.left + dx - x0}px, ${k.top + dy - y0}px) scale(${f})`,
      clipPath: `inset(${-dy / f}px ${(b * f + dx - k.width) / f}px ${(h * f + dy - k.height) / f}px ${-dx / f}px)`,
    };
  };
  const zet = () => {
    const o = m.current;
    // Het icoon blijft in beeld: niet verder schuiven dan zijn rand
    const grens = (p: number, begin: number, lengte: number, ruimte: number) =>
      lengte * o.s <= ruimte ? (ruimte - lengte * o.s) / 2 - begin : Math.min(-begin, Math.max(ruimte - lengte * o.s - begin, p));
    o.x = o.s === 1 ? 0 : grens(o.x, o.x0, o.b, innerWidth);
    o.y = o.s === 1 ? 0 : grens(o.y, o.y0, o.h, innerHeight);
    groot.current!.style.transform = `translate(${o.x}px, ${o.y}px) scale(${o.s})`;
    venster.current!.classList.toggle('is-ingezoomd', o.s > 1.02);
  };
  const zoom = (px: number, py: number, naar: number) => {
    const o = m.current;
    const s = Math.min(o.max, Math.max(1, naar));
    o.x = px - o.x0 - ((px - o.x0 - o.x) * s) / o.s;
    o.y = py - o.y0 - ((py - o.y0 - o.y) * s) / o.s;
    o.s = s;
    zet();
  };

  useLayoutEffect(() => {
    const v = venster.current!;
    if (!v.open) v.showModal();
    maat();
    zet();
    const duur = rustig() ? 0 : 520;
    const van = uitsnede();
    v.querySelector('.iv-nacht')!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duur, easing: ZACHT });
    v.querySelectorAll('.iv-rest').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duur && 300, delay: duur && 280, fill: 'backwards' }));
    const a = groot.current!.animate([van, { transform: 'none', clipPath: 'inset(0px)' }], { duration: duur, easing: ZACHT });
    m.current.bezig = true;
    a.finished.then(() => (m.current.bezig = false), () => {});
    const opMaat = () => {
      maat();
      m.current.s = Math.min(m.current.s, m.current.max);
      zet();
    };
    window.addEventListener('resize', opMaat);
    return () => {
      a.cancel();
      window.removeEventListener('resize', opMaat);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- alleen bij het openen
  }, []);

  const weg = useRef(false);
  const sluit = () => {
    if (weg.current) return;
    weg.current = true;
    m.current.bezig = true;
    const v = venster.current!;
    const g = groot.current!;
    // Ook tijdens het openen: terug vanaf waar het icoon nu staat
    const nu = getComputedStyle(g);
    const van = { transform: nu.transform, clipPath: nu.clipPath === 'none' ? 'inset(0px)' : nu.clipPath };
    const opties: KeyframeAnimationOptions = { duration: rustig() ? 0 : 380, easing: ZACHT, fill: 'forwards' };
    v.querySelectorAll('.iv-rest').forEach((e) => e.animate([{ opacity: 0 }], { ...opties, duration: rustig() ? 0 : 120 }));
    v.querySelector('.iv-nacht')!.animate([{ opacity: 0 }], opties);
    g.animate([van, uitsnede()], opties).finished.then(onSluit, onSluit);
  };
  useTerugSluit(true, sluit);
  // Sluit de browser het venster zelf (Escape of het teruggebaar van Android), dan toch met de beweging terug
  const sluitRef = useRef(sluit);
  useEffect(() => {
    const v = venster.current!;
    const opCancel = (e: Event) => {
      e.preventDefault();
      sluitRef.current();
    };
    v.addEventListener('cancel', opCancel);
    return () => v.removeEventListener('cancel', opCancel);
  }, []);

  const neer = (e: PointerEvent<HTMLDialogElement>) => {
    if (m.current.bezig || (e.target as Element).closest('button')) return;
    if (!vingers.current.size) tik.current.bewogen = 0;
    vingers.current.set(e.pointerId, { id: e.pointerId, x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const beweeg = (e: PointerEvent) => {
    const oud = vingers.current.get(e.pointerId);
    if (!oud || m.current.bezig) return;
    const o = m.current;
    const ander = [...vingers.current.values()].find((v) => v.id !== e.pointerId);
    if (ander) {
      const afstand = (x: number, y: number) => Math.hypot(x - ander.x, y - ander.y);
      zoom((e.clientX + ander.x) / 2, (e.clientY + ander.y) / 2, (o.s * afstand(e.clientX, e.clientY)) / Math.max(1, afstand(oud.x, oud.y)));
      tik.current.bewogen = 99;
    } else {
      tik.current.bewogen += Math.hypot(e.clientX - oud.x, e.clientY - oud.y);
      if (o.s > 1) {
        o.x += e.clientX - oud.x;
        o.y += e.clientY - oud.y;
        zet();
      }
    }
    vingers.current.set(e.pointerId, { id: e.pointerId, x: e.clientX, y: e.clientY });
  };
  const los = (e: PointerEvent) => {
    if (!vingers.current.delete(e.pointerId) || vingers.current.size || tik.current.bewogen > 8 || e.type !== 'pointerup') return;
    const g = groot.current!;
    const r = g.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return sluit();
    if (e.timeStamp - tik.current.laatste >= 350) {
      tik.current.laatste = e.timeStamp;
      return;
    }
    tik.current.laatste = 0;
    const van = g.style.transform;
    zoom(e.clientX, e.clientY, m.current.s > 1.05 ? 1 : 2.4);
    g.animate([{ transform: van }, { transform: g.style.transform }], { duration: rustig() ? 0 : 320, easing: ZACHT });
  };

  return createPortal(
    <dialog ref={venster} className="iv" aria-label={`Icoon: ${titel}`} onKeyDown={(e) => e.stopPropagation()} onPointerDown={neer} onPointerMove={beweeg} onPointerUp={los} onPointerCancel={los}>
      <div className="iv-nacht" />
      <img ref={groot} src={src} alt={`Ikoon: ${titel}`} draggable={false} />
      <div className="iv-titel iv-rest">
        <b>{titel}</b>
        {kanZoomen && <span>Tik twee keer om in te zoomen</span>}
      </div>
      <button type="button" className="iv-dicht iv-rest" aria-label="Sluiten" onClick={sluit}><X strokeWidth={1.6} aria-hidden="true" /></button>
    </dialog>,
    document.body,
  );
}
