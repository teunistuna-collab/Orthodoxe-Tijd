import { useLayoutEffect, useRef, useState, type MouseEvent, type RefObject, type TouchEvent } from 'react';
import { rustig } from './sluiten';
import { vervangAdres } from './vorigAdres';

// Bladeren tussen pagina's van dezelfde reeks (de dagen van de week, de perioden van Pascha): vegen over de inhoud of de
// knoppen onderaan. De oude pagina glijdt met de vaart van de vinger weg, de nieuwe schuift van dezelfde kant in; de laag
// zelf blijft staan (klasse is-blader op de laag) en loopt in tint over van de vorige pagina naar de eigen tint. Bladeren
// vervangt de stap in de geschiedenis, zodat de terugknop van de telefoon naar het overzicht gaat, niet langs alle pagina's.
// Dezelfde beweging als in de Psalter-lezer (PsalterMobiel.tsx).

const ZACHT = 'cubic-bezier(.22, 1, .36, 1)';
type Richting = 'vorige' | 'volgende';

// Het laatste bladeren: richting en de tint van de laag die je verliet; alleen kort geldig, zodat een later geopende pagina
// niet alsnog van opzij inschuift.
let blad: { r: Richting; t: number; kleur?: string } | null = null;
const laagVan = (el: Element | null) => el?.closest('.am-laag') as HTMLElement | null;
export const markeerBlader = (r: Richting, vanuit?: Element | null) => {
  const laag = laagVan(vanuit ?? null);
  blad = { r, t: Date.now(), kleur: laag ? getComputedStyle(laag).backgroundColor : undefined };
};

/** Bladeren met een knop (15-12-2026, gelijkgetrokken met vegen): de inhoud ([data-blader], zie useVeegBlader) wijkt kort
 *  24px in de bladerrichting en vervaagt (120ms), daarna schuift de nieuwe pagina van de andere kant in (useBladerIn).
 *  Zonder geschiedenisstap, zodat Terug naar het overzicht of de ingang gaat. */
export function bladerNaar(r: Richting, href: string, vanuit: Element) {
  const vlak = vanuit.closest('.am-laag')?.querySelector<HTMLElement>('[data-blader]') ?? null;
  markeerBlader(r, vlak ?? vanuit);
  if (!vlak || rustig()) return vervangAdres(href);
  const uit = vlak.animate([{}, { opacity: 0, transform: `translateX(${r === 'volgende' ? -24 : 24}px)` }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
  uit.finished.then(() => {
    vervangAdres(href);
    // Blijft dezelfde inhoud staan (geen nieuwe pagina), dan staat hij er gewoon weer
    requestAnimationFrame(() => requestAnimationFrame(() => uit.cancel()));
  }, () => {});
}

/** Of er net gebladerd is: dan speelt een laag niet de beweging van dieper gaan of Terug (MobielLaag.tsx, Laag). */
export const netGebladerd = () => !!blad && Date.now() - blad.t < 1000;

/** onClick voor een link naar de vorige of volgende pagina: zelfde beweging en geschiedenis als vegen. */
export const bladerKlik = (r: Richting) => (e: MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  bladerNaar(r, e.currentTarget.href, e.currentTarget);
};

/** Richting waarmee deze pagina werd geopend (of null), plus het inschuiven van `ref` vanaf die kant. */
export function useBladerIn(ref: RefObject<HTMLElement | null>) {
  const [vorig] = useState(() => (blad && Date.now() - blad.t < 1000 ? blad : null));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!vorig || !el) return;
    const kort = rustig();
    el.animate(kort ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${vorig.r === 'volgende' ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: kort ? 150 : 220, easing: ZACHT });
    // De tint van de laag loopt over van de vorige pagina (bijv. de Goede Week naar het licht van Pascha)
    const laag = laagVan(el);
    if (laag && vorig.kleur && vorig.kleur !== getComputedStyle(laag).backgroundColor) laag.animate([{ backgroundColor: vorig.kleur }, {}], { duration: 250, easing: 'ease-out' });
  }, [vorig, ref]);
  return vorig?.r ?? null;
}

// Weerstand voorbij de rand die toeneemt naarmate je verder trekt (Apple: Designing Fluid Interfaces)
const rubber = (x: number, breedte: number, c = 0.55) => (x * breedte * c) / (breedte + c * Math.abs(x));

/** Touch-handlers om te vegen naar `vorige` of `volgende`: een adres, of een functie die de inhoud ter plekke wisselt (de
 *  dagen bij Heiligen, Feesten en Vasten); ontbreekt er een, dan geeft de inhoud met weerstand mee. 10px om te zien of het vegen of scrollen is, dan 1:1 met de vinger, bij loslaten de vaart doorgerekend. De randen
 *  (24px) blijven voor de terugveeg van de browser. */
