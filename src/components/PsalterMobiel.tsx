import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Bookmark, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useFavorieten, wisselFavoriet } from '../lib/favorieten';
import { KATHISMATA, PSALMEN, beginMetHoofdletter, kathismaStappen, psalmBereik, verzenVanStuk, zoekPsalmen, type Kathisma, type KathismaStap, type Psalm, type PsalmBlok, type PsalmTekst, type PsalmTeksten } from '../lib/psalmen';
import DeelKnop from './DeelKnop';
import Leesbediening from './Leesbediening';
import { Kop, Laag, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import { LuisterKnop, LuisterLijstKnop } from './Speler';
import { kathismaLijst } from '../lib/speler';
import { vorigeAdres } from '../lib/vorigAdres';
import { rustig } from '../lib/sluiten';
import { bladerKlik, useBladerIn, useVeegBlader } from '../lib/bladeren';
import { KATHISMA_UITLEG, LEESPLEK, NIET_BESCHIKBAAR, UIT_EIGEN_PSALTER, kathismaPad, naStasePad, leesPlek, stukNaam } from './psalmenAdres';
import { useApp } from '../lib/context';
import Psalterlezing from './Psalterlezing';
import { SIERKRUIS } from './symbolen';
import HexaStrofen from './HexaStrofen';
import { NA_STASE, SLOT_PSALMEN } from '../lib/psalmSlot';
import './gebedsweg.css';
import './psalter-mobiel.css';

// Het Psalter op mobiel (< 768 px), volgens de goedgekeurde mock-up (07-psalter), met de bestaande adressen:
//   #psalmen (en #psalmen/lijst)        de lijst van alle psalmen (filters, thema's, favorieten), met een knop naar:
//   #psalmen/kathisma                   1. overzicht: banner, zoeken, verder lezen, de twintig kathisma's
//   #psalmen/kathisma/3                 2. één kathisma: de drie stasen, "Bid de volledige kathisma", de psalmen
//   #psalmen/50, #psalmen/kathisma/3/2/18  3/4. de psalm lezen (licht of avondweergave, de bestaande leesvoorkeur)
//   #psalmen/kathisma/3/geheel          het hele kathisma doorlopend
// Alleen bestaande gegevens: lib/psalmen.ts (nummering, kathisma's, stasen) en public/data/psalmen.json (de teksten).

const BANNER = '/images/psalmen/manuscript';
// Alleen de Septuagint-nummering (LXX).
const nummer = (p: Psalm) => `${p.septuagintNumber}`;
const kathismaVan = (nr: number) => KATHISMATA.find((k) => k.delen.flat().some((s) => s.psalm === nr));
// Heeft een reeks stukken (een stasis, een kathisma) minstens één psalm met tekst?
const metTekst = (stukken: { psalm: number }[]) => stukken.some((s) => PSALMEN[s.psalm - 1].hasText);
const ZACHT = 'cubic-bezier(.22, 1, .36, 1)';

// Overzicht en kathisma: dieper schuift van rechts in, terug van links (niet na de lezer: die speelt zelf zijn uitgang).
const LEZER = /^#psalmen\/(\d|kathisma\/\d+\/(\d|geheel))/;
const diepte = (h: string) => h.split('?')[0].split('/').length;
function useInschuif() {
  const ref = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const van = vorigeAdres();
    const d = Math.sign(diepte(window.location.hash) - diepte(van));
    if (!ref.current || !d || !van.startsWith('#psalmen') || LEZER.test(van)) return;
    ref.current.animate(rustig() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${24 * d}px)` }, { opacity: 1, transform: 'none' }], { duration: rustig() ? 150 : d > 0 ? 280 : 180, easing: ZACHT });
  }, []);
  return ref;
}

/** Verder lezen (of beginnen) waar je gebleven was; op de beginpagina van het Psalter (de lijst van alle psalmen). */
export function VerderLezen({ laatst }: { laatst: number | null }) {
  const plek = leesPlek();
  const verder = laatst ? (plek?.nr === laatst ? `#psalmen/${laatst}/${plek.vers}` : `#psalmen/${laatst}`) : kathismaPad(KATHISMATA[0]);
  return (
    <a className="pm-verder" href={verder}>
      <span className="pm-verder-boek"><BookOpen strokeWidth={1.3} aria-hidden="true" /></span>
      <span className="pm-rij-tekst">
        <b>{laatst ? 'Verder lezen' : 'Begin met lezen'}</b>
        <span>{laatst ? `${PSALMEN[laatst - 1].title}${plek?.nr === laatst ? `, vanaf vers ${plek.vers}` : ''}` : 'Nog niet gelezen: begin bij kathisma 1'}</span>
      </span>
      <ChevronRight className="am-pijl" aria-hidden="true" />
    </a>
  );
}

/** Wat je vandaag bidt: de psalterlezing van vandaag (Metten en Vespers), dezelfde gegevens als op de webversie. */
export function PsalterVandaag() {
  const { mode, vandaagYmd } = useApp();
  return (
    <section className="pm-vandaag" aria-labelledby="pm-vandaag-kop">
      <h2 id="pm-vandaag-kop" className="am-label pm-kop">Vandaag in het Psalter</h2>
      <Psalterlezing datum={vandaagYmd} mode={mode} />
    </section>
  );
}

// 1. Overzicht van de kathisma's
export function PsalterOverzicht({ teksten }: { teksten: PsalmTeksten | null }) {
  const [zoek, setZoek] = useState('');
  const gevonden = useMemo(() => (zoek.trim() ? zoekPsalmen(PSALMEN, zoek, teksten) : []), [zoek, teksten]);
  // Openen bovenaan (vanuit de lijst kwam je halverwege binnen); bij Terug zet Psalmen.tsx daarna de oude plek terug
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const inschuif = useInschuif();
  return (
    <section id="psalmen" className="am pm" ref={inschuif}>
      <PsalterBanner terug="#psalmen" titel="Kathisma’s" onder="Het Psalter in twintig delen" />
      <div className="pm-papier">
        <label className="pm-zoek">
          <Search aria-hidden="true" />
          <span className="sr-only">Zoek een psalm op nummer, woord of dienst</span>
          <input type="search" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="Zoek een psalm, woord of dienst" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
          {zoek && (
            <button type="button" className="fm-wis" aria-label="Zoekopdracht wissen" onClick={(e) => { setZoek(''); e.currentTarget.parentElement?.querySelector('input')?.focus(); }}>
              <X aria-hidden="true" />
            </button>
          )}
        </label>
        {zoek.trim() ? (
          <section aria-live="polite" aria-label="Zoekresultaten">
            <p className="pm-aantal">{gevonden.length === 1 ? '1 psalm' : `${gevonden.length} psalmen`}</p>
            <ul className="pm-lijst">
              {gevonden.slice(0, 60).map((p) => (
                <li key={p.id}>
                  <PsalmRij p={p} href={`#psalmen/${p.septuagintNumber}`} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <>
            <h2 className="am-label pm-kop">De twintig kathisma’s</h2>
            <p className="pm-uitleg">
              {KATHISMA_UITLEG} <a className="pm-uitleg-link" href="#psalmen/kathisma/rooster">Het weekrooster</a>
            </p>
            <ul className="pm-raster">
              {KATHISMATA.map((k) => (
                <li key={k.nr}>
                  <a href={kathismaPad(k)} className={metTekst(k.delen.flat()) ? undefined : 'is-zonder-tekst'} aria-label={`Kathisma ${k.nr}, ${psalmBereik(k.van, k.tot)}${metTekst(k.delen.flat()) ? '' : ', nog geen tekst'}`}>
                    <b>{k.nr}</b>
                    <span className="pm-bereik" aria-hidden="true">{psalmBereik(k.van, k.tot).replace(/^Psalmen? /, '')}</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

/** Uitleg: het gewone weekrooster van de kathisma's bij Metten en Vespers (zoals in het boek "Psalmen van de Vroege Kerk").
 *  Dezelfde getallen als het gewone rooster ('gewoon-a') in lib/psalterlezing.ts. */
const ROOSTER = {
  title: 'Het weekrooster',
  paragraphs: [
    'In de Metten en de Vespers wordt elke dag uit het Psalter gelezen. Omdat de kerkelijke dag met de Vespers begint, opent de week met kathisma 1 op zaterdagavond: de Vespers van de zondag.',
    'Het rooster hieronder geldt het grootste deel van het jaar.',
  ],
  sections: [
    {
      table: {
        head: ['', 'Metten', 'Vespers'],
        rows: [
          ['Zondag', '2, 3', 'geen kathisma'],
          ['Maandag', '4, 5', '6'],
          ['Dinsdag', '7, 8', '9'],
          ['Woensdag', '10, 11', '12'],
          ['Donderdag', '13, 14', '15'],
          ['Vrijdag', '19, 20', '18'],
          ['Zaterdag', '16, 17', '1'],
        ],
      },
    },
    {
      paragraphs: [
        'In de herfst en de winter (van 22 september tot 19 december en van 15 januari tot de zondag van de Verloren Zoon) en in de Grote Vasten worden meer kathisma’s gelezen. Onder Vandaag in het Psalter staat steeds wat er die dag gelezen wordt.',
      ],
    },
  ],
};

export function PsalterRooster() {
  return (
    <LeesWeergave slim className="em-laag em-lees" titel={ROOSTER.title} ondertitel="Kathisma’s bij Metten en Vespers" terug="#psalmen/kathisma" deelPad="psalmen/kathisma/rooster" boven={<span className="em-ornament">{SIERKRUIS}</span>}>
      <PopupTekst inhoud={ROOSTER} />
    </LeesWeergave>
  );
}

/** De manuscriptbanner van het Psalter (overzicht en de lijst van alle psalmen); met `terug` een terugpijl bovenin. */
export function PsalterBanner({ terug, titel = 'Psalter', onder = 'De psalmen als gebed' }: { terug?: string; titel?: string; onder?: string }) {
  return (
    <div className="pm-banner">
      <img src={`${BANNER}-800.webp`} srcSet={`${BANNER}-800.webp 800w, ${BANNER}-1600.webp 1600w`} sizes="100vw" alt="" width={1672} height={941} decoding="async" />
      {terug ? (
        <div className="pm-banner-kop">
          <Kop terug={terug} merk />
        </div>
      ) : (
        <p className="am-merk pm-merk">Orthodoxe Tijd</p>
      )}
      <div className="pm-banner-tekst">
        <h1 className="pm-titel">{titel}</h1>
        <p className="am-onder">{onder}</p>
        <Sierlijn />
      </div>
    </div>
  );
}

function PsalmRij({ p, href, onder }: { p: Psalm; href?: string; onder?: string }) {
  const tekst = (
    <span className="pm-rij-tekst">
      <b>Psalm {nummer(p)}</b>
      <span>{p.hasText ? (onder ?? p.subtitle ?? '') : p.audioSrc ? 'Nog geen tekst, wel een opname' : NIET_BESCHIKBAAR}</span>
    </span>
  );
  // Zonder tekst maar met opname toch te openen: de lezer heeft de luisterknop
  return (p.hasText || p.audioSrc) && href ? (
    <a className="pm-psalm" href={href}>
      {tekst}
      <ChevronRight className="am-pijl" aria-hidden="true" />
    </a>
  ) : (
    <div className="pm-psalm is-zonder-tekst">{tekst}</div>
  );
}

// 2. Eén kathisma
export function PsalterKathisma({ k, datum }: { k: Kathisma; datum: string | null }) {
  const stappen = kathismaStappen(k);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [k.nr]);
  const inschuif = useInschuif();
  return (
    <section id="psalmen" className="am pm pm-kat" ref={inschuif}>
      <div className="pm-kat-balk">
        <Kop terug={kathismaPad(null, undefined, datum)} merk />
      </div>
      <div className="pm-papier pm-kat-papier">
        <p className="am-label pm-midden">Het Psalter</p>
        <h1 className="pm-kat-titel">Kathisma {k.nr}</h1>
        <p className="pm-kat-onder">Drie stasen</p>
        <Sierlijn />
        {k.noot && <p className="pm-noot">{k.noot}</p>}
        <ul className="pm-stasen">
          {k.delen.map((deel, d) => {
            const eerste = stappen.find((s) => s.deel === d + 1)!;
            return (
              <li key={d}>
                <a className="pm-stasis" href={kathismaPad(k, eerste, datum)}>
                  <span className="pm-tegel">{SIERKRUIS}</span>
                  <span className="pm-rij-tekst">
                    <b>Stasis {d + 1}</b>
                    <span>{deel.length > 1 ? psalmBereik(deel[0].psalm, deel[deel.length - 1].psalm) : stukNaam(deel[0])}{metTekst(deel) ? '' : ' · nog geen tekst'}</span>
                  </span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
        {/* Alleen als er iets te bidden valt: zonder één psalmtekst toont het hele kathisma alleen meldingen */}
        {metTekst(k.delen.flat()) && (
          <a className="pm-geheel" href={`#psalmen/kathisma/${k.nr}/geheel${datum ? `?datum=${datum}` : ''}`}>
            <BookOpen strokeWidth={1.3} aria-hidden="true" />
            <span>Bid de volledige kathisma</span>
            <ChevronRight aria-hidden="true" />
          </a>
        )}
        {/* Het volledige kathisma beluisteren, met de vaste overgangen van de voorlezer (lib/speler.ts, kathismaLijst) */}
        <div className="pm-inleiding">
          <LuisterLijstKnop lijst={kathismaLijst(k)} titel={`Kathisma ${k.nr}`} label="Beluister de volledige kathisma" />
        </div>
        <Sierlijn />
        <h2 className="am-label pm-kop">Afzonderlijke psalmen</h2>
        <ul className="pm-lijst">
          {stappen.map((s) => (
            <li key={`${s.deel}-${s.psalm}-${s.vanVers ?? ''}`}>
              <PsalmRij p={PSALMEN[s.psalm - 1]} href={kathismaPad(k, s, datum)} onder={`Stasis ${s.deel}${s.vanVers ? ` · verzen ${s.vanVers}–${s.totVers}` : ''}`} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** De verzen van een psalm: grote rode beginletter per vers, versnummer rechts, regels in de leeskolom. */
// Initialen zoals de uitgave: een grote initiaal aan het begin van de psalm (PsalmBlok.begin, lib/psalmen.ts), daarna een
// rode, vette hoofdletter op regelhoogte bij elk vers dat met een hoofdletter begint.
/** Miniaturen uit een psalter (aangeleverd 12-12-2026): Christus met engelen boven elke psalm, Christus aan het kruis
 *  eronder; op elke plek waar een psalm gelezen wordt (Psalter, kathisma, gebedsuren, communie). */
export function PsalmMiniatuur({ plek }: { plek: 'boven' | 'onder' }) {
  return plek === 'boven' ? (
    <img className="pm-miniatuur is-boven" src="/images/psalmen/christus-engelen.webp" alt="" width={560} height={560} decoding="async" />
  ) : (
    <img className="pm-miniatuur is-onder" src="/images/psalmen/christus-kruis.webp" alt="" width={480} height={580} loading="lazy" decoding="async" />
  );
}

export function Verzen({ verzen, idVoorvoegsel }: { verzen: PsalmBlok[]; idVoorvoegsel: string }) {
  return (
    <div className="pm-verzen lees-tekst">
      {verzen.map((v, i) =>
        v.kop ? (
          <p key={i} className="pm-stasis-kop">{v.kop}</p>
        ) : (
          <div key={i} className={`pm-vers${beginMetHoofdletter(v.regels) ? ' met-initiaal' : ''}${v.begin ? ' is-begin' : ''}`} id={v.n ? `${idVoorvoegsel}-${v.n}` : undefined}>
            <p>
              {v.regels.map((r, j) => (
                <span key={j}>{r}</span>
              ))}
            </p>
            {v.n ? <span className="pm-versnr" aria-label={`vers ${v.n}`}>{v.n}</span> : null}
          </div>
        ),
      )}
    </div>
  );
}

function LeesKop({ terug, titel, deelPad, leeg, slim }: { terug: string; titel: string; deelPad: string; leeg?: boolean; slim?: boolean }) {
  const [bediening, setBediening] = useState(false);
  // Het Aa-paneel sluit langs dezelfde weg als het opent (inklappen); opnieuw tikken tijdens het sluiten houdt het open
  const [sluitend, setSluitend] = useState(false);
  const sluitTimer = useRef(0);
  const wisselBediening = () => {
    if (sluitend) {
      window.clearTimeout(sluitTimer.current);
      setSluitend(false);
    } else if (!bediening) setBediening(true);
    else if (rustig()) setBediening(false);
    else {
      setSluitend(true);
      sluitTimer.current = window.setTimeout(() => {
        setBediening(false);
        setSluitend(false);
      }, 180);
    }
  };
  useEffect(() => () => window.clearTimeout(sluitTimer.current), []);
  const bewaard = useFavorieten().includes(deelPad);
  // Bewaren voelbaar maken: het bladwijzertje veert even op (en een tikje waar het toestel dat kan); weghalen alleen de kleur
  const wisselBewaard = (knop: HTMLButtonElement) => {
    if (!bewaard) {
      navigator.vibrate?.(4);
      if (!rustig()) knop.querySelector('svg')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 240, easing: ZACHT });
    }
    wisselFavoriet(deelPad);
  };
  return (
    <>
      <Kop
        terug={terug}
        licht
        merk={false}
        slim={slim}
        rechts={
          <>
            <button type="button" className="am-knopje am-aa" aria-expanded={bediening && !sluitend} aria-label="Tekstgrootte en avondweergave" onClick={wisselBediening}>
              Aa
            </button>
            {/* Bewaren en delen alleen als er tekst is (een lege pagina bewaar je niet) */}
            {!leeg && (
              <>
                <button type="button" className="am-knopje" aria-pressed={bewaard} aria-label="Bewaren bij favorieten" title={bewaard ? 'Bewaard bij favorieten' : 'Bewaren bij favorieten'} onClick={(e) => wisselBewaard(e.currentTarget)}>
                  <Bookmark aria-hidden="true" fill={bewaard ? 'currentColor' : 'none'} />
                </button>
                <DeelKnop titel={titel} pad={deelPad} className="am-knopje" />
              </>
            )}
          </>
        }
      />
      {bediening && <Leesbediening className={`am-lb${sluitend ? ' is-sluitend' : ''}`} />}
    </>
  );
}

// 3/4. Eén psalm lezen (licht of avondweergave via de leesvoorkeur)
export function PsalterLezer({ nr, vers, tekst, laadFout, kathisma }: { nr: number; vers: number | null; tekst?: PsalmTekst; laadFout: boolean; kathisma?: { k: Kathisma; i: number; datum: string | null } }) {
  const psalm = PSALMEN[nr - 1];
  const k = kathisma?.k ?? kathismaVan(nr);
  const stappen = kathisma ? kathismaStappen(kathisma.k) : [];
  const i = kathisma?.i ?? 0;
  const stap: KathismaStap | undefined = kathisma ? stappen[i] : undefined;
  const deelVerzen = stap?.vanVers && tekst ? verzenVanStuk(tekst, stap) : undefined;
  const verzen = deelVerzen ?? tekst?.verzen;
  const pad = `psalmen/${nr}`;
  const laagRef = useRef<HTMLDivElement | null>(null);
  const vlakRef = useRef<HTMLElement | null>(null);
  // Na bladeren schuift de tekst in vanaf de kant waarheen je bladerde (de laag zelf blijft staan: is-blader); vegen en de
  // knoppen onderaan gaan via lib/bladeren.ts, zoals Week, Pascha en Geboorte (10-12-2026)
  const richting = useBladerIn(vlakRef);
  const hervat = useRef(false);

  // Openen bovenaan of bij het vers (zodra de tekst er is).
  useLayoutEffect(() => {
    const laag = vlakRef.current?.closest('.am-laag');
    laagRef.current = laag as HTMLDivElement | null;
    const doel = vers ? document.getElementById(`pm-vers-${vers}`) : null;
    if (doel && laag) {
      laag.scrollTo({ top: doel.offsetTop - 70, behavior: 'instant' });
      // Waar je verder leest: het vers licht even zacht op en vervaagt dan (pm-vers.is-hervat)
      if (!hervat.current) {
        hervat.current = true;
        doel.classList.add('is-hervat');
        window.setTimeout(() => doel.classList.remove('is-hervat'), 1200);
      }
    } else laag?.scrollTo({ top: 0, behavior: 'instant' });
  }, [vers, tekst, nr, i]);

  // Leesplek bijhouden: het eerste vers onder de kopbalk (zelfde opslag als op het web).
  useEffect(() => {
    const laag = laagRef.current;
    if (!tekst || !laag || kathisma) return;
    let timer = 0;
    const opScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const rand = laag.getBoundingClientRect().top + 64;
        const zichtbaar = [...laag.querySelectorAll<HTMLElement>('[id^="pm-vers-"]')].find((v) => v.getBoundingClientRect().bottom > rand);
        if (!zichtbaar) return;
        try {
          localStorage.setItem(LEESPLEK, `${nr}:${zichtbaar.id.slice('pm-vers-'.length)}`);
        } catch {
          /* geen opslag */
        }
      }, 250);
    };
    const start = window.setTimeout(() => laag.addEventListener('scroll', opScroll, { passive: true }), 400);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(timer);
      laag.removeEventListener('scroll', opScroll);
    };
  }, [nr, tekst, kathisma]);

  // Buiten een kathisma bladeren naar de dichtstbijzijnde psalm met tekst (geen lege pagina's)
  const vorigeMetTekst = PSALMEN.slice(0, nr - 1).reverse().find((p) => p.hasText);
  const volgendeMetTekst = PSALMEN.slice(nr).find((p) => p.hasText);
  // Binnen een kathisma: na de laatste psalm van een stase eerst de pagina na die stase (PsalterNaStase)
  const eindeStase = !!stap && (i === stappen.length - 1 || stappen[i + 1].deel !== stap.deel);
  const vorige = kathisma ? (i > 0 ? (stappen[i - 1].deel !== stap!.deel ? naStasePad(kathisma.k, stappen[i - 1].deel, kathisma.datum) : kathismaPad(kathisma.k, stappen[i - 1], kathisma.datum)) : kathismaPad(kathisma.k, undefined, kathisma.datum)) : vorigeMetTekst ? `#psalmen/${vorigeMetTekst.septuagintNumber}` : null;
  const volgende = kathisma ? (eindeStase ? naStasePad(kathisma.k, stap!.deel, kathisma.datum) : kathismaPad(kathisma.k, stappen[i + 1], kathisma.datum)) : volgendeMetTekst ? `#psalmen/${volgendeMetTekst.septuagintNumber}` : null;
  // Kwam je vanuit Etmaal (een psalm van een gebedsuur), dan gaat Terug daarheen terug.
  const [herkomst] = useState(() => (vorigeAdres().startsWith('#etmaal') ? vorigeAdres() : null));
  const terug = kathisma ? kathismaPad(kathisma.k, undefined, kathisma.datum) : herkomst ?? '#psalmen';

  const veegTekst = useVeegBlader(vlakRef, vorige ?? undefined, volgende ?? undefined);

  return (
    <Laag className={`am-lees pm-lees${richting ? ' is-blader' : ''}`} label={psalm.title}>
      <LeesKop terug={terug} slim={!!herkomst} titel={psalm.title} deelPad={pad} leeg={!psalm.hasText} />
      <article ref={vlakRef} className="pm-lees-vlak lees-vlak" {...veegTekst}>
        <header className="pm-lees-kop">
          {psalm.hasText && <PsalmMiniatuur plek="boven" />}
          {k && <p className="pm-context">Kathisma {k.nr}{stap ? ` · Stasis ${stap.deel}` : ''}</p>}
          <h1 className="pm-nummer" tabIndex={-1}>
            {psalm.septuagintNumber}
          </h1>
          <span className="sr-only">{psalm.title}</span>
          {psalm.subtitle && <p className="pm-opschrift">{psalm.subtitle}</p>}
          {stap?.vanVers && <p className="pm-opschrift">Verzen {stap.vanVers}–{stap.totVers}</p>}
          <Sierlijn />
          {/* Luisteren naar de aangeleverde opname (ook als de tekst nog volgt); via de ene speler van de app */}
          <LuisterKnop nr={psalm.septuagintNumber} titel="Psalter" />
        </header>
        {verzen ? (
          <Verzen verzen={verzen} idVoorvoegsel="pm-vers" />
        ) : (
          <p className="pm-melding">{!psalm.hasText ? UIT_EIGEN_PSALTER : laadFout ? 'De tekst kon niet worden geladen.' : 'De tekst wordt geladen…'}</p>
        )}
        {verzen && <PsalmMiniatuur plek="onder" />}
      </article>
      <nav className="pm-blader" aria-label="Bladeren door de psalmen">
        {vorige ? (
          <a href={vorige} onClick={bladerKlik('vorige')}><ChevronLeft aria-hidden="true" /> {kathisma && i === 0 ? `Kathisma ${kathisma.k.nr}` : 'Vorige psalm'}</a>
        ) : (
          <span />
        )}
        <span className="pm-blader-nr">Psalm {nummer(psalm)}</span>
        {volgende ? (
          <a href={volgende} className="is-volgende" onClick={bladerKlik('volgende')}>{eindeStase ? 'Verder' : 'Volgende psalm'} <ChevronRight aria-hidden="true" /></a>
        ) : (
          <span />
        )}
      </nav>
    </Laag>
  );
}

/** De pagina na een stase binnen een kathisma (#psalmen/kathisma/3/na/1): na stase 1 en 2 "Na de stase", na stase 3 het
 *  slot (lib/psalmSlot.ts). Bladeren: terug naar de laatste psalm van de stase, verder naar de volgende stase of het einde. */
export function PsalterNaStase({ k, deel, datum }: { k: Kathisma; deel: number; datum: string | null }) {
  const stappen = kathismaStappen(k);
  const laatste = deel === k.delen.length;
  const vorige = kathismaPad(k, stappen.filter((s) => s.deel === deel).pop(), datum);
  const volgende = laatste ? kathismaPad(k, undefined, datum) : kathismaPad(k, stappen.find((s) => s.deel === deel + 1), datum);
  const vlakRef = useRef<HTMLElement | null>(null);
  const richting = useBladerIn(vlakRef);
  const veeg = useVeegBlader(vlakRef, vorige, volgende);
  useLayoutEffect(() => {
    vlakRef.current?.closest('.am-laag')?.scrollTo({ top: 0, behavior: 'instant' });
  }, [deel]);
  return (
    <Laag className={`am-lees pm-lees${richting ? ' is-blader' : ''}`} label={`Kathisma ${k.nr}, na stase ${deel}`}>
      <LeesKop terug={kathismaPad(k, undefined, datum)} titel={`Kathisma ${k.nr}`} deelPad={`psalmen/kathisma/${k.nr}/na/${deel}`} />
      <article ref={vlakRef} className="pm-lees-vlak lees-vlak" {...veeg}>
        <header className="pm-lees-kop">
          <p className="pm-context">Kathisma {k.nr} · Stasis {deel}</p>
          <h1 className="pm-nummer pm-nummer-tekst" tabIndex={-1}>{laatste ? 'Slot' : 'Na de stase'}</h1>
          <Sierlijn />
        </header>
        <HexaStrofen strofen={laatste ? SLOT_PSALMEN : NA_STASE} />
      </article>
      <nav className="pm-blader" aria-label="Bladeren door het kathisma">
        <a href={vorige} onClick={bladerKlik('vorige')}><ChevronLeft aria-hidden="true" /> Vorige psalm</a>
        <span className="pm-blader-nr">Stasis {deel}</span>
        <a href={volgende} className="is-volgende" onClick={bladerKlik('volgende')}>{laatste ? 'Einde kathisma' : `Stasis ${deel + 1}`} <ChevronRight aria-hidden="true" /></a>
      </nav>
    </Laag>
  );
}

// Het hele kathisma doorlopend: alle psalmen (en de verzen van Psalm 118 per stasis) in de juiste volgorde.
export function PsalterGeheel({ k, teksten, laadFout, datum }: { k: Kathisma; teksten: PsalmTeksten | null; laadFout: boolean; datum: string | null }) {
  const stappen = kathismaStappen(k);
  return (
    <Laag className="am-lees pm-lees" label={`Kathisma ${k.nr}`}>
      <LeesKop terug={kathismaPad(k, undefined, datum)} titel={`Kathisma ${k.nr}`} deelPad={`psalmen/kathisma/${k.nr}/geheel`} />
      <article className="pm-lees-vlak lees-vlak">
        <header className="pm-lees-kop">
          <p className="pm-context">Het Psalter</p>
          <h1 className="pm-nummer pm-nummer-tekst" tabIndex={-1}>Kathisma {k.nr}</h1>
          <p className="pm-opschrift">{psalmBereik(k.van, k.tot)}</p>
          <Sierlijn />
        </header>
        {stappen.map((s, j) => {
          const psalm = PSALMEN[s.psalm - 1];
          const tekst = teksten?.[s.psalm];
          const deel = tekst ? (s.vanVers ? verzenVanStuk(tekst, s) : tekst.verzen) : undefined;
          return (
            <section key={j} className="pm-geheel-psalm" aria-label={stukNaam(s)}>
              {(j === 0 || stappen[j - 1].deel !== s.deel) && <p className="am-label pm-geheel-stasis">Stasis {s.deel}</p>}
              {deel && <PsalmMiniatuur plek="boven" />}
              <h2 className="pm-geheel-titel">
                Psalm {nummer(psalm)}
                {s.vanVers ? <small> · verzen {s.vanVers}–{s.totVers}</small> : null}
              </h2>
              {deel ? <Verzen verzen={deel} idVoorvoegsel={`pm-geheel-${j}`} /> : <p className="pm-melding">{!psalm.hasText || (tekst && deel === null) ? UIT_EIGEN_PSALTER : laadFout ? 'De tekst kon niet worden geladen.' : 'De tekst wordt geladen…'}</p>}
              {deel && <PsalmMiniatuur plek="onder" />}
              {/* Na de laatste psalm van een stase: na stase 1 en 2 "Na de stase", na stase 3 het slot (lib/psalmSlot.ts) */}
              {(j === stappen.length - 1 || stappen[j + 1].deel !== s.deel) && <HexaStrofen strofen={j === stappen.length - 1 ? SLOT_PSALMEN : NA_STASE} />}
            </section>
          );
        })}
        <Sierlijn />
      </article>
    </Laag>
  );
}
