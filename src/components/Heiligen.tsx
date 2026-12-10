import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useVeegBlader } from '../lib/bladeren';
import { CalendarDays, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../lib/context';
import { addDays, formatLangDitJaar, kerkRegel, civilVanKerkdatum, daysBetween, formatDag, formatMd, hoofdletter, kerkDatum, MAANDEN, parseYmd, ymd } from '../lib/kalender';
import NaarBoven from './NaarBoven';
import HeiligePopup from './HeiligePopup';
import { heiligeTitel, tekstVoorIndeling, zoekVorm, type Resultaat } from '../lib/heiligenPopup';
import { heiligeIcoon } from '../lib/heiligenIconen';
import { CATEGORIEEN, categorieenVan } from '../lib/heiligenSoort';
import { usePaginaOpen } from '../lib/paginaOpen';
import NisKop from './NisKop';
import { useMobiel } from '../lib/desktop';
import { Kop, Sierlijn } from './MobielLaag';
import { OnzeHeiligenBlok } from './OnzeHeiligen';
import type { OnzeHeilige } from '../lib/onzeHeiligen';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './Vandaag.css';

// De heiligen (#heiligen), volgens het pakket Heiligen en Voorkeuren (referentie.png, scherm 1): zoeken, de twaalf
// maanden en de Heiligen van de Lage Landen. Bron: lib/heiligen.ts (Heiligenjaar + Lage Landen, al ontdubbeld).
// Onderdelen hebben een eigen adres, zodat de terugknop werkt: #heiligen/10 (oktober), #heiligen/lage-landen,
// #heiligen/categorie-<id>. Een heilige opent het bestaande leesvenster (HeiligePopup).
// Tekst in links met een pijl staat in een <span>: index.css vergroot anders het aanraakvlak van "alleen een icoon"-links.

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
/** Het deel na "#heiligen/" ("10", "lage-landen", "categorie-martelaren"), of '' op het overzicht. */
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(window.location.hash).match(/^#heiligen\/(.+)$/)?.[1] ?? '');

const sorteerMd = (a: string, b: string) => {
  const [am, ad] = a.split('-').map(Number);
  const [bm, bd] = b.split('-').map(Number);
  return am - bm || ad - bd;
};

const CATEGORIE_LIJST = [...CATEGORIEEN.map((c) => ({ id: c.id, label: c.label })), { id: 'overige', label: 'Overige heiligen' }];
// Mobiel zonder "Overige heiligen" (1301 namen, geen echte groep); die heiligen blijven vindbaar per dag, maand en zoeken.
const CATEGORIE_MOBIEL = CATEGORIE_LIJST.filter((c) => c.id !== 'overige');

/** Korte onderregel uit de eigen bron, om heiligen met dezelfde naam te onderscheiden (niets bedacht): bij de Lage
 *  Landen de titel of korte omschrijving, anders het begin van de tekst uit het Heiligenjaar, tot de eerste zin. */
function onderregel(h: Resultaat): string {
  if (h.nl) return h.titel && h.titel !== h.naam ? h.titel : h.kort || 'Heilige van de Lage Landen';
  const zin = (h.opening ?? '').split(/(?<=[.;])\s/)[0].trim();
  return zin.length > 92 ? `${zin.slice(0, zin.lastIndexOf(' ', 90))}…` : zin;
}

export default function Heiligen() {
  const open = usePaginaOpen('heiligen');
  const { mode, vandaag, heiligen } = useApp();
  const onderdeel = useOnderdeel();
  const [zoek, setZoek] = useState('');
  const [geselecteerde, setGeselecteerde] = useState<Resultaat | null>(null);
  // Alleen heiligen; feesten en andere gedachtenissen horen bij de dag (Kalender, Vandaag).
  const alle = useMemo<Resultaat[]>(() => (heiligen?.ALLE_HEILIGEN ?? []).filter((h) => h.type === 'saint').map((h) => ({ ...h, bron: h.nl ? 'nl' : 'hj' })), [heiligen]);

  // Alleen januari t/m december; een ander getal (een oude of verkeerde link) toont gewoon het overzicht.
  const maandNr = /^\d+$/.test(onderdeel) ? Number(onderdeel) : 0;
  const maand = maandNr >= 1 && maandNr <= 12 ? maandNr : null;
  const categorie = onderdeel.startsWith('categorie-') ? CATEGORIE_LIJST.find((c) => `categorie-${c.id}` === onderdeel) : undefined;
  const lageLanden = onderdeel === 'lage-landen';
  const query = zoekVorm(zoek);

  // Op naam (en de andere namen uit de bron) zoeken; op het overzicht vervangen de resultaten dan de maanden.
  const gevonden = useMemo(() => {
    if (maand) return alle.filter((h) => Number(h.md.split('-')[0]) === maand);
    if (lageLanden) return alle.filter((h) => h.nl);
    if (categorie) return alle.filter((h) => categorieenVan(tekstVoorIndeling(h)).includes(categorie.id));
    if (!query) return [];
    // Eerst wie precies zo heet, dan wie met die naam begint, dan de rest; daarbinnen de volgorde van het jaar.
    const score = (h: Resultaat) => {
      const naam = zoekVorm(h.naam);
      return naam === query ? 0 : naam.startsWith(query) && !h.naam.includes(',') ? 1 : naam.includes(query) ? 2 : 3;
    };
    return alle
      .filter((h) => zoekVorm(`${h.naam} ${h.titel} ${(h.namen ?? []).join(' ')}`).includes(query))
      .map((h) => ({ h, s: score(h) }))
      .sort((a, b) => a.s - b.s || sorteerMd(a.h.md, b.h.md))
      .map((x) => x.h);
  }, [alle, maand, lageLanden, categorie, query]);

  const groepen = useMemo(() => {
    const map = new Map<string, Resultaat[]>();
    for (const h of gevonden) map.set(h.md, [...(map.get(h.md) ?? []), h]);
    return [...map.entries()].sort(([a], [b]) => sorteerMd(a, b));
  }, [gevonden]);

  // Datum van de gedachtenis: de kerkelijke datum; bij de oude kalender op desktop ook de burgerlijke datum dit jaar
  // (mobiel: alleen de kerkelijke datum).
  const jaar = vandaag.getUTCFullYear();
  const datum = (md: string) => (mode === 'oud' && !mobiel ? `Jul. ${formatMd(md)} · Greg. ${formatDag(civilVanKerkdatum(md, jaar, mode))}` : formatMd(md));

  // Het overzicht opent met de heiligen van vandaag (kerkelijke datum) en markeert de huidige maand.
  const kerkVandaag = kerkDatum(vandaag, mode);
  const huidigeMaand = kerkVandaag.getUTCMonth() + 1;
  const vandaagMd = `${huidigeMaand}-${kerkVandaag.getUTCDate()}`;
  const vanVandaag = useMemo(() => alle.filter((h) => h.md === vandaagMd), [alle, vandaagMd]);

  // Mobiel (mock-up heiligen): de heiligen van een dag met vorige/volgende dag en een datumkiezer; standaard vandaag.
  const mobiel = useMobiel();
  // Een maand of lijst openen (of terug naar het overzicht): bovenaan beginnen.
  // Mobiel: de lopende maand opent bij vandaag (de dagkop blijft bovenaan staan).
  const naarVandaag = mobiel && maand === huidigeMaand && !!heiligen;
  useEffect(() => {
    if (!open) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!naarVandaag) return;
    const r = requestAnimationFrame(() => {
      const el = document.getElementById(`hl-dag-${vandaagMd}`);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 8, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(r);
  }, [onderdeel, naarVandaag]); // eslint-disable-line react-hooks/exhaustive-deps
  const [verschuiving, setVerschuiving] = useState(0);
  const [alleVanDag, setAlleVanDag] = useState(false);
  const dagDatum = addDays(vandaag, verschuiving);
  const kerkDag = kerkDatum(dagDatum, mode);
  const dagMd = `${kerkDag.getUTCMonth() + 1}-${kerkDag.getUTCDate()}`;
  const vanDag = useMemo(() => alle.filter((h) => h.md === dagMd), [alle, dagMd]);
  // Onze heiligen: een heilige uit de lijst opent het leesvenster; zelf ingevuld (of niet meer in de bron): false, dan
  // wijzigt het blok hem in de rij zelf.
  const leesOnze = (h: OnzeHeilige) => {
    const r = h.bron ? alle.find((x) => x.id === h.bron) : undefined;
    if (r) setGeselecteerde(r);
    return !!r;
  };
  // Richting van de laatste stap: de heiligen van de nieuwe dag schuiven in vanuit die kant
  const [richting, setRichting] = useState<'l' | 'r' | null>(null);
  const naarDag = (v: number) => {
    if (v !== verschuiving) setRichting(v > verschuiving ? 'r' : 'l');
    setVerschuiving(v);
    setAlleVanDag(false);
  };
  // Vegen over de dag om naar de vorige of volgende te gaan (lib/bladeren.ts): de dag volgt de vinger en glijdt weg, de nieuwe
  // schuift in vanuit dezelfde kant (10-12-2026)
  const dagRef = useRef<HTMLDivElement>(null);
  const veegDag = useVeegBlader(dagRef, () => naarDag(verschuiving - 1), () => naarDag(verschuiving + 1));
  // Mock-up 15: icoon (alleen waar een aangeleverd icoon bestaat, anders het sobere kader met kruisornament), naam,
  // een onderscheidende regel uit de eigen bron (zo zijn twee heiligen met dezelfde naam uit elkaar te houden) en de herdenking.
  const heiligeKaart = (h: Resultaat) => {
    const icoon = heiligeIcoon(h);
    const onder = onderregel(h);
    return (
      // Rustige regel (19-11-2026): het eigen icoon klein als dat er is, anders een lege kolom (geen kruisvak); de naam en een
      // korte onderscheidende omschrijving. De datum staat al boven de lijst.
      <li key={h.id}>
        <button type="button" className="ov-rij ov-heilige" onClick={() => setGeselecteerde(h)}>
          <span className={`ov-beeld${icoon ? '' : ' is-leeg'}`} aria-hidden="true">
            {icoon && <img src={icoon.src} alt="" loading="lazy" decoding="async" />}
          </span>
          <span className="ov-tekst">
            <b>{heiligeTitel(h.naam)}</b>
            {onder && <span>{onder}</span>}
          </span>
          <ChevronRight className="ov-pijl" aria-hidden="true" />
        </button>
      </li>
    );
  };

  const rijKnop = (h: Resultaat, metDatum = false) => {
    const onder = mobiel ? onderregel(h) : h.titel && h.titel !== h.naam ? h.titel : '';
    return (
      <li key={h.id}>
        <button type="button" className="vg-hl-rij" onClick={() => setGeselecteerde(h)}>
          <span>
            <b>{h.naam}</b>
            {mobiel && (metDatum || h.nl) && <small className="hm-rij-meta">{[metDatum ? datum(h.md) : '', h.nl ? 'Lage Landen' : ''].filter(Boolean).join(' · ')}</small>}
            {onder && <span>{onder}</span>}
          </span>
          <ChevronRight aria-hidden="true" />
        </button>
      </li>
    );
  };

  // Mobiel: per dag eerst drie namen, met "nog n" om de rest te tonen.
  const [openDagen, setOpenDagen] = useState<string[]>([]);

  const lijst = (
    <>
      {!heiligen ? (
        <p className="vg-hl-leeg">De heiligen worden geladen…</p>
      ) : groepen.length === 0 ? (
        <p className="vg-hl-leeg">{query ? `Geen heilige gevonden voor “${zoek.trim()}”. Probeer een andere schrijfwijze, een deel van de naam, of kies een datum bij Heiligen van de dag.` : 'Geen heiligen gevonden.'}</p>
      ) : (
        <ol className="vg-hl-dagen">
          {groepen.map(([md, items]) => {
            const kort = mobiel && items.length > 4 && !openDagen.includes(md);
            return (
              <li key={md} id={`hl-dag-${md}`} className={md === vandaagMd ? 'is-vandaag' : undefined}>
                <h3>{datum(md)}{md === vandaagMd && <span className="hm-vandaag-merk"> · vandaag</span>}</h3>
                <ul>{(kort ? items.slice(0, 3) : items).map((h) => rijKnop(h))}</ul>
                {kort && (
                  <button type="button" className="hm-meer hm-dag-meer" onClick={() => setOpenDagen((d) => [...d, md])}>
                    Nog {items.length - 3} heiligen op deze dag <ChevronRight aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </>
  );

  const titel = maand ? hoofdletter(MAANDEN[maand - 1]) : lageLanden ? 'Heiligen van de Lage Landen' : categorie?.label;

  return (
    <section id="heiligen" className={`vg vg-heiligen${mobiel ? ' am hm' : ''}`}>
      {mobiel ? (
        // Mobiel: het icoon van het Eerste Concilie van Nicea in kaarslicht (aangeleverd 26-10-2026, alleen verkleind), titel als tekst
        <div className="em-banner hm-banner">
          <img src="/images/ontwerp/heiligen-nicea-800.webp" srcSet="/images/ontwerp/heiligen-nicea-800.webp 800w, /images/ontwerp/heiligen-nicea-1086.webp 1086w" sizes="100vw" alt="" width={1086} height={1448} loading={open ? 'eager' : 'lazy'} decoding="async" />
          <Kop terug="#cycli" merk />
          <div className="em-banner-tekst">
            <h1 className="em-titel">Heiligen</h1>
            <Sierlijn />
            <p className="am-onder">Getuigen van het geloof</p>
          </div>
        </div>
      ) : (
        <NisKop
          titel="De Heiligen"
          open={open}
          balk
          achter={
            <picture>
              {/* Mobiel: het icoon van Christus de Wijnstok met de apostelen in de nis; web: de bestaande kerkkop */}
              <source media="(max-width: 767.98px)" srcSet="/images/ontwerp/heiligen-mobiel-banner-800.webp 800w, /images/ontwerp/heiligen-mobiel-banner-1536.webp 1536w" sizes="100vw" width={1536} height={1024} />
              <img src="/images/vandaag/kerk-header-800.webp" srcSet="/images/vandaag/kerk-header-800.webp 800w, /images/vandaag/kerk-header-1536.webp 1536w" sizes="(min-width: 960px) 960px, 100vw" alt="" width={1536} height={1024} loading={open ? 'eager' : 'lazy'} decoding="async" />
            </picture>
          }
        >
          {/* Web: het icoon van Christus de Wijnstok met de apostelen in de nis (mobiel staat het al in de banner) */}
          <img className="vg-hl-icoon" src="/images/ontwerp/heiligen-wijnstok-300.webp" srcSet="/images/ontwerp/heiligen-wijnstok-300.webp 300w, /images/ontwerp/heiligen-wijnstok-430.webp 430w" sizes="150px" alt="Icoon van Christus de Wijnstok met de apostelen" width={430} height={582} loading="lazy" decoding="async" />
        </NisKop>
      )}
      <div className={`vg-papier${mobiel ? ' hm-papier' : ''}`}>
        {titel ? (
          <>
            <a className="vg-hl-terug" href="#heiligen">
              <ChevronLeft aria-hidden="true" /> <span>Alle heiligen</span>
            </a>
            <h2 className="vg-hl-kop">{titel}</h2>
            <p className="vg-hl-uitleg">
              {gevonden.length} heiligen{mode === 'oud' ? ' · Jul = juliaanse kalender, Greg = gregoriaanse kalender' : ''}
            </p>
            {lijst}
          </>
        ) : (
          <>
            <label className="vg-hl-zoek">
              <Search aria-hidden="true" />
              <span className="sr-only">Zoek een heilige</span>
              <input type="search" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="Zoek een heilige" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
              {zoek && (
                <button type="button" className="fm-wis" aria-label="Zoekopdracht wissen" onClick={(e) => { setZoek(''); e.currentTarget.parentElement?.querySelector('input')?.focus(); }}>
                  <X aria-hidden="true" />
                </button>
              )}
            </label>

            {mobiel && !query ? (
              <>
                {/* Onze heiligen bovenaan, direct onder de zoekbalk: je eigen heiligen en "+ Heilige toevoegen" meteen in beeld (10-12-2026) */}
                <OnzeHeiligenBlok onLees={leesOnze} alle={alle} />
                <div className="hm-kop is-midden">
                  <h2 className="hm-label">Heiligen van de dag</h2>
                  {/* Rechts in het kopje: verschijnen schuift de lijst niet op */}
                  {verschuiving !== 0 && <button type="button" className="hm-vandaag" onClick={() => naarDag(0)}>Vandaag <ChevronRight aria-hidden="true" /></button>}
                </div>
                <div className="hm-dagnav">
                  <button type="button" className="hm-stap" aria-label="Vorige dag" onClick={() => naarDag(verschuiving - 1)}><ChevronLeft aria-hidden="true" /></button>
                  <label className="hm-datum">
                    <span aria-live="polite">{hoofdletter(formatLangDitJaar(dagDatum, vandaag))}</span>
                    <CalendarDays aria-hidden="true" />
                    <input
                      type="date"
                      aria-label="Kies een datum"
                      value={ymd(dagDatum)}
                      onChange={(e) => e.target.value && naarDag(daysBetween(vandaag, parseYmd(e.target.value)))}
                    />
                  </label>
                  <button type="button" className="hm-stap" aria-label="Volgende dag" onClick={() => naarDag(verschuiving + 1)}><ChevronRight aria-hidden="true" /></button>
                </div>
                <p className="kerk-regel">{kerkRegel(dagDatum, mode)}</p>
                <div key={verschuiving} ref={dagRef} className={`hm-dagwissel${richting ? ` is-${richting}` : ''}`} {...veegDag}>
                {!heiligen ? (
                  <p className="vg-hl-leeg">De heiligen worden geladen…</p>
                ) : vanDag.length === 0 ? (
                  <p className="vg-hl-leeg">Geen heiligen opgenomen voor deze dag.</p>
                ) : (
                  <ul className="ov-lijst">{(alleVanDag ? vanDag : vanDag.slice(0, 5)).map(heiligeKaart)}</ul>
                )}
                {vanDag.length > 5 && !alleVanDag && (
                  <button type="button" className="hm-meer" onClick={() => setAlleVanDag(true)}>
                    Nog {vanDag.length - 5} heiligen van deze dag <ChevronRight aria-hidden="true" />
                  </button>
                )}
                </div>

                {/* Geen apart kopje meer: de rij zegt het al (9-12-2026) */}
                <ul className="ov-lijst hm-ll-lijst">
                  <li>
                    <a className="ov-rij is-zonder-beeld" href="#heiligen/lage-landen">
                      <span className="ov-tekst">
                        <b>Heiligen der Lage Landen</b>
                        <span>De heiligen uit onze streken, met hun gedenkdag</span>
                      </span>
                      <ChevronRight className="ov-pijl" aria-hidden="true" />
                    </a>
                  </li>
                </ul>

                <h2 className="hm-label hm-lijnlabel">Alle heiligen per maand</h2>
                <nav aria-label="Heiligen per maand">
                  <ul className="vg-hl-maanden">
                    {MAANDEN.map((m, i) => (
                      <li key={m}>
                        <a href={`#heiligen/${i + 1}`} className={i + 1 === huidigeMaand ? 'is-nu' : undefined} aria-current={i + 1 === huidigeMaand ? 'date' : undefined}>
                          <span>{hoofdletter(m)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <nav className="vg-hl-categorieen" aria-labelledby="hm-cat-kop">
                  <h2 id="hm-cat-kop" className="hm-label hm-lijnlabel">Naar categorie</h2>
                  <ul>
                    {CATEGORIE_MOBIEL.map((c) => (
                      <li key={c.id}>
                        <a href={`#heiligen/categorie-${c.id}`}>{c.label}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </>
            ) : query ? (
              <section aria-label="Zoekresultaten">
                <p className="vg-hl-uitleg" aria-live="polite">{gevonden.length === 0 ? '' : gevonden.length === 1 ? '1 heilige' : `${gevonden.length} heiligen`}</p>
                {mobiel && gevonden.length > 0 ? <ul className="hm-treffers">{gevonden.slice(0, 120).map((h) => rijKnop(h, true))}</ul> : lijst}
              </section>
            ) : (
              <>
                {vanVandaag.length > 0 && (
                  <section className="vg-hl-vandaag vg-hl-dagen" aria-labelledby="vg-hl-vandaag-kop">
                    <h2 id="vg-hl-vandaag-kop">Vandaag · {datum(vandaagMd)}</h2>
                    <ul>{vanVandaag.slice(0, 4).map((h) => rijKnop(h))}</ul>
                    {vanVandaag.length > 4 && (
                      <a className="vg-hl-meer" href={`#heiligen/${huidigeMaand}`}>
                        <span>Nog {vanVandaag.length - 4} heiligen van vandaag in {MAANDEN[huidigeMaand - 1]}</span> <ChevronRight aria-hidden="true" />
                      </a>
                    )}
                  </section>
                )}

                <nav aria-label="Heiligen per maand">
                  <ul className="vg-hl-maanden">
                    {MAANDEN.map((m, i) => (
                      <li key={m}>
                        <a href={`#heiligen/${i + 1}`} className={i + 1 === huidigeMaand ? 'is-nu' : undefined} aria-current={i + 1 === huidigeMaand ? 'date' : undefined}>
                          <span>{hoofdletter(m)}</span>
                          <ChevronRight aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <p className="vg-verd-scheiding" aria-hidden="true"><span>✣</span></p>

                <section className="vg-hl-ll" aria-labelledby="vg-hl-ll-kop">
                  <img className="vg-hl-ll-kaart" src="/images/decor/lage-landen.webp" alt="" loading="lazy" decoding="async" />
                  <h2 id="vg-hl-ll-kop">Heiligen van de Lage Landen</h2>
                  <p className="vg-hl-ll-namen">Willibrord, Servatius, Bavo</p>
                  <p>Heilige mannen en vrouwen die in onze streken hebben geleefd.</p>
                  <a className="vg-knop" href="#heiligen/lage-landen">
                    <span>Lees over hun leven</span> <ChevronRight aria-hidden="true" />
                  </a>
                </section>

                <nav className="vg-hl-categorieen" aria-labelledby="vg-hl-cat-kop">
                  <h2 id="vg-hl-cat-kop" className="vg-label">Naar categorie</h2>
                  <ul>
                    {CATEGORIE_LIJST.map((c) => (
                      <li key={c.id}>
                        <a href={`#heiligen/categorie-${c.id}`}>{c.label}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </>
            )}
          </>
        )}
      </div>
      <HeiligePopup heilige={geselecteerde} onClose={() => setGeselecteerde(null)} toevoegen={mobiel} />
      {mobiel && <NaarBoven />}
    </section>
  );
}
