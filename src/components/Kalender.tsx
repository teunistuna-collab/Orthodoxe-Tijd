import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from 'react';
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../lib/context';
import { addDays, dagInfo, kerkRegel, MAANDEN, utc, WEEKDAGEN_KORT, formatDag, hoofdletter, maandRooster, formatLang } from '../lib/kalender';
import { useSwipe } from '../lib/swipe';
import { NIVEAUS, VASTEN_GROEPEN, vastenGroep, type VastenGroep } from '../lib/vasten';
import { isPaascyclus, lezingSoort, roosterMelding, vertaalRef, vertaalTag, type HtcLezingRef } from '../lib/htc';
import { OPEN_POPUP_EVENT, type OpenPopupDetail } from '../lib/events';
import { usePaginaOpen } from '../lib/paginaOpen';
import { useTerugSluit } from '../lib/terug';
import { useMobiel } from '../lib/desktop';
import { actieveCyclus } from '../lib/seizoen';
import { geboortecyclusVoor } from '../lib/geboortecyclus';
import type { DagInfo, Mode } from '../lib/kalender';
import { VastenSymbool, KruisTeken } from './ui';
import { eersteHeilige, heiligeTitel, heiligenVanDag as dagHeiligen } from '../lib/heiligenPopup';
import NisKop from './NisKop';
import { BannerBeeld, MaandNav, Sierlijn } from './onderdelen';
import { BLAD, KERK, KRUIS } from './symbolen';
import './Vandaag.css';
import './ontwerp.css';
import './kalender-mobiel.css';
import DonkerKnop from './DonkerKnop';
import ZoekKnop from './ZoekKnop';

// Kalender volgens het overdrachtspakket (referentie kalender-pascha-feesten-vasten.png, paneel 1): de kop met het
// verluchte boek, de maand (maandag eerst, de gekozen dag in bordeaux, vandaag met een stip; tekens voor feest, groot
// feest en vasten en een streepje in de liturgische kleur) met de legenda, en de gekozen dag als register: heiligen,
// lezingen, vasten, feesten en Paschacyclus. Alle gegevens uit de bestaande kalender, het leesrooster en het Heiligenjaar;
// elke regel opent het bestaande venster. Op brede schermen staan maand en dag naast elkaar.

// Vastentijden als band in het raster (21-12-2026): de vier grote vasten (Heilige Week hoort bij de Grote Vasten)
const VASTENTIJDEN = new Set(['Grote Vasten', 'Apostelvasten', 'Dormitionvasten', 'Geboortevasten']);
const vastentijd = (c?: { vasten: { periode: string | null } }) => {
  const p = c?.vasten.periode === 'Heilige Week' ? 'Grote Vasten' : c?.vasten.periode;
  return p && VASTENTIJDEN.has(p) ? p : null;
};

const TEKEN = { pascha: <KruisTeken />, groot: '✠', ander: '✦' };
const kleineLetter = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const SOORT_LABEL = { apostel: 'Apostel', evangelie: 'Evangelie', oud: 'Oude Testament' } as const;

function Regel({ titel, symbool, onClick, children }: { titel: string; symbool: ReactNode; onClick: () => void; children: ReactNode }) {
  return (
    <li>
      <button type="button" className="ot-rij" onClick={onClick}>
        <span className="ot-rij-symbool" aria-hidden="true">{symbool}</span>
        <span className="ot-rij-tekst">
          <b>{titel}</b>
          <span>{children}</span>
        </span>
        <ChevronRight className="ot-rij-pijl" aria-hidden="true" />
      </button>
    </li>
  );
}

// Mobiel (mock-up 02_kalender, rechtertelefoon): een lage banner, de maand op perkament (ook de dagen van de buurmaanden,
// lichter) en de gekozen dag direct eronder als één kaart met vier regels: heiligen en feesten, vasten, schriftlezingen
// en het kerkelijk ritme. Dezelfde gegevens, state en vensters als de webweergave.
function MRegel({ titel, beeld, onClick, href, niveau, children }: { titel: string; /** Rangorde zoals op Vandaag */ niveau?: 'is-kern' | 'is-lezingen' | 'is-achtergrond'; beeld: ReactNode; onClick?: () => void; href?: string; children: ReactNode }) {
  const inhoud = (
    <>
      <span className="km-regel-beeld" aria-hidden="true">{beeld}</span>
      <span className="km-regel-tekst">
        <b>{titel}</b>
        {children}
      </span>
      <ChevronRight className="km-pijl" aria-hidden="true" />
    </>
  );
  return (
    <li className={niveau}>
      {href ? (
        <a className="km-regel" href={href}>{inhoud}</a>
      ) : (
        <button type="button" className="km-regel" onClick={onClick}>{inhoud}</button>
      )}
    </li>
  );
}

