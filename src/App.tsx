import { hashNu, zetStil } from './lib/adres';
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { OPEN_DIENST_EVENT, OPEN_POPUP_EVENT, type OpenPopupDetail } from './lib/events';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Speler from './components/Speler';
import { KopBalk } from './components/NisKop';
import { Kop, Sierlijn } from './components/MobielLaag';
import { useMobiel } from './lib/desktop';

// Bronnen: op mobiel dezelfde kopbalk als de andere pagina's (Terug, merk), op desktop de bestaande balk.
function BronnenBalk() {
  // Mobiel (16-12-2026): een banner zoals Meer en Communie, met de rollen en het evangeliarium; de titel staat erin
  return useMobiel() ? (
    <header className="em-banner vg-ontdek-banner br-banner">
      <img src="/images/banners/bronnen.webp" alt="" width={1170} height={558} decoding="async" />
      <Kop terug="#meer" merk slim />
      <div className="em-banner-tekst">
        <h1 className="em-titel">Bronnen</h1>
        <Sierlijn />
        <p className="am-onder">Bronnen en verwijzingen</p>
      </div>
    </header>
  ) : (
    <KopBalk terug="#meer" />
  );
}
import './components/Vandaag.css';
import './components/ontwerp.css';
// Donkere modus: als laatste, zodat de donkere regels voorgaan (components/donker.css)
import './components/donker.css';
import './components/knoppen.css';
import './components/kantlijn.css';
import { FooterInhoud } from './components/Footer';
import Vandaag from './components/Vandaag';
import DagModal from './components/DagModal';
import DagLezingen from './components/DagLezingen';
import DagHeiligen from './components/DagHeiligen';
import DagPascha from './components/DagPascha';
import LezingModal from './components/LezingModal';
import KalenderUitleg from './components/KalenderUitleg';
import Zoeken from './components/Zoeken';
import { TAB_PAGINAS, gaNaar, netTerug, onthoudGroep } from './lib/navigatie';
import PaginaOpening from './components/PaginaOpening';
import { AppContext, type HeiligenData, type LezingKeuze } from './lib/context';
import { vandaag as bepaalVandaag, hoofdletter, ymd, type Mode } from './lib/kalender';
import { kerkjaarVan, laadRoosterJaar, type Rooster } from './lib/htc';
import { useHerinneringPlanner } from './lib/herinneringen';
import Laadregels from './components/Laadregels';

// Snelheid (18-12-2026): alleen Vandaag zit in het startbestand; de andere pagina's laden pas als je ze opent, en kort
// na het opstarten in stilte vooruit (zie App), zodat wisselen daarna toch direct gaat.
const PAGINA_CODE = {
  Kalender: () => import('./components/Kalender'),
  UrenCyclus: () => import('./components/UrenCyclus'),
  Feesten: () => import('./components/Feesten'),
  Psalmen: () => import('./components/Psalmen'),
  Vasten: () => import('./components/Vasten'),
  Pascha: () => import('./components/Pascha'),
  Geboorte: () => import('./components/Geboorte'),
  Heiligen: () => import('./components/Heiligen'),
  Gebeden: () => import('./components/Gebeden'),
  Meer: () => import('./components/Meer'),
  BoekenMobiel: () => import('./components/BoekenMobiel'),
  Woordenlijst: () => import('./components/Woordenlijst'),
  Gedachtenis: () => import('./components/Gedachtenis'),
  Gebedsregel: () => import('./components/Gebedsregel'),
  Communie: () => import('./components/Communie'),
  LiturgieMobiel: () => import('./components/LiturgieMobiel'),
  Cycli: () => import('./components/Cycli'),
  Bidden: () => import('./components/Bidden'),
  Instellingen: () => import('./components/Instellingen'),
  Ademcyclus: () => import('./components/Ademcyclus'),
  Weekcyclus: () => import('./components/Weekcyclus'),
  Jaarcyclus: () => import('./components/Jaarcyclus'),
};
const Kalender = lazy(PAGINA_CODE.Kalender);
const UrenCyclus = lazy(PAGINA_CODE.UrenCyclus);
const Feesten = lazy(PAGINA_CODE.Feesten);
const Psalmen = lazy(PAGINA_CODE.Psalmen);
const Vasten = lazy(PAGINA_CODE.Vasten);
const Pascha = lazy(PAGINA_CODE.Pascha);
const Geboorte = lazy(PAGINA_CODE.Geboorte);
const Heiligen = lazy(PAGINA_CODE.Heiligen);
const Gebeden = lazy(PAGINA_CODE.Gebeden);
const Meer = lazy(PAGINA_CODE.Meer);
const BoekenMobiel = lazy(PAGINA_CODE.BoekenMobiel);
const Woordenlijst = lazy(PAGINA_CODE.Woordenlijst);
const Gedachtenis = lazy(PAGINA_CODE.Gedachtenis);
const Gebedsregel = lazy(PAGINA_CODE.Gebedsregel);
const Communie = lazy(PAGINA_CODE.Communie);
const LiturgieMobiel = lazy(PAGINA_CODE.LiturgieMobiel);
const Cycli = lazy(PAGINA_CODE.Cycli);
const Bidden = lazy(PAGINA_CODE.Bidden);
const Instellingen = lazy(PAGINA_CODE.Instellingen);
const Ademcyclus = lazy(PAGINA_CODE.Ademcyclus);
const Weekcyclus = lazy(PAGINA_CODE.Weekcyclus);
const Jaarcyclus = lazy(PAGINA_CODE.Jaarcyclus);

