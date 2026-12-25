import { naarAdres } from '../lib/adres';
import { Fragment, useEffect, useLayoutEffect, useRef, type HTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { vergrendelScroll } from '../lib/scrollLock';
import { SLUITDUUR, grijpTerug, losLaten, rustig } from '../lib/sluiten';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import DeelKnop from './DeelKnop';
import { huidigAdres, vorigeAdres } from '../lib/vorigAdres';
import { markeerTerug } from '../lib/navigatie';
import { Bladwijzer } from './Knoppen';
import { bladerNaar, netGebladerd, useBladerIn, useVeegBlader } from '../lib/bladeren';
import AaKnop from './AaKnop';
import { useBegrippen } from './Begrippen';
import './adem-mobiel.css';

// Gedeelde onderdelen van de mobiele weergaven volgens de mock-ups (Adem, Etmaal): sierlijn, schermvullende laag en
// kopbalk met "Terug". Opmaak: adem-mobiel.css (.am-…).

// Verdieping (Etmaal, Week, Jaar): een eigen kopje met een open lijst, zoals Etmaal sinds 17-12-2026 (21-12-2026).
export function Verdieping({ items, pad }: { items: { key: string; titel: string }[]; pad: string }) {
  return (
    <section>
      <h2 className="am-label em-kop">Verdieping</h2>
      <ul className="em-lijst cy-lijst">
        {items.map(({ key, titel }) => (
          <li key={key}>
            <a href={`#${pad}/lees/${key}`}>
              <span className="cy-tekst"><b>{titel}</b></span>
              <ChevronRight className="am-pijl" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Sierlijn({ licht }: { licht?: boolean }) {
  return (
    <span className={`am-sierlijn${licht ? ' is-licht' : ''}`} aria-hidden="true">
      <span />
      <svg viewBox="0 0 24 24"><path d="M12 4v16M6 12h12" /><path d="m12 4-1.5 2.5h3ZM12 20l-1.5-2.5h3ZM6 12l2.5-1.5v3ZM18 12l-2.5-1.5v3Z" /></svg>
      <span />
    </span>
  );
}

// Wanneer de terugknop van de telefoon (of history.back) het laatst ging: een venster dat dan verdwijnt, speelt alsnog zijn
// uitgang (zie Laag).
let terugOp = -1e9;
window.addEventListener('popstate', () => {
  terugOp = performance.now();
});
// Wanneer "Volgende" in een leeslaag het laatst ging: het oude hoofdstuk wijkt dan onder het nieuwe weg (zie Laag).
const volgendeOp = -1e9;

/** Terugvegen vanaf de linkerrand (10-12-2026): als zelfstandige app heeft de iPhone geen terugveeg, en Terug zit bovenin.
 *  Voor een laag en (sinds 10-12-2026) ook voor een pagina met Terug (Kop). Het vlak volgt de vinger (alleen naar rechts);
 *  bij loslaten telt de vaart mee: verder dan een derde gaat het met die vaart weg naar rechts en dan Terug, anders veert
 *  het terug. `vind` geeft de Terug-link op het moment van vegen (geen link: niet vegen). Geeft de opruimfunctie terug. */
function randVeeg(el: HTMLElement, vind: (el: HTMLElement) => HTMLAnchorElement | null | undefined, negeer?: (doel: Element) => boolean) {
  let s: { x: number; y: number; t: number; dx: number; v: number; as: 'x' | 'y' | null } | null = null;
  // Terugveren als kritisch gedempte veer (17-12-2026): begint met de vaart van de vinger, zonder doorschieten
  // (respons 0,3 s). Tijdens het veren is het vlak weer te grijpen, vanaf waar het nu staat.
  let veer = 0;
  let stand = 0;
  const veerTerug = (x0: number, v0: number) => {
    el.style.transition = 'none';
    if (rustig()) {
      el.style.transform = '';
      return;
    }
    const w = (2 * Math.PI) / 0.3;
    const t0 = performance.now();
    const stap = (nu: number) => {
      const t = (nu - t0) / 1000;
      const x = (x0 + (v0 + w * x0) * t) * Math.exp(-w * t);
      if (t > 0.05 && Math.abs(x) < 0.5) {
        stand = 0;
        el.style.transform = '';
        return;
      }
      stand = Math.max(0, x);
      el.style.transform = `translateX(${stand}px)`;
      veer = requestAnimationFrame(stap);
    };
    veer = requestAnimationFrame(stap);
  };
  const begin = (e: TouchEvent) => {
    const t = e.touches[0];
    const van = stand;
    s = e.touches.length === 1 && t.clientX < 24 + van && !(e.target instanceof Element && negeer?.(e.target)) && vind(el) ? { x: t.clientX - van, y: t.clientY, t: e.timeStamp, dx: van, v: 0, as: null } : null;
    if (s && van) {
      cancelAnimationFrame(veer);
      stand = 0;
    }
  };
  const beweeg = (e: TouchEvent) => {
    if (!s) return;
    const t = e.touches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (!s.as) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      s.as = dx > Math.abs(dy) ? 'x' : 'y';
    }
    if (s.as !== 'x') return;
    const dt = e.timeStamp - s.t;
    if (dt >= 1) s.v = ((dx - s.dx) / dt) * 1000;
    s.dx = dx;
    s.t = e.timeStamp;
    el.style.transition = 'none';
    el.style.transform = `translateX(${Math.max(0, dx)}px)`;
  };
  const eind = (e: TouchEvent) => {
    const g = s;
    s = null;
    if (!g || g.as !== 'x') return;
    if (e.timeStamp - g.t > 100) g.v = 0;
    const breed = el.offsetWidth;
    if (g.dx + ((g.v / 1000) * 0.998) / (1 - 0.998) > breed / 3) {
      el.classList.add('is-weg');
      const terug = () => {
        vind(el)?.click();
        // Blijft het vlak toch staan (zelfde adres), of is het een pagina die nu verborgen is: weer op zijn plek
        window.setTimeout(() => {
          if (!el.isConnected) return;
          el.classList.remove('is-weg');
          el.style.transition = 'none';
          el.style.transform = '';
        }, 300);
      };
      if (rustig()) return terug();
      const duur = Math.min(200, Math.max(80, ((breed - g.dx) / Math.max(g.v, 1)) * 1000));
      el.style.transition = `transform ${duur}ms cubic-bezier(.2, .6, .4, 1)`;
      el.style.transform = `translateX(${breed}px)`;
      window.setTimeout(terug, duur);
      return;
    }
    veerTerug(g.dx, g.v);
  };
  el.addEventListener('touchstart', begin, { passive: true });
  el.addEventListener('touchmove', beweeg, { passive: true });
  el.addEventListener('touchend', eind);
  el.addEventListener('touchcancel', eind);
  return () => {
    el.removeEventListener('touchstart', begin);
    el.removeEventListener('touchmove', beweeg);
    el.removeEventListener('touchend', eind);
    el.removeEventListener('touchcancel', eind);
    cancelAnimationFrame(veer);
  };
}

// Pagina's met Terug (Kop buiten een laag): één veeg per pagina, ook als er twee Koppen tegelijk staan
const paginaVeeg = new WeakMap<HTMLElement, { n: number; los: () => void }>();

/** Schermvullende weergave (2, 3, 4): over de onderbalk heen, de pagina eronder scrolt niet mee. De focus gaat naar de
 *  titel (een h1 met tabIndex -1), zodat een schermlezer meldt waar je bent; Esc doet hetzelfde als "Terug". */
export function Laag({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Sloot de terugknop van de telefoon het venster (het adres veranderde, het venster is meteen weg), dan glijdt een kopie
  // langs dezelfde weg weg als Terug doet (10-12-2026). Niet als het venster zijn uitgang al speelde (Terug, terugvegen) of
  // bij het gebedsscherm (wisselt per stap).
  // Tussen hoofdstukken (11-12-2026, review beweging Liturgie): bij "Volgende" blijft een kopie van het oude hoofdstuk
  // onder het nieuwe liggen en wijkt het iets naar links (zoals een pagina heen); komt een laag terug (Terug naar het vorige
  // hoofdstuk, de terugknop van de telefoon), dan schuift hij van links terug onder de kopie die naar rechts weggaat.
  useLayoutEffect(() => {
    const el = ref.current;
    const geboren = performance.now();
    // Bladeren (vorige/volgende) is geen Terug: de browser meldt elke adreswissel als popstate (15-12-2026)
    const gebladerd = netGebladerd();
    if (el && !rustig() && !gebladerd && !el.matches('.gw') && geboren - terugOp < 400) el.classList.add('is-terugkomst');
    return () => {
      const nu = performance.now();
      const heen = nu - volgendeOp < 400;
      // Niet bij het meteen weer opruimen van een net geplaatste laag (StrictMode in ontwikkeling)
      if (!el?.parentElement || nu - geboren < 50 || rustig() || netGebladerd() || (!heen && nu - terugOp > 400) || el.matches('.gw, .is-sluitend, .is-weg')) return;
      const spook = el.cloneNode(true) as HTMLElement;
      spook.inert = true;
      spook.removeAttribute('role');
      losLaten(spook); // een vastgezette animatie niet meekopiëren
      spook.classList.remove('is-terugkomst');
      spook.classList.add(heen ? 'is-wijkend' : 'is-sluitend');
      // Heen ligt de kopie onder het nieuwe hoofdstuk (ervoor in de pagina), terug erboven (een laag die terugkomt kan
      // ná de kopie in de pagina komen)
      el.parentElement.insertBefore(spook, heen ? el : el.nextSibling);
      if (!heen) spook.style.zIndex = String((parseInt(getComputedStyle(el).zIndex, 10) || 0) + 1);
      spook.scrollTop = el.scrollTop;
      const weg = () => spook.remove();
      spook.addEventListener('animationend', weg);
      window.setTimeout(weg, (heen ? 400 : SLUITDUUR) + 120);
    };
  }, []);
  useEffect(() => randVeeg(ref.current!, (el) => el.querySelector<HTMLAnchorElement>('.am-kop .am-terug')), []);
  // Leeslagen (met Aa): de kopbalk blijft bovenaan staan (adem-mobiel.css), maar maakt bij verder lezen plaats en komt bij
  // een stukje terugscrollen weer terug, zoals in Safari (10-12-2026). Niet terwijl het paneel Aa open is.
  // Is de grote titel uit beeld, dan staat hij klein in de balk; bij verder lezen blijft daarvan een smalle strook over, met
  // alleen de titel (25-12-2026). Een tik op die strook haalt de hele balk terug.
  useEffect(() => {
    const el = ref.current;
    const kop = el?.querySelector<HTMLElement>(':scope > .am-kop');
    if (!el || !kop?.querySelector('.aa')) return;
    let vorig = el.scrollTop;
    const opScroll = () => {
      const y = el.scrollTop;
      const d = y - vorig;
      const h1 = kop.querySelector('.am-kop-titel') && el.querySelector('h1');
      const titel = !!h1 && h1.getBoundingClientRect().bottom < el.getBoundingClientRect().top + kop.offsetHeight;
      kop.classList.toggle('met-titel', titel);
      if (!titel) kop.classList.remove('is-smal');
      if (Math.abs(d) < 8) return;
      vorig = y;
      // Aan het eind van de tekst staat de hele balk er weer, met Terug
      const weg = d > 0 && y > kop.offsetHeight * 2 && y + el.clientHeight < el.scrollHeight - 8 && !el.querySelector('.aa-paneel');
      kop.classList.toggle('is-smal', weg && titel);
      kop.classList.toggle('is-verborgen', weg && !titel && !h1);
    };
    const opTik = () => kop.classList.remove('is-smal');
    el.addEventListener('scroll', opScroll, { passive: true });
    kop.addEventListener('click', opTik);
    return () => {
      el.removeEventListener('scroll', opScroll);
      kop.removeEventListener('click', opTik);
    };
  }, []);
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
export function Kop({ terug, licht, merk = licht, rechts, slim, titel }: { titel?: string; terug: string; licht?: boolean; merk?: boolean; rechts?: ReactNode; slim?: boolean }) {
  const kopRef = useRef<HTMLDivElement>(null);
  // Op een pagina (niet in een laag, die veegt zelf): terugvegen vanaf de rand zoals in de lagen (10-12-2026). Niet vanuit
  // een laag of pop-up die in de pagina openstaat.
  useEffect(() => {
    const kop = kopRef.current;
    const blad = kop?.closest<HTMLElement>('.pagina');
    if (!kop || !blad || kop.closest('.am-laag')) return;
    const al = paginaVeeg.get(blad);
    if (al) al.n++;
    else
      paginaVeeg.set(blad, {
        n: 1,
        los: randVeeg(
          blad,
          (b) => [...b.querySelectorAll<HTMLAnchorElement>('.am-kop .am-terug')].find((a) => !a.closest('.am-laag') && a.offsetParent),
          (doel) => !!doel.closest('.am-laag, .exact-modal-backdrop, dialog'),
        ),
      });
    return () => {
      const v = paginaVeeg.get(blad);
      if (!v || --v.n > 0) return;
      v.los();
      paginaVeeg.delete(blad);
    };
  }, []);
  const opKlik = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    // In een schermvullende laag (niet het gebedsscherm, dat per stap wisselt): eerst de uitgang spelen (index.css,
    // .am-laag.is-sluitend), dan pas weg. Escape klikt ook op Terug; de terugknop van de telefoon gaat meteen.
    // Na terugvegen (is-weg) is het venster al weggegleden: meteen terug
    // Bij "minder beweging" is de uitgang een korte vervaging (index.css). Tijdens de uitgang is de laag terug te grijpen:
    // aanraken breekt het sluiten af en de laag veert terug (11-12-2026).
    const laag = e.currentTarget.closest<HTMLElement>('.am-laag:not(.gw):not(.is-weg)');
    if (laag) {
      e.preventDefault();
      if (laag.classList.contains('is-sluitend')) return;
      losLaten(laag);
      // Tik je Terug terwijl de laag nog binnenkomt: de uitgang begint waar de laag nu staat, niet op zijn eindplek
      // (geen sprong; de uitgang heeft alleen een eindframe, dus de inline stand is zijn begin) (17-12-2026)
      const binnenkomend = laag.getAnimations().some((a) => a.playState === 'running');
      if (binnenkomend) {
        const nu = getComputedStyle(laag);
        laag.style.transform = nu.transform;
        laag.style.opacity = nu.opacity;
      }
      laag.classList.add('is-sluitend');
      laag.dispatchEvent(new Event('laag-sluit')); // kwam de laag uit een kaart, dan krimpt hij daar weer naartoe (lib/kaartovergang.ts)
      const grijp = () => {
        window.clearTimeout(klok);
        laag.classList.remove('is-sluitend');
        grijpTerug(laag);
      };
      laag.addEventListener('pointerdown', grijp, { once: true });
      const klok = window.setTimeout(() => {
        laag.removeEventListener('pointerdown', grijp);
        gaTerug();
        // Blijft de laag toch staan (zelfde adres), dan weer zichtbaar
        setTimeout(() => {
          laag.classList.remove('is-sluitend');
          laag.style.removeProperty('transform');
          laag.style.removeProperty('opacity');
        }, 200);
      }, SLUITDUUR);
      return;
    }
    // Terug op een pagina: de paginawissel schuift naar rechts weg (App.tsx)
    if (!e.currentTarget.closest('.am-laag')) markeerTerug();
    if (!slim) return;
    e.preventDefault();
    gaTerug();
  };
  const gaTerug = () => {
    if (!slim) {
      naarAdres(terug);
      return;
    }
    const pagina = (h: string) => h.split('/')[0];
    const vorigAdres = vorigeAdres();
    const nu = huidigAdres();
    // Kwam je terug uit een dieper scherm van dit scherm (bijv. na het bidden: …/bid/2 → het feest), dan is dat niet waar
    // je vandaan kwam: een stap terug zou dat scherm weer openen
    const dieper = !!vorigAdres?.startsWith(`${nu}/`);
    if (vorigAdres && vorigAdres !== nu && !dieper && (vorigAdres === terug || pagina(vorigAdres) === pagina(nu))) window.history.back();
    else naarAdres(terug, true);
  };
  return (
    <div ref={kopRef} className={`am-kop${licht ? ' is-licht' : ''}`}>
      <a className="am-terug" href={terug} onClick={opKlik}>
        <ChevronLeft aria-hidden="true" /> Terug
      </a>
      {merk ? <span className="am-merk">Orthodoxe Tijd</span> : <span />}
      {titel && <span className="am-kop-titel" aria-hidden="true">{titel}</span>}
      <span className="am-kop-rechts">{rechts}</span>
    </div>
  );
}


/** Leesweergave op warm perkament (Adem en Etmaal): kopbalk met Terug, tekstgrootte en delen; daaronder het ornament,
 *  de titel, een sierlijn, de inleiding en de tekst. De tekst volgt de leesbediening (lees-vlak / lees-tekst). */
/** `vlak`: extra eigenschappen voor het leesvlak, bijv. ref en touch-handlers om te bladeren (lib/bladeren.ts). */
/** Een kaart onderaan een leeslaag; het label is standaard 'Volgende' */
type Volgende = { href: string; titel: string; label?: string };

export function LeesWeergave({ titel, ondertitel, onder, boven, terug, deelPad, className = '', slim, vlak, volgende, vorige, children }: { titel: string; ondertitel?: string; onder?: ReactNode; boven?: ReactNode; terug: string; deelPad: string; className?: string; slim?: boolean; vlak?: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }; volgende?: Volgende | Volgende[]; vorige?: Volgende; children: ReactNode }) {
  // Vorige en volgende hoofdstuk (15-12-2026, gelijkgetrokken): bladeren zoals bij Week en het Psalter (lib/bladeren.ts),
  // met vegen of de knoppen; de laag-over-laag-beweging blijft voor dieper gaan en Terug. Alleen binnen dezelfde pagina;
  // een eigen `vlak` (met eigen vegen) gaat voor.
  const vlakRef = useRef<HTMLElement>(null);
  const richting = useBladerIn(vlakRef);
  const binnen = (v?: Volgende) => (v && v.href.split('/')[0] === huidigAdres().split('/')[0] ? v.href : undefined);
  const veeg = useVeegBlader(vlakRef, binnen(vorige), binnen([volgende ?? []].flat()[0]));
  const vlakProps = vlak ?? (volgende || vorige ? { ref: vlakRef, ...veeg } : {});
  const blader = (r: 'vorige' | 'volgende', v: Volgende) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!binnen(v) || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    bladerNaar(r, v.href, e.currentTarget);
  };
  return (
    <Laag className={`am-lees ${className}${richting ? ' is-blader' : ''}`} label={titel}>
      <Kop
        terug={terug}
        licht
        merk={false}
        slim={slim}
        titel={titel}
        rechts={
          <>
            <DeelKnop titel={titel} pad={deelPad} className="am-knopje" />
            <AaKnop />
          </>
        }
      />
      <article className="am-lees-vlak lees-vlak" {...vlakProps}>
        {boven}
        <h1 className="am-lees-titel" tabIndex={-1}>{titel}</h1>
        {ondertitel && <p className="am-lees-ondertitel">{ondertitel}</p>}
        <Sierlijn />
        {onder && <p className="am-lees-onder">{onder}</p>}
        <div className="lees-tekst">{children}</div>
        <Sierlijn />
        {/* Doorlezen naar het volgende hoofdstuk van de verdieping (11-12-2026) en terug naar het vorige, als bladwijzer
            (Knoppen.tsx, 23-12-2026). Zijn er twee volgende, dan staan ze onder elkaar; terug hoort bij de laatste. */}
        {(volgende || vorige) && (
          <div className="am-bladwijzers">
            {[volgende ?? []].flat().slice(0, -1).map((v) => <Bladwijzer key={v.href} label={v.titel} volgende={{ ...v, onClick: blader('volgende', v) }} />)}
            <Bladwijzer
              label="Bladeren door de hoofdstukken"
              vorige={vorige && { ...vorige, onClick: blader('vorige', vorige) }}
              volgende={[volgende ?? []].flat().slice(-1).map((v) => ({ ...v, onClick: blader('volgende', v) }))[0]}
            />
          </div>
        )}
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