const ICONEN = '/images/vandaag/iconen';

// Het hele jaar in één beeld (25-12-2026): twaalf kleine maanden met alleen stippen; de vastentijden als band, de grote
// feesten rood en Pascha als kruis. Een tik op een maand opent die maand.
function JaarRaster({ jaar, maand, mode, vandaagYmd, kies }: { jaar: number; maand: number; mode: Mode; vandaagYmd: string; kies: (m: number) => void }) {
  const maanden = useMemo(() => {
    const uit: DagInfo[][] = Array.from({ length: 12 }, () => []);
    for (let d = utc(jaar, 1, 1); d.getUTCFullYear() === jaar; d = addDays(d, 1)) uit[d.getUTCMonth()].push(dagInfo(d, mode, vandaagYmd));
    return uit;
  }, [jaar, mode, vandaagYmd]);
  const alle = maanden.flat();
  let n = 0;
  return maanden.map((dagen, i) => {
    const groot = dagen.filter((c) => c.feesten[0]?.groot || c.feesten[0]?.soort === 'pascha');
    return (
      <button
        key={i}
        type="button"
        className={`km-mini${i + 1 === maand ? ' is-huidig' : ''}`}
        onClick={() => kies(i + 1)}
        aria-label={[`${hoofdletter(MAANDEN[i])} ${jaar}`, ...groot.map((c) => `${c.dag}: ${c.feesten[0].naam}`)].join(', ')}
      >
        <b>{hoofdletter(MAANDEN[i])}</b>
        <span className="km-mini-dagen" style={{ '--begin': ((dagen[0].civil.getUTCDay() + 6) % 7) + 1 } as CSSProperties}>
          {dagen.map((c) => {
            const t = vastentijd(c);
            const begin = t && vastentijd(alle[n - 1]) !== t && n > 0;
            const eind = t && vastentijd(alle[n + 1]) !== t && n < alle.length - 1;
            n++;
            const pascha = c.feesten[0]?.soort === 'pascha';
            return (
              <i key={c.ymd} className={[t && 'is-vasten', begin && 'is-begin', eind && 'is-eind', pascha ? 'is-pascha' : c.feesten[0]?.groot && 'is-groot', c.isVandaag && 'is-vandaag'].filter(Boolean).join(' ') || undefined}>
                {pascha && TEKEN.pascha}
              </i>
            );
          })}
        </span>
      </button>
    );
  });
}