const MODE_KEY = 'orthodoxe-kalender-mode';

function leesMode(): Mode {
  try {
    const v = localStorage.getItem(MODE_KEY);
    return v === 'oud' || v === 'nieuw' ? v : 'oud';
  } catch {
    return 'oud';
  }
}

const UITLEG_KEY = 'orthodoxe-kalender-uitleg-gezien';

const STANDAARD_TITEL = 'Orthodoxe Tijd — Gebed, Kalender, Heiligen, Vasten & Pascha';
// Het adres waarmee de app openging houdt de titel uit zijn eigen HTML (scripts/paginas.ts); die lezen zoekmachines
const BEGIN = { adres: hashNu(), titel: document.title };

const PAGINAS = ['vandaag', 'kalender', 'adem', 'etmaal', 'week', 'jaar', 'pascha', 'geboorte', 'gebeden', 'vasten', 'heiligen', 'feesten', 'psalmen', 'bronnen', 'instellingen', 'meer', 'cycli', 'bidden', 'boeken', 'woordenlijst', 'gedachtenis', 'gebedsregel', 'communie', 'liturgie'];

// "#psalmen/50" hoort bij de pagina "psalmen" (de Psalmenpagina opent zelf Psalm 50).
function paginaUitHash(): string | null {
  const id = decodeURIComponent(hashNu().slice(1)).split('/')[0];
  // Bidden (#bidden), Ontdek (#cycli) en Verdieping (#meer) horen bij de mobiele onderbalk; op het web staat alles al in de kopbalk.
  if ((id === 'meer' || id === 'cycli' || id === 'bidden' || id === 'boeken' || id === 'woordenlijst' || id === 'gedachtenis' || id === 'gebedsregel' || id === 'communie' || id === 'liturgie') && window.matchMedia('(min-width: 768px)').matches) return null;
  return PAGINAS.includes(id) ? id : null;
}

// De uitleg over oud/nieuw verschijnt alleen bij een eerste bezoek: nog geen uitleg gezien en nog geen kalender gekozen.
// Alleen op Vandaag: wie via een zoekmachine of gedeelde link op een psalm binnenkomt, leest meteen die psalm (23-12-2026).
function moetUitlegTonen(): boolean {
  if (hashNu() !== '#vandaag') return false;
  try {
    return localStorage.getItem(UITLEG_KEY) === null && localStorage.getItem(MODE_KEY) === null;
  } catch {
    return false;
  }
}

// De pagina's als vaste elementen: bij een paginawissel rendert React zo alleen de pagina's opnieuw die zelf iets zien
// veranderen (context, eigen state of het adres), niet alle zeventien. Psalmen krijgt `actief` mee en staat daarom in App.
const INHOUD = {
  vandaag: <Vandaag />,
  kalender: <Kalender />,
  adem: <Ademcyclus />,
  etmaal: <UrenCyclus />,
  week: <Weekcyclus />,
  jaar: <Jaarcyclus />,
  pascha: <Pascha />,
  geboorte: <Geboorte />,
  gebeden: <Gebeden />,
  vasten: <Vasten />,
  heiligen: <Heiligen />,
  feesten: <Feesten />,
  meer: <Meer />,
  boeken: <BoekenMobiel />,
  woordenlijst: <Woordenlijst />,
  gedachtenis: <Gedachtenis />,
  gebedsregel: <Gebedsregel />,
  communie: <Communie />,
  liturgie: <LiturgieMobiel />,
  cycli: <Cycli />,
  bidden: <Bidden />,
  instellingen: <Instellingen />,
  // Bronnen: mobiel dezelfde bovenbalk (merk en zoeken) als de andere pagina's, met Terug naar Meer (desktop toont deze balk niet)
  bronnen: <><div className="vg ot-redesign vg-losse-balk"><div className="ot-strook"><BronnenBalk /></div></div><div className="exact-content"><PaginaOpening id="bronnen" label="Verantwoording" titel="Bronnen" ondertitel="Bronnen en verwijzingen" /><div><section className="bronnen-inhoud"><FooterInhoud /></section></div></div></>,
};