export function useVeegBlader(ref: RefObject<HTMLElement | null>, vorige?: string | (() => void), volgende?: string | (() => void)) {
  const veeg = useRef<{ x: number; y: number; t: number; dx: number; v: number; as: 'x' | 'y' | null; toon: number } | null>(null);
  // Terugveren na een afgebroken veeg (17-12-2026): kritisch gedempte veer (respons 0,3 s) die de vaart van de vinger
  // overneemt en onderweg weer te pakken is; `stand` = waar het vlak nu staat.
  const veer = useRef<{ raf: number; stand: number } | null>(null);
  const zet = (el: HTMLElement, x: number) => {
    el.style.transition = 'none';
    el.style.transform = x ? `translateX(${x}px)` : '';
    el.style.opacity = x ? String(Math.max(0.4, 1 - Math.abs(x) / 600)) : '';
  };
  const veerTerug = (el: HTMLElement, x0: number, v0: number) => {
    const w = (2 * Math.PI) / 0.3;
    const begin = performance.now();
    const stap = (nu: number) => {
      const t = (nu - begin) / 1000;
      const x = (x0 + (v0 + w * x0) * t) * Math.exp(-w * t);
      if (Math.abs(x) < 0.5 && t > 0.05) {
        veer.current = null;
        return zet(el, 0);
      }
      zet(el, x);
      veer.current = { raf: requestAnimationFrame(stap), stand: x };
    };
    veer.current = { raf: requestAnimationFrame(stap), stand: x0 };
  };
  const eind = (e: TouchEvent) => {
    const s = veeg.current;
    const el = ref.current;
    veeg.current = null;
    if (!s || !el || s.as !== 'x') return;
    if (e.timeStamp - s.t > 100) s.v = 0; // vinger stond stil voor het loslaten: geen vaart meer
    const punt = s.dx + ((s.v / 1000) * 0.998) / (1 - 0.998);
    const doel = punt < 0 ? volgende : vorige;
    if (doel && Math.abs(punt) > el.offsetWidth / 3) {
      const r: Richting = punt < 0 ? 'volgende' : 'vorige';
      const ga = () => {
        if (typeof doel === 'string') return vervangAdres(doel);
        doel();
        // Wisselt de inhoud ter plekke zonder nieuw element, dan staat hij er gewoon weer
        el.style.transition = 'none';
        el.style.transform = '';
        el.style.opacity = '';
      };
      if (typeof doel === 'string') markeerBlader(r, el);
      if (rustig()) return ga();
      // De oude pagina glijdt met de vaart van de vinger verder weg (hooguit 180ms), daarna komt de nieuwe binnen
      const naar = (r === 'volgende' ? -1 : 1) * el.offsetWidth;
      const duur = Math.min(180, Math.max(80, (Math.abs(naar - s.dx) / Math.max(Math.abs(s.v), 1)) * 1000));
      el.style.transition = `transform ${duur}ms cubic-bezier(.2, .6, .4, 1), opacity ${duur}ms`;
      el.style.transform = `translateX(${naar}px)`;
      el.style.opacity = '0';
      window.setTimeout(ga, duur);
      return;
    }
    if (rustig() || !s.toon) return zet(el, 0);
    veerTerug(el, s.toon, s.v);
  };
  return {
    // Het vlak dat bij bladeren met een knop kort wegwijkt (bladerNaar)
    'data-blader': '',
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      // Pak je het vlak tijdens het terugveren, dan blijft het staan waar het is en volgt het de vinger vanaf daar
      const onderweg = veer.current;
      if (onderweg) {
        cancelAnimationFrame(onderweg.raf);
        veer.current = null;
      }
      const stand = onderweg?.stand ?? 0;
      veeg.current = e.touches.length > 1 || t.clientX < 24 || t.clientX > window.innerWidth - 24 ? null : { x: t.clientX - stand, y: t.clientY, t: e.timeStamp, dx: stand, v: 0, as: onderweg ? 'x' : null, toon: stand };
      if (!veeg.current && onderweg && ref.current) zet(ref.current, 0);
    },
    onTouchMove: (e: TouchEvent) => {
      const s = veeg.current;
      const el = ref.current;
      if (!s || !el) return;
      const t = e.touches[0];
      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      if (!s.as) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        s.as = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (s.as !== 'x') return;
      const dt = e.timeStamp - s.t;
      if (dt >= 1) s.v = ((dx - s.dx) / dt) * 1000;
      s.dx = dx;
      s.t = e.timeStamp;
      const x = (dx < 0 ? volgende : vorige) ? dx : rubber(dx, el.offsetWidth);
      s.toon = x;
      zet(el, x);
    },
    onTouchEnd: eind,
    onTouchCancel: eind,
  };
}