export default function Kalender() {
  const { mode, vandaag, vandaagYmd, heiligen, rooster, vraagRooster, openDag, openDagLezingen, openDagHeiligen, openDagPascha } = useApp();
  const open = usePaginaOpen('kalender');
  const [cur, setCur] = useState({ y: vandaag.getUTCFullYear(), m: vandaag.getUTCMonth() + 1 });
  const [geselecteerdeYmd, setGeselecteerdeYmd] = useState(vandaagYmd);
  const [legendaOpen, setLegendaOpen] = useState(false);
  // Mobiel: het hele jaar in beeld; de terugknop van de telefoon gaat terug naar de maand
  const [jaarOpen, setJaarOpen] = useState(false);
  useTerugSluit(open && jaarOpen, () => setJaarOpen(false));
  // Bladert iemand in het dagvenster naar een andere dag, dan loopt de kalender mee (App.tsx: openDag).
  useEffect(() => {
    const opDag = (e: Event) => {
      const y = (e as CustomEvent<string>).detail;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(y)) return;
      const [jj, mm] = y.split('-').map(Number);
      setCur({ y: jj, m: mm });
      setGeselecteerdeYmd(y);
    };
    window.addEventListener('kalender-dag', opDag);
    return () => window.removeEventListener('kalender-dag', opDag);
  }, []);

  const alleCellen = useMemo(() => maandRooster(cur.y, cur.m, mode, vandaagYmd), [cur, mode, vandaagYmd]);
  // Alleen zoveel weken als de maand nodig heeft (5 of 6).
  const laatste = alleCellen.map((c) => c.maand).lastIndexOf(cur.m);
  const cellen = alleCellen.slice(0, Math.ceil((laatste + 1) / 7) * 7);
  const geselecteerd = cellen.find((c) => c.ymd === geselecteerdeYmd) ?? cellen.find((c) => c.isVandaag) ?? cellen.find((c) => c.maand === cur.m) ?? cellen[0];

  useEffect(() => vraagRooster(geselecteerd.ymd), [geselecteerd.ymd, vraagRooster]);

  const heiligenVanDag = dagHeiligen(geselecteerd.kerkKey, heiligen?.HEILIGEN, geselecteerd.ymd);
  // Net als op Vandaag eerst de lezingen van de paschacyclus (zonder die van de heilige); zijn die er niet, dan de andere.
  const alleLezingen = rooster?.[geselecteerd.ymd] ?? [];
  const paasLezingen = alleLezingen.filter(isPaascyclus);
  const lezingen = paasLezingen.length ? paasLezingen : alleLezingen;
  // Samenvatting: eerst de lezingen van de Liturgie (apostel en evangelie), daarna Metten, Uren en Vespers.
  const neven = (l: HtcLezingRef) => /Matins|Hour|Vespers/i.test(l.tag);
  const lezingenEerst = [...lezingen.filter((l) => !neven(l)), ...lezingen.filter(neven)];

  const vorige = () => setCur((c) => (c.m === 1 ? { y: c.y - 1, m: 12 } : { y: c.y, m: c.m - 1 }));
  const volgende = () => setCur((c) => (c.m === 12 ? { y: c.y + 1, m: 1 } : { y: c.y, m: c.m + 1 }));
  const veegMaand = useSwipe(vorige, volgende);
  const isHuidigeMaand = cur.y === vandaag.getUTCFullYear() && cur.m === vandaag.getUTCMonth() + 1;
  // Mobiel (10-12-2026): een andere maand schuift in vanuit de richting waarin je bladert (220ms, bij "minder beweging"
  // alleen invagen); vegen volgt de vinger en beslist bij loslaten op waar de beweging uitkomt (projectie zoals iOS).
  const rasterRef = useRef<HTMLDivElement | null>(null);
  // Het rondje van de gekozen dag glijdt naar de nieuwe dag (21-12-2026); bij een andere maand of maatwissel springt het
  const kiezerRef = useRef<HTMLSpanElement | null>(null);
  const kiezerMaand = useRef('');
  useLayoutEffect(() => {
    const raster = rasterRef.current;
    const kiezer = kiezerRef.current;
    if (!raster || !kiezer) {
      kiezerMaand.current = '';
      return;
    }
    const zet = (glij: boolean) => {
      const cel = raster.querySelector<HTMLElement>('.km-cel.is-gekozen');
      if (!cel) return;
      kiezer.style.transition = glij ? '' : 'none';
      kiezer.style.transform = `translate(${cel.offsetLeft + cel.offsetWidth / 2}px, ${cel.offsetTop + cel.offsetHeight / 2}px)`;
      kiezer.style.opacity = '1';
    };
    const maand = `${cur.y}-${cur.m}`;
    zet(kiezerMaand.current === maand);
    kiezerMaand.current = maand;
    // ResizeObserver meldt zich ook direct bij observe(); die eerste melding overslaan, anders springt het rondje
    let eerste = true;
    const ro = new ResizeObserver(() => (eerste ? (eerste = false) : zet(false)));
    ro.observe(raster);
    return () => ro.disconnect();
  }, [geselecteerd.ymd, cur.y, cur.m, jaarOpen]);
  const maandRichting = useRef<'l' | 'r' | null>(null);
  const stil = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const naarMaand = (y: number, m: number) => {
    const verschil = y * 12 + m - (cur.y * 12 + cur.m);
    if (verschil) maandRichting.current = verschil > 0 ? 'r' : 'l';
    setCur({ y, m });
  };
  const blader = (r: 'l' | 'r') => {
    maandRichting.current = r;
    if (jaarOpen) setCur((c) => ({ y: c.y + (r === 'r' ? 1 : -1), m: c.m }));
    else (r === 'l' ? vorige : volgende)();
  };
  // Van maand naar jaar en terug: het raster zoomt uit of in rond de gekozen kleine maand
  const miniRef = useRef<DOMRect | null>(null);
  const wisselJaar = (m = cur.m) => {
    miniRef.current = (jaarOpen && rasterRef.current?.children[m - 1]?.getBoundingClientRect()) || null;
    maandRichting.current = null;
    if (m !== cur.m) setCur({ y: cur.y, m });
    setJaarOpen(!jaarOpen);
  };
  const wasJaar = useRef(false);
  useLayoutEffect(() => {
    const el = rasterRef.current;
    if (!el || wasJaar.current === jaarOpen) return;
    wasJaar.current = jaarOpen;
    const vak = el.getBoundingClientRect();
    const mini = jaarOpen ? el.querySelector('.is-huidig')?.getBoundingClientRect() : miniRef.current;
    const vaag = { opacity: 0 };
    let van: Keyframe = vaag;
    if (mini && !stil()) {
      const schaal = mini.width / vak.width;
      const x = mini.left - vak.left;
      const y = mini.top - vak.top;
      van = { ...vaag, transform: jaarOpen ? `scale(${1 / schaal}) translate(${-x}px, ${-y}px)` : `translate(${x}px, ${y}px) scale(${schaal})` };
    }
    el.style.transformOrigin = '0 0';
    el.animate([van, { opacity: 1, transform: 'none' }], { duration: stil() ? 150 : 360, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }, [jaarOpen]);
  useEffect(() => {
    const el = rasterRef.current;
    const r = maandRichting.current;
    maandRichting.current = null;
    if (!el || !r) return;
    el.style.transition = '';
    el.style.transform = '';
    el.style.opacity = '';
    el.animate(stil() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${r === 'r' ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: stil() ? 150 : 220, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }, [cur.y, cur.m]);
  const veeg = useRef<{ x: number; y: number; t: number; dx: number; v: number; as: 'x' | 'y' | null } | null>(null);
  const veegRaster = {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      veeg.current = { x: t.clientX, y: t.clientY, t: e.timeStamp, dx: 0, v: 0, as: null };
    },
    onTouchMove: (e: TouchEvent) => {
      const s = veeg.current;
      const el = rasterRef.current;
      if (!s || !el) return;
      const t = e.touches[0];
      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      if (!s.as) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; // eerst 10px om te zien of het vegen of scrollen is
        s.as = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (s.as !== 'x') return;
      const dt = e.timeStamp - s.t;
      if (dt >= 1) s.v = ((dx - s.dx) / dt) * 1000;
      s.dx = dx;
      s.t = e.timeStamp;
      el.style.transition = 'none';
      el.style.transform = `translateX(${dx}px)`;
      el.style.opacity = String(Math.max(0.4, 1 - Math.abs(dx) / 600));
    },
    onTouchEnd: (e: TouchEvent) => {
      const s = veeg.current;
      const el = rasterRef.current;
      veeg.current = null;
      if (!s || !el || s.as !== 'x') return;
      if (e.timeStamp - s.t > 100) s.v = 0; // vinger stond stil voor het loslaten: geen vaart meer
      const eind = s.dx + ((s.v / 1000) * 0.998) / (1 - 0.998);
      if (Math.abs(eind) > el.offsetWidth / 3) return blader(eind < 0 ? 'r' : 'l');
      el.style.transition = stil() ? 'none' : 'transform .3s cubic-bezier(.22, 1, .36, 1), opacity .3s';
      el.style.transform = '';
      el.style.opacity = '';
    },
  };
  const naarVandaag = () => {
    setJaarOpen(false);
    naarMaand(vandaag.getUTCFullYear(), vandaag.getUTCMonth() + 1);
    setGeselecteerdeYmd(vandaagYmd);
  };
  const openVasten = () => window.dispatchEvent(new CustomEvent<OpenPopupDetail>(OPEN_POPUP_EVENT, { detail: { pagina: 'vasten', sleutel: geselecteerd.ymd } }));
  const kerkRegelTekst = kerkRegel(geselecteerd.civil, mode);
  const groepGekozen = vastenGroep(geselecteerd.vasten.niveau);
  const mobiel = useMobiel();

  const celLabel = (c: DagInfo) => {
    const feest = c.feesten[0];
    const heilige = eersteHeilige(dagHeiligen(c.kerkKey, heiligen?.HEILIGEN, c.ymd));
    return [
      `${hoofdletter(formatLang(c.civil))}${c.isVandaag ? ' (vandaag)' : ''}`,
      feest ? feest.naam : heilige ? heiligeTitel(heilige.naam) : '',
      feest?.soort === 'pascha' ? 'Pascha' : feest?.groot ? 'groot feest' : '',
      c.vasten.label === NIVEAUS[c.vasten.niveau].label ? kleineLetter(c.vasten.label) : c.vasten.label,
    ].filter(Boolean).join(', ');
  };

  if (mobiel) {
    // Een dag uit een buurmaand opent die maand met die dag gekozen.
    const kies = (c: DagInfo) => {
      if (c.maand !== cur.m) naarMaand(c.civil.getUTCFullYear(), c.maand);
      setGeselecteerdeYmd(c.ymd);
      // Staat de dagweergave (grotendeels) onder de vouw, dan er zacht naartoe schuiven.
      requestAnimationFrame(() => {
        const dag = document.getElementById('km-dag-datum');
        if (!dag) return;
        const top = dag.getBoundingClientRect().top;
        if (top > window.innerHeight - 260) window.scrollTo({ top: window.scrollY + top - 96, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    };
    const inMaand = cellen.filter((c) => c.maand === cur.m);
    const feesten = geselecteerd.feesten;
    const eerste = heiligenVanDag[0];
    const cyclus = actieveCyclus(geselecteerd.civil, mode);
    // De periode binnen de Geboortecyclus (bijv. "De Geboortevasten"), zoals op Vandaag
    const geboorteStap = cyclus === 'geboorte' ? geboortecyclusVoor(geselecteerd.civil, mode) : null;
    const geboortePeriode = geboorteStap?.stappen.find((s) => s.key === geboorteStap.huidige)?.label;
    const periode = `${geselecteerd.seizoen}${geselecteerd.toon ? ` · Toon ${geselecteerd.toon}` : ''}`;
    return (
      <section id="kalender" className="am km">
        <div className="km-banner">
          <img
            src="/images/banners/kalender.webp"
            alt=""
            width={1170}
            height={456}
            decoding="async"
            loading={open ? 'eager' : 'lazy'}
          />
          <p className="am-merk">Orthodoxe Tijd</p>
          <DonkerKnop className="is-hoek" />
          <ZoekKnop />
          <h1 className="km-titel">Kalender</h1>
        </div>

        <div className="km-maand">
          <div className="km-maandnav">
            <button type="button" onClick={() => blader('l')} aria-label={jaarOpen ? 'Vorig jaar' : 'Vorige maand'}><ChevronLeft aria-hidden="true" /></button>
            <h2 aria-live="polite">
              <button type="button" className="km-jaarknop" aria-expanded={jaarOpen} title={jaarOpen ? 'Terug naar de maand' : 'Toon het hele jaar'} onClick={() => wisselJaar()}>
                {jaarOpen ? cur.y : `${hoofdletter(MAANDEN[cur.m - 1])} ${cur.y}`}
                <ChevronDown className={jaarOpen ? 'is-open' : undefined} aria-hidden="true" />
              </button>
            </h2>
            <button type="button" onClick={() => blader('r')} aria-label={jaarOpen ? 'Volgend jaar' : 'Volgende maand'}><ChevronRight aria-hidden="true" /></button>
          </div>
          {jaarOpen ? (
          <div className="km-jaar" ref={rasterRef} {...veegRaster} onTouchCancel={veegRaster.onTouchEnd}>
            <JaarRaster jaar={cur.y} maand={cur.m} mode={mode} vandaagYmd={vandaagYmd} kies={wisselJaar} />
          </div>
          ) : (
          <div className="km-raster met-kiezer" ref={rasterRef} {...veegRaster} onTouchCancel={veegRaster.onTouchEnd}>
            <span className="km-kiezer" ref={kiezerRef} aria-hidden="true" />
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <span key={d} className="km-weekdag" aria-hidden="true">{WEEKDAGEN_KORT[d]}</span>
            ))}
            {/* De vastentijd als doorlopende band achter de dagen: per week één stuk, afgerond waar de vasten begint of eindigt */}
            {Array.from({ length: cellen.length / 7 }, (_, r) => {
              const stukken: { c0: number; c1: number; t: string }[] = [];
              for (let k = 0; k < 7; k++) {
                const t = vastentijd(cellen[r * 7 + k]);
                const laatste = stukken[stukken.length - 1];
                if (t && laatste && laatste.t === t && laatste.c1 === k - 1) laatste.c1 = k;
                else if (t) stukken.push({ c0: k, c1: k, t });
              }
              return stukken.map(({ c0, c1, t }) => {
                const begin = vastentijd(cellen[r * 7 + c0 - 1]) !== t && r * 7 + c0 > 0;
                const eind = vastentijd(cellen[r * 7 + c1 + 1]) !== t && r * 7 + c1 < cellen.length - 1;
                return <span key={`${r}-${c0}`} className={`km-band${begin ? ' is-begin' : ''}${eind ? ' is-eind' : ''}${r === 0 && !begin ? ' is-boven' : ''}${r === cellen.length / 7 - 1 && !eind ? ' is-onder' : ''}`} style={{ gridRow: r + 2, gridColumn: `${c0 + 1} / ${c1 + 2}` }} aria-hidden="true" />;
              });
            })}
            {cellen.map((c, i) => {
              const feest = c.feesten[0];
              const isPascha = feest?.soort === 'pascha';
              const groot = !!feest?.groot;
              const teken = isPascha ? TEKEN.pascha : groot ? TEKEN.groot : feest ? TEKEN.ander : null;
              const groep = vastenGroep(c.vasten.niveau);
              const buiten = c.maand !== cur.m;
              return (
                <button
                  key={c.ymd}
                  type="button"
                  onClick={() => kies(c)}
                  className={`km-cel${buiten ? ' is-buiten' : ''}${c.isVandaag ? ' is-vandaag' : ''}${c.ymd === geselecteerd.ymd ? ' is-gekozen' : ''}${c.isZondag ? ' is-zondag' : ''}${!buiten && (isPascha || groot) ? ' is-feest' : ''}`}
                  aria-label={celLabel(c)}
                  aria-pressed={c.ymd === geselecteerd.ymd}
                  aria-current={c.isVandaag ? 'date' : undefined}
                  tabIndex={buiten ? -1 : undefined}
                  style={{ gridRow: Math.floor(i / 7) + 2, gridColumn: (i % 7) + 1 }}
                >
                  <span className="km-nr">{c.dag}</span>
                  <span className="km-tekens" aria-hidden="true">
                    {!buiten && teken && <span className={`km-teken${isPascha || groot ? ' is-groot' : ''}`}>{teken}</span>}
                    {/* Binnen een vastentijd zegt de band het al; het druppeltje blijft voor de losse vastendagen */}
                    {!buiten && groep && !vastentijd(c) && <VastenSymbool groep={groep} className="km-vastenteken" />}
                  </span>
                </button>
              );
            })}
          </div>
          )}
          {/* Onder het raster, zodat het raster bij het bladeren op zijn plek blijft */}
          {(jaarOpen ? cur.y !== vandaag.getUTCFullYear() : !isHuidigeMaand) && (
            <button type="button" className="km-tekstknop km-naar-vandaag" onClick={naarVandaag}>
              Naar vandaag ›
            </button>
          )}
          {/* Alleen de tekens die in deze maand voorkomen; de volledige legenda klapt uit */}
          {jaarOpen ? (
          <div className="km-sleutel is-jaar">
            <ul aria-label="Tekens in het jaar">
              <li><span className="km-stip" aria-hidden="true" /> Groot feest</li>
              <li><span className="km-teken is-groot" aria-hidden="true">{TEKEN.pascha}</span> Pascha</li>
              <li><span className="km-band-staal" aria-hidden="true" /> Vastentijd</li>
            </ul>
          </div>
          ) : (
          <div className="km-sleutel">
            <ul aria-label="Tekens in de kalender">
              {inMaand.some((c) => c.feesten[0] && !c.feesten[0].groot && c.feesten[0].soort !== 'pascha') && <li><span className="km-teken" aria-hidden="true">{TEKEN.ander}</span> Feest</li>}
              {inMaand.some((c) => c.feesten[0]?.groot && c.feesten[0].soort !== 'pascha') && <li><span className="km-teken is-groot" aria-hidden="true">{TEKEN.groot}</span> Groot feest</li>}
              {inMaand.some((c) => c.feesten[0]?.soort === 'pascha') && <li><span className="km-teken is-groot" aria-hidden="true">{TEKEN.pascha}</span> Pascha</li>}
              {inMaand.some((c) => vastenGroep(c.vasten.niveau) && !vastentijd(c)) && <li><VastenSymbool groep="olie" className="km-vastenteken" /> Vastendag</li>}
              {inMaand.some((c) => vastentijd(c)) && <li><span className="km-band-staal" aria-hidden="true" /> Vastentijd</li>}
            </ul>
            <button type="button" className="km-tekstknop km-legenda-knop" aria-expanded={legendaOpen} onClick={() => setLegendaOpen((o) => !o)}>
              Alle tekens <ChevronDown className={legendaOpen ? 'is-open' : undefined} aria-hidden="true" />
            </button>
          </div>
          )}
          {legendaOpen && !jaarOpen && (
            <ul className="km-legenda">
              <li><span className="km-teken" aria-hidden="true">{TEKEN.ander}</span> Feestdag</li>
              <li><span className="km-teken is-groot" aria-hidden="true">{TEKEN.groot}</span> Groot feest</li>
              <li><span className="km-teken is-groot" aria-hidden="true">{TEKEN.pascha}</span> Pascha</li>
              {(Object.keys(VASTEN_GROEPEN) as VastenGroep[]).map((g) => (
                <li key={g}><VastenSymbool groep={g} className="km-vastenteken" /> {hoofdletter(VASTEN_GROEPEN[g])}</li>
              ))}
              <li><span className="km-staal is-vandaag" aria-hidden="true" /> Vandaag</li>
              <li><span className="km-staal is-gekozen" aria-hidden="true" /> Geselecteerd</li>
              <li><span className="km-nr-staal" aria-hidden="true">7</span> Zondag</li>
            </ul>
          )}
        </div>

        {!jaarOpen && <div className="km-dag">
          <h2 id="km-dag-datum" className="km-dagtitel" aria-live="polite">{hoofdletter(formatLang(geselecteerd.civil))}</h2>
          <p className="km-seizoen">{periode}</p>
          <p className="km-kerkdatum">{kerkRegelTekst}</p>
          <ul className="km-regels" aria-labelledby="km-dag-datum">
            <MRegel
              niveau="is-kern"
              titel="Heiligen en feesten"
              // Dezelfde iconen als op Vandaag bij dezelfde onderwerpen (11-12-2026)
              beeld={<img src={`${ICONEN}/feesten-en-heiligen.webp`} alt="" width={160} height={160} decoding="async" />}
              onClick={() => (feesten.length ? openDag(geselecteerd.ymd) : openDagHeiligen(geselecteerd.ymd))}
            >
              <span>{feesten[0]?.naam ?? eerste?.naam ?? 'Geen heiligen opgenomen'}</span>
              {feesten.length > 0 && eerste ? (
                <small>{eerste.naam}{heiligenVanDag.length > 1 ? ' en anderen' : ''}</small>
              ) : heiligenVanDag.length > 1 ? (
                <small>Nog {heiligenVanDag.length - 1} {heiligenVanDag.length === 2 ? 'herdenking' : 'herdenkingen'}</small>
              ) : null}
            </MRegel>
            <MRegel
              titel="Vasten"
              // Dezelfde twee iconen als op Vandaag (aangeleverd 07-11-2026): wel of geen vasten
              beeld={<img src={`${ICONEN}/${groepGekozen ? 'wel-vasten' : 'geen-vasten'}.webp`} alt="" width={160} height={160} decoding="async" />}
              onClick={openVasten}
            >
              <span>{geselecteerd.vasten.label.replace(' — ', ' · ')}{geselecteerd.vasten.periode && !geselecteerd.vasten.label.includes(geselecteerd.vasten.periode) ? ` · ${geselecteerd.vasten.periode}` : ''}</span>
            </MRegel>
            <MRegel niveau="is-lezingen" titel="Schriftlezingen" beeld={<img src={`${ICONEN}/schriftlezingen-van-vandaag.webp`} alt="" width={160} height={160} decoding="async" />} onClick={() => openDagLezingen(geselecteerd.ymd)}>
              {lezingen.length ? (
                <>
                  {lezingenEerst.slice(0, 2).map((l, i) => {
                    const ref = vertaalRef(l.ref);
                    return <span key={i}>{vertaalTag(l.tag, ref)}: {ref.replace(/(\d)-(\d)/g, '$1\u2060–\u2060$2')}</span>; /* woordverbinder: '4:9–22' breekt niet bij het streepje */
                  })}
                  {lezingen.length > 2 && <small>en nog {lezingen.length - 2} {lezingen.length - 2 === 1 ? 'lezing' : 'lezingen'}</small>}
                </>
              ) : (
                <span>{roosterMelding(geselecteerd.ymd)}</span>
              )}
            </MRegel>
            {cyclus === 'pascha' ? (
              <MRegel niveau="is-achtergrond" titel="Het kerkelijk ritme" beeld={<img src={`${ICONEN}/het-kerkelijk-jaar.webp`} alt="" width={160} height={160} decoding="async" />} onClick={() => openDagPascha(geselecteerd.ymd)}>
                <span>De Paschacyclus</span>
                <small>Deze dag in de Paschacyclus</small>
              </MRegel>
            ) : (
              <MRegel niveau="is-achtergrond" titel="Het kerkelijk ritme" beeld={<img src={`${ICONEN}/het-kerkelijk-jaar.webp`} alt="" width={160} height={160} decoding="async" />} href={cyclus === 'geboorte' ? '#geboorte' : '#jaar'}>
                <span>{cyclus === 'geboorte' ? 'De Geboortecyclus' : 'Het kerkelijk jaar'}</span>
                <small>{cyclus === 'geboorte' ? (geboortePeriode ?? 'Naar de Geboortecyclus') : 'Naar het kerkelijk jaar'}</small>
              </MRegel>
            )}
          </ul>
        </div>}
      </section>
    );
  }


  return (
    <section id="kalender" className="vg ot-redesign ot-kalender">
      <NisKop open={open} balk achter={<BannerBeeld naam="kalender-banner" open={open} />} />
      <h1 className="sr-only">Kalender</h1>

      <div className="vg-papier ot-inhoud ot-twee">
        {/* De maand */}
        <div className="ot-maand">
          <MaandNav titel={`${hoofdletter(MAANDEN[cur.m - 1])} ${cur.y}`} onVorige={vorige} onVolgende={volgende} />
          {!isHuidigeMaand && (
            <button type="button" className="ot-tekstknop ot-naar-vandaag" onClick={naarVandaag}>
              Naar vandaag ›
            </button>
          )}

          <div className="ot-raster" {...veegMaand}>
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <span key={d} className="ot-weekdag" aria-hidden="true">{WEEKDAGEN_KORT[d]}</span>
            ))}
            {cellen.map((c) => {
              if (c.maand !== cur.m) return <span key={c.ymd} className="ot-cel is-leeg" aria-hidden="true" />;
              const feest = c.feesten[0];
              const isPascha = feest?.soort === 'pascha';
              const groot = !!feest?.groot;
              const teken = isPascha ? TEKEN.pascha : groot ? TEKEN.groot : feest ? TEKEN.ander : null;
              const groep = vastenGroep(c.vasten.niveau);
              const label = celLabel(c);
              return (
                <button
                  key={c.ymd}
                  type="button"
                  onClick={() => setGeselecteerdeYmd(c.ymd)}
                  className={`ot-cel${c.isZondag ? ' is-zondag' : ''}${c.isVandaag ? ' is-vandaag' : ''}${c.ymd === geselecteerd.ymd ? ' is-gekozen' : ''}`}
                  aria-label={label}
                  aria-pressed={c.ymd === geselecteerd.ymd}
                  aria-current={c.isVandaag ? 'date' : undefined}
                >
                  <span className="ot-cel-nr">{c.dag}</span>
                  <span className="ot-cel-tekens" aria-hidden="true">
                    {teken && <span className={`ot-teken${isPascha || groot ? ' is-groot' : ''}`}>{teken}</span>}
                    {groep && <VastenSymbool groep={groep} className="ot-vastenteken" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legenda: tekens */}
          <button type="button" className="ot-tekstknop" aria-expanded={legendaOpen} onClick={() => setLegendaOpen((o) => !o)}>
            Legenda {legendaOpen ? '‹' : '›'}
          </button>
          {legendaOpen && (
            <div className="ot-legenda">
              <ul>
                <li><span className="ot-teken" aria-hidden="true">{TEKEN.ander}</span> Feestdag</li>
                <li><span className="ot-teken is-groot" aria-hidden="true">{TEKEN.groot}</span> Groot feest</li>
                <li><span className="ot-teken is-groot" aria-hidden="true">{TEKEN.pascha}</span> Pascha</li>
                {(Object.keys(VASTEN_GROEPEN) as VastenGroep[]).map((g) => (
                  <li key={g}><VastenSymbool groep={g} className="ot-vastenteken" /> {hoofdletter(VASTEN_GROEPEN[g])}</li>
                ))}
                <li><span className="ot-stip" aria-hidden="true" /> Vandaag</li>
                <li><span className="ot-gekozen-staal" aria-hidden="true" /> Geselecteerd</li>
              </ul>
            </div>
          )}
        </div>

        {/* De gekozen dag */}
        <div className="ot-dag">
          <h2 id="kl-dag-datum" className="ot-dagtitel">
            {hoofdletter(formatLang(geselecteerd.civil).split(' ')[0])} {formatDag(geselecteerd.civil)}
          </h2>
          <Sierlijn />
          <p className="ot-kerkdatum">{kerkRegelTekst}</p>
          <ul className="ot-register" aria-labelledby="kl-dag-datum">
            <Regel titel="Heiligen" symbool={KRUIS} onClick={() => openDagHeiligen(geselecteerd.ymd)}>
              {heiligenVanDag.length
                ? `${heiligenVanDag.slice(0, 2).map((h) => h.naam).join(', ')}${heiligenVanDag.length > 2 ? ` en ${heiligenVanDag.length - 2} anderen` : ''}`
                : 'Geen heiligen opgenomen'}
            </Regel>
            <Regel titel="Lezingen" symbool={<BookOpen strokeWidth={1.3} />} onClick={() => openDagLezingen(geselecteerd.ymd)}>
              {lezingen.length
                ? lezingen.slice(0, 2).map((l, i) => {
                    const ref = vertaalRef(l.ref);
                    return <span key={i} className="ot-lezing">{SOORT_LABEL[lezingSoort(ref)]}: {ref}</span>;
                  })
                : roosterMelding(geselecteerd.ymd)}
            </Regel>
            <Regel titel="Vasten" symbool={groepGekozen ? <VastenSymbool groep={groepGekozen} className="ot-rij-vasten" /> : BLAD} onClick={openVasten}>
              {geselecteerd.vasten.label}
            </Regel>
            <Regel titel="Feesten" symbool={KERK} onClick={() => openDag(geselecteerd.ymd)}>
              {geselecteerd.feesten.map((f) => f.naam).join(' · ') || 'Geen groot feest'}
            </Regel>
            <Regel titel="Paschacyclus" symbool={<span className="ot-rij-teken"><KruisTeken /></span>} onClick={() => openDagPascha(geselecteerd.ymd)}>
              {geselecteerd.seizoen}
              {geselecteerd.toon ? ` · Toon ${geselecteerd.toon}` : ''}
            </Regel>
          </ul>
        </div>
      </div>
    </section>
  );
}