export default function App() {
  const [mode, setModeState] = useState<Mode>(leesMode);
  const [uitlegOpen, setUitlegOpen] = useState(moetUitlegTonen);
  const [vandaag, setVandaag] = useState(bepaalVandaag);
  const [rooster, setRooster] = useState<Rooster | null>(null);
  const [heiligen, setHeiligen] = useState<HeiligenData | null>(null);
  const [dagOpen, setDagOpen] = useState<string | null>(null);
  const [lezingenDag, setLezingenDag] = useState<string | null>(null);
  const [heiligenDag, setHeiligenDag] = useState<string | null>(null);
  const [paschaDag, setPaschaDag] = useState<string | null>(null);
  const [lezing, setLezing] = useState<LezingKeuze | null>(null);
  const [pagina, setPagina] = useState(() => {
    const begin = paginaUitHash() ?? 'vandaag';
    onthoudGroep(begin);
    return begin;
  });
  // Een pagina wordt pas opgebouwd bij het eerste bezoek en blijft daarna staan (snel wisselen, scrollplek bewaard). Zo laadt
  // het openen van de site alleen wat je ziet, niet de banners van alle andere pagina's.
  const [bezocht, setBezocht] = useState<ReadonlySet<string>>(() => new Set([pagina]));
  const bezochtRef = useRef(bezocht);
  // Vandaag, Kalender en Psalmen vragen soms een andere pagina om een venster te openen (lib/events.ts). Bestaat die
  // pagina nog niet, dan eerst opbouwen en het verzoek daarna opnieuw sturen, zodat het niet verloren gaat.
  const wachtend = useRef<CustomEvent[]>([]);
  useEffect(() => {
    const opVerzoek = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const doel = e.type === OPEN_DIENST_EVENT ? 'etmaal' : (detail as OpenPopupDetail).pagina;
      if (bezochtRef.current.has(doel)) return;
      wachtend.current.push(new CustomEvent(e.type, { detail }));
      setBezocht((b) => new Set(b).add(doel));
    };
    window.addEventListener(OPEN_POPUP_EVENT, opVerzoek);
    window.addEventListener(OPEN_DIENST_EVENT, opVerzoek);
    return () => {
      window.removeEventListener(OPEN_POPUP_EVENT, opVerzoek);
      window.removeEventListener(OPEN_DIENST_EVENT, opVerzoek);
    };
  }, []);
  // De luisteraars van een nieuw opgebouwde pagina staan klaar vóór dit effect (React voert die van kinderen eerst uit).
  useEffect(() => {
    bezochtRef.current = bezocht;
    for (const e of wachtend.current.splice(0)) window.dispatchEvent(e);
  }, [bezocht]);
  const [zoekOpen, setZoekOpen] = useState(false);
  // Een link met een tikfout (#heilgen): Vandaag opent, met een korte melding (21-12-2026)
  const [nietGevonden, setNietGevonden] = useState(false);
  // Herinneringen (Instellingen): tonen wat aan de beurt is zolang de app open is.
  useHerinneringPlanner(mode);

  // Er staat één pagina tegelijk in beeld (zie .pagina-verborgen in index.css); het anker in de url bepaalt welke.
  // Elke pagina onthoudt hoe ver je gescrold was: terug naar een pagina brengt je weer op die plek.
  // Een tik op de pagina waar je al bent (bijvoorbeeld in de onderbalk) brengt je naar boven.
  const huidige = useRef(pagina);
  const scrollPosities = useRef<Record<string, number>>({});
  useEffect(() => {
    history.scrollRestoration = 'manual';
    // Een onbekend anker (#bestaatniet) of een leeg anker: naar Vandaag; het adres wordt dan ook #vandaag.
    const herstelAnker = () => {
      if (hashNu() && !paginaUitHash()) {
        const id = decodeURIComponent(hashNu().slice(1)).split('/')[0];
        // Echt onbekend, niet: leeg, de overslaglink #inhoud, of een pagina die alleen op mobiel bestaat (web: null)
        if (id && id !== 'inhoud' && !PAGINAS.includes(id)) setNietGevonden(true);
        zetStil('#vandaag');
      }
    };
    herstelAnker();
    const opHash = () => {
      setNietGevonden(false); // naar een andere pagina: de melding is niet meer van toepassing
      herstelAnker();
      const p = paginaUitHash() ?? 'vandaag';
      if (p === huidige.current) return;
      // Onderaan weggegaan (bijvoorbeeld via de tijdlijn of de knop onder aan een cycluspagina): de pagina is uit,
      // dus de volgende keer weer bovenaan beginnen. Halverwege weggaan onthoudt de plek wel.
      const totEinde = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      scrollPosities.current[huidige.current] = totEinde < window.innerHeight ? 0 : window.scrollY;
      onthoudGroep(p);
      const van = huidige.current;
      huidige.current = p;
      const wissel = () => {
        setBezocht((b) => (b.has(p) ? b : new Set(b).add(p)));
        setPagina(p);
      };
      // Mobiel (11-12-2026): naar een pagina met Terug schuift de nieuwe pagina van rechts over de oude, Terug schuift hem
      // naar rechts weg en de vorige komt eronder vandaan (View Transitions: een momentopname, dus geen lege pagina terwijl
      // de nieuwe nog laadt). Tussen tabs meteen. Na terugvegen is de pagina al weggeschoven: meteen. "Minder beweging":
      // een korte vervaging.
      const richting = netTerug() ? 'terug' : TAB_PAGINAS.includes(p) ? null : 'heen';
      const vt = document.startViewTransition?.bind(document);
      if (!richting || !vt || (TAB_PAGINAS.includes(van) && TAB_PAGINAS.includes(p)) || !window.matchMedia('(max-width: 767.98px)').matches || document.querySelector('.pagina.is-weg')) {
        wissel();
        return;
      }
      const html = document.documentElement;
      html.dataset.overgang = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'rustig' : richting;
      const overgang = vt(async () => {
        flushSync(wissel);
        // De eerste beelden van de nieuwe pagina eerst klaar (hooguit 150ms), anders schuift er een leeg vlak binnen
        const beelden = [...document.querySelectorAll<HTMLImageElement>('main .pagina:not(.pagina-verborgen) img')].slice(0, 4);
        await Promise.race([Promise.all(beelden.map((b) => b.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 150))]);
      });
      // Een overgang die wordt overgeslagen (snel opnieuw tikken) is geen fout: geen melding in de console
      overgang.ready.catch(() => {});
      overgang.finished.finally(() => delete html.dataset.overgang);
    };
    // Interne paginalinks zelf afhandelen: zo springt de browser niet eerst naar het element met die id.
    const opKlik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      const doel = link?.getAttribute('href')?.slice(1);
      if (!doel || !PAGINAS.includes(doel.split('/')[0])) return;
      e.preventDefault();
      // Zelfde adres: naar boven. Binnen een pagina (#psalmen/50 → #psalmen) wel het adres wisselen.
      if (doel === hashNu().slice(1)) window.scrollTo({ top: 0, behavior: 'smooth' });
      else gaNaar(doel);
    };
    window.addEventListener('hashchange', opHash);
    document.addEventListener('click', opKlik);
    return () => {
      window.removeEventListener('hashchange', opHash);
      document.removeEventListener('click', opKlik);
    };
  }, []);
  // Deeplink (bijvoorbeeld gedeeld vanuit de dag-pop-up): #kalender/2026-09-26 opent die dag.
  useEffect(() => {
    const opDag = () => {
      const m = /^#kalender\/(\d{4}-\d{2}-\d{2})$/.exec(hashNu());
      if (m) setDagOpen(m[1]);
    };
    opDag();
    window.addEventListener('hashchange', opDag);
    return () => window.removeEventListener('hashchange', opDag);
  }, []);
  useLayoutEffect(() => {
    window.scrollTo({ top: scrollPosities.current[pagina] ?? 0, behavior: 'instant' });
  }, [pagina]);
  const p = (id: string) => (id === pagina ? 'pagina' : 'pagina pagina-verborgen');
  // Alleen bezochte pagina's staan in de DOM; de rest wordt pas bij het eerste bezoek opgebouwd.
  const blad = (id: string, inhoud: ReactNode) => (bezocht.has(id) ? <div className={p(id)}><Suspense fallback={<Laadregels pagina melding="De pagina wordt geladen…" />}>{inhoud}</Suspense></div> : null);

  // Na het opstarten, als de telefoon niets te doen heeft, de code van de andere pagina's alvast ophalen. Pas na de
  // stille opening (± 7 s, lib/stilleOpening.ts), zodat het uitzoomen van het ikoon niet hapert (19-12-2026)
  useEffect(() => {
    // Eén pagina tegelijk, en alleen als er niets beweegt: alles ineens liet een lopende beweging haperen (25-12-2026)
    const rij = Object.values(PAGINA_CODE);
    let id = 0;
    const haal = () => {
      if (document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity && a.timeline === document.timeline)) id = window.setTimeout(haal, 500);
      else rij.shift()?.().catch(() => {}).finally(() => { id = window.setTimeout(haal, 100); });
    };
    id = window.setTimeout(haal, 7500);
    return () => clearTimeout(id);
  }, []);

  // De tabtitel volgt de pagina (handig bij delen, bladwijzers en voor schermlezers).
  useEffect(() => {
    const zet = () => {
      document.title = hashNu() === BEGIN.adres && BEGIN.titel !== STANDAARD_TITEL ? BEGIN.titel : pagina === 'vandaag' ? STANDAARD_TITEL : `${pagina === 'meer' ? 'Meer' : pagina === 'cycli' ? 'Ontdek' : pagina === 'gebedsregel' ? 'Mijn gebedsritme' : hoofdletter(pagina)} — Orthodoxe Tijd`;
    };
    zet();
    window.addEventListener('hashchange', zet);
    return () => window.removeEventListener('hashchange', zet);
  }, [pagina]);

  // Leesrooster: het huidige en het volgende kerkjaar meteen, andere jaren pas als je er een datum uit opent.
  useEffect(() => {
    const nu = kerkjaarVan(ymd(bepaalVandaag()));
    for (const jaar of [nu, nu + 1])
      laadRoosterJaar(jaar)
        .then((r) => setRooster((oud) => ({ ...oud, ...r })))
        .catch(() => {});
  }, []);

  // De heiligenlijst (Heiligenjaar + Lage Landen, lib/heiligen.ts) pas laden als een weergave hem gebruikt.
  // Vandaag gebruikt hem voor de titel van de dag en de onderregel "H. …" op mobiel; Etmaal voor "De Kerk vandaag" in de gebedsweg.
  const heiligenGevraagd = useRef(false);
  useEffect(() => {
    const popup = dagOpen !== null || heiligenDag !== null || zoekOpen;
    if (!heiligenGevraagd.current && (popup || pagina === 'vandaag' || pagina === 'etmaal' || pagina === 'heiligen' || pagina === 'kalender' || pagina === 'feesten')) {
      heiligenGevraagd.current = true;
      import('./lib/heiligen')
        .then(setHeiligen)
        .catch(() => (heiligenGevraagd.current = false));
    }
  }, [pagina, dagOpen, heiligenDag, zoekOpen]);

  // Datum verversen als de pagina lang open staat, en direct bij terugkeer naar het tabblad (na slaapstand of 's nachts).
  useEffect(() => {
    const ververs = () => {
      const n = bepaalVandaag();
      if (ymd(n) !== ymd(vandaag)) setVandaag(n);
    };
    const t = setInterval(ververs, 60_000);
    const zicht = () => document.visibilityState === 'visible' && ververs();
    document.addEventListener('visibilitychange', zicht);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', zicht);
    };
  }, [vandaag]);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* geen opslag */
    }
  }, []);

  const openDag = useCallback((y: string) => {
    setDagOpen(y);
    // De mobiele kalender loopt mee als je in het dagvenster naar een andere dag bladert
    window.dispatchEvent(new CustomEvent('kalender-dag', { detail: y }));
  }, []);
  const openLezing = useCallback((l: LezingKeuze) => setLezing(l), []);
  const sluitDag = useCallback(() => setDagOpen(null), []);
  const openDagLezingen = useCallback((y: string) => setLezingenDag(y), []);
  const sluitDagLezingen = useCallback(() => setLezingenDag(null), []);
  const openDagHeiligen = useCallback((y: string) => setHeiligenDag(y), []);
  const sluitDagHeiligen = useCallback(() => setHeiligenDag(null), []);
  const openDagPascha = useCallback((y: string) => setPaschaDag(y), []);
  const sluitDagPascha = useCallback(() => setPaschaDag(null), []);
  const sluitLezing = useCallback(() => setLezing(null), []);
  const openKalenderUitleg = useCallback(() => setUitlegOpen(true), []);
  const openZoeken = useCallback(() => setZoekOpen(true), []);
  // Laadt het kerkjaar van een datum één keer; daarna niets meer (geen nieuwe state bij herhaald vragen).
  const gevraagd = useRef(new Set<number>());
  const vraagRooster = useCallback(
    (datum: string) => {
      const jaar = kerkjaarVan(datum);
      if (gevraagd.current.has(jaar)) return;
      gevraagd.current.add(jaar);
      laadRoosterJaar(jaar)
        .then((r) => setRooster((oud) => ({ ...oud, ...r })))
        .catch(() => gevraagd.current.delete(jaar));
    },
    [],
  );
  const sluitZoeken = useCallback(() => setZoekOpen(false), []);
  const sluitKalenderUitleg = useCallback(() => {
    setUitlegOpen(false);
    try {
      localStorage.setItem(UITLEG_KEY, '1');
    } catch {
      /* geen opslag */
    }
  }, []);

  const ctx = useMemo(
    () => ({ mode, setMode, vandaag, vandaagYmd: ymd(vandaag), rooster, vraagRooster, heiligen, openDag, openLezing, openKalenderUitleg, openDagLezingen, openDagHeiligen, openDagPascha, openZoeken }),
    [mode, setMode, vandaag, rooster, vraagRooster, heiligen, openDag, openLezing, openKalenderUitleg, openDagLezingen, openDagHeiligen, openDagPascha, openZoeken],
  );

  return (
    <AppContext.Provider value={ctx}>
      <div id="top" className="min-h-screen bg-parchment text-ink">
        <Header pagina={pagina} />
        <main id="inhoud" tabIndex={-1}>
          {blad('vandaag', INHOUD.vandaag)}
          {blad('kalender', INHOUD.kalender)}
          {blad('adem', INHOUD.adem)}
          {blad('etmaal', INHOUD.etmaal)}
          {blad('week', INHOUD.week)}
          {blad('jaar', INHOUD.jaar)}
          {blad('pascha', INHOUD.pascha)}
          {blad('geboorte', INHOUD.geboorte)}
          {blad('gebeden', INHOUD.gebeden)}
          {blad('vasten', INHOUD.vasten)}
          {blad('heiligen', INHOUD.heiligen)}
          {blad('feesten', INHOUD.feesten)}
          {blad('meer', INHOUD.meer)}
          {blad('boeken', INHOUD.boeken)}
          {blad('woordenlijst', INHOUD.woordenlijst)}
          {blad('gedachtenis', INHOUD.gedachtenis)}
          {blad('gebedsregel', INHOUD.gebedsregel)}
          {blad('communie', INHOUD.communie)}
          {blad('liturgie', INHOUD.liturgie)}
          {blad('cycli', INHOUD.cycli)}
          {blad('bidden', INHOUD.bidden)}
          {blad('instellingen', INHOUD.instellingen)}
          {blad('psalmen', <Psalmen actief={pagina === 'psalmen'} />)}
          {blad('bronnen', INHOUD.bronnen)}
        </main>
        <BottomNav pagina={pagina} />
        <Speler />
        <DagModal ymd={dagOpen} onClose={sluitDag} onNavigate={openDag} />
        <DagLezingen ymd={lezingenDag} onClose={sluitDagLezingen} />
        <DagHeiligen ymd={heiligenDag} onClose={sluitDagHeiligen} />
        <DagPascha ymd={paschaDag} onClose={sluitDagPascha} />
        <LezingModal keuze={lezing} onClose={sluitLezing} />
        <KalenderUitleg open={uitlegOpen} onClose={sluitKalenderUitleg} />
        <Zoeken open={zoekOpen} onOpen={openZoeken} onClose={sluitZoeken} />
        {nietGevonden && (
          <div className="niet-gevonden" role="status">
            <span>Deze pagina bestaat niet. Je bent op Vandaag.</span>
            <button type="button" onClick={() => setNietGevonden(false)}>Sluiten</button>
          </div>
        )}
      </div>
    </AppContext.Provider>
  );
}
