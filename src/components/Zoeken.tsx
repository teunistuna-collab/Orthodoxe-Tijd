import { hashNu } from '../lib/adres';
import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../lib/context';
import { metZondagdatum, type Resultaat } from '../lib/heiligenPopup';
import HeiligePopup from './HeiligePopup';
import { FEEST_HEILIGENJAAR } from '../lib/feestHeiligenjaar';
import { laadVermelding } from '../lib/heiligenjaarTekst';
import { bouwIndex, datumRegel, zoek, type ZoekTreffer } from '../lib/zoeken';
import { kern, woordenVan } from '../lib/zoekwoorden';
import { vergrendelScroll } from '../lib/scrollLock';
import './popup.css';
import { useTerugSluit } from '../lib/terug';
import { useSluiten } from '../lib/sluiten';
import { houdFocusBinnen } from '../lib/focus';
import { gaNaar } from '../lib/navigatie';
import { LiturgicalPopup } from './CycleSections';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import type { Deel } from './Leesbediening';

// Centraal zoekvenster: op desktop een donker paneel onder de kop, op mobiel schermvullend (Bouw 70 in index.css).
// Openen via de zoekknop in de kop, het vergrootglas op de vijf hoofdpagina's (ZoekKnop.tsx), of de toets / en Ctrl+K.

const VOORBEELDEN = [
  { term: 'Jezusgebed', onder: 'Een gebed' },
  { term: 'Psalm 50', onder: 'Een psalm op nummer' },
  { term: 'Kruisverheffing', onder: 'Een feest' },
  { term: 'Nicolaas', onder: 'Een heilige' },
  { term: '6 augustus', onder: 'Een dag in de kalender' },
  { term: 'Pascha 2027', onder: 'Pascha in een bepaald jaar' },
];
const UITWEGEN = [
  { id: 'bidden/uren', titel: 'Gebedsuren', onder: 'Bid de uren van dag en nacht' },
  { id: 'psalmen', titel: 'Psalter', onder: 'Lees en bid de psalmen' },
  { id: 'heiligen', titel: 'Heiligen', onder: 'Alle heiligen per dag en maand' },
];

/** De titel van een heilige, met de gezochte naam gemarkeerd. */
function Gemarkeerd({ titel, zoekterm }: { titel: string; zoekterm: string }) {
  const kernen = new Set(woordenVan(zoekterm).map(kern));
  return titel.split(/([\p{L}\p{M}]+)/u).map((w, i) => (i % 2 && kernen.has(kern(woordenVan(w)[0] ?? '')) ? <mark key={i}>{w}</mark> : w));
}
export default function Zoeken({ open, onOpen, onClose }: { open: boolean; onOpen: () => void; onClose: () => void }) {
  const { heiligen, vandaag, mode, openDag } = useApp();
  const [invoer, setInvoerTekst] = useState('');
  const [alles, setAlles] = useState(false);
  const setInvoer = (t: string) => {
    setInvoerTekst(t);
    setAlles(false);
  };
  const [popup, setPopup] = useState<{ content: PopupInhoud; lezen: boolean; deel?: Deel } | null>(null);
  const [heilige, setHeilige] = useState<Resultaat | null>(null);
  const invoerRef = useRef<HTMLInputElement | null>(null);
  const lijstRef = useRef<HTMLDivElement | null>(null);

  // ×, naast het paneel, Escape en de terugknop spelen eerst de uitgang; naar een andere pagina sluit meteen
  const [sluitend, sluit] = useSluiten(open, onClose);
  useTerugSluit(open, sluit);

  // Mobiel blijft de onderbalk zichtbaar onder het zoekscherm: een tik daarop sluit het zoeken.
  // Naar een andere pagina: sluiten ná de paginawissel (hashchange), zodat de stap terug van het zoekscherm de navigatie niet
  // ongedaan maakt. Een tik op de pagina waar je al bent verandert de hash niet: dan meteen sluiten.
  useEffect(() => {
    if (!open) return;
    const opHash = () => onClose();
    const opKlik = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('.bottom-nav a, .bottom-nav-blad a') : null;
      const doel = link?.getAttribute('href')?.slice(1).split('/')[0];
      if (doel && doel === hashNu().slice(1).split('/')[0]) onClose();
    };
    window.addEventListener('hashchange', opHash);
    document.addEventListener('click', opKlik);
    return () => {
      window.removeEventListener('hashchange', opHash);
      document.removeEventListener('click', opKlik);
    };
  }, [open, onClose]);

  const index = useMemo(() => (open ? bouwIndex(metZondagdatum(heiligen?.ALLE_HEILIGEN ?? [], vandaag, mode)) : null), [open, heiligen, vandaag, mode]);
  // Uitgesteld, zodat het typen op een langzame telefoon niet hapert; Enter wacht op de resultaten bij de invoer (zie onKeyDown)
  const gezocht = useDeferredValue(invoer);
  const groepen = useMemo(() => (index ? zoek(gezocht, index, vandaag, mode) : []), [index, gezocht, vandaag, mode]);

  // Sneltoetsen: "/" (niet tijdens het typen in een veld) en Ctrl/Cmd+K.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typt = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typt && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpen]);

  // Open: scroll vastzetten en het veld focussen (select() focust ook); dicht: focus terug naar waar hij vandaan kwam.
  useEffect(() => {
    if (!open) return;
    const terug = document.activeElement as HTMLElement | null;
    const ontgrendel = vergrendelScroll();
    // De vorige zoekterm blijft staan maar is geselecteerd: typen vervangt hem.
    invoerRef.current?.select();
    return () => {
      ontgrendel();
      terug?.focus?.();
    };
  }, [open]);

  const kies = (t: ZoekTreffer) => {
    onClose();
    if (t.soort === 'pagina') gaNaar(t.id);
    else if (t.soort === 'psalm') gaNaar(`psalmen/${t.nr}`);
    else if (t.soort === 'datum') openDag(t.ymd);
    else if (t.soort === 'gebed') setPopup({ lezen: true, deel: { titel: t.gebed.titel, pad: `gebeden/${t.gebed.id}` }, content: { title: t.gebed.titel, subtitle: t.gebed.wanneer, highlight: t.gebed.rubriek, paragraphs: t.gebed.tekst.split('\n\n') } });
    else if (t.soort === 'feest') {
      const f = t.feest;
      const hjId = FEEST_HEILIGENJAAR[f.id];
      // Feesten met een tekst uit het Heiligenjaar tonen alleen die tekst.
      if (hjId) {
        setPopup({ lezen: false, content: { title: f.naam, subtitle: datumRegel(t.datum, mode), paragraphs: ['De tekst wordt geladen…'] } });
        laadVermelding(hjId).then((v) => setPopup((p) => (p?.content.title === f.naam ? { lezen: false, content: { title: f.naam, subtitle: datumRegel(t.datum, mode), paragraphs: v?.text ?? [] } } : p))).catch(() => {});
        return;
      }
      setPopup({ lezen: false, content: { title: f.naam, subtitle: datumRegel(t.datum, mode), highlight: f.troparion, paragraphs: [f.toelichting, ...(f.traditie ? [`Gebruiken: ${f.traditie}`] : [])].filter((p): p is string => Boolean(p)) } });
    } else setHeilige(t.heilige);
  };

  // Pijltjes omhoog/omlaag lopen door het veld en de resultaten; Enter in het veld opent het eerste resultaat.
  // Escape en de terugknop sluiten via de gedeelde pop-upstapel (lib/terug.ts).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    houdFocusBinnen(e);
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const knoppen = [invoerRef.current, ...(lijstRef.current?.querySelectorAll('button') ?? [])].filter(Boolean) as HTMLElement[];
    const i = knoppen.indexOf(document.activeElement as HTMLElement);
    const volgende = knoppen[Math.min(knoppen.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (volgende) {
      e.preventDefault();
      volgende.focus();
    }
  };

  const eerste = groepen[0]?.items[0];
  const zoekterm = gezocht.trim();
  const totaal = groepen.reduce((n, g) => n + g.items.length, 0);
  const getoond = groepen.reduce((n, g) => n + Math.min(g.kort, g.items.length), 0);

  return (
    <>
      {open && (
        <div className={`zoek-achtergrond${sluitend ? ' is-sluitend' : ''}`} onClick={sluit}>
          <div role="dialog" aria-modal="true" aria-label="Zoeken" className="zoek-paneel" onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
            <div className="zoek-veld">
              <Search aria-hidden="true" />
              <input
                ref={invoerRef}
                type="search"
                value={invoer}
                onChange={(e) => setInvoer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && eerste && gezocht === invoer) kies(eerste); // niet tijdens samengestelde invoer (IME)
                }}
                placeholder="Gebed, psalm, feest of heilige"
                aria-label="Zoeken"
                aria-controls="zoek-resultaten"
                enterKeyHint="search"
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" onClick={sluit} className="zoek-sluit" aria-label="Zoeken sluiten">
                <X aria-hidden="true" />
              </button>
            </div>

            <div id="zoek-resultaten" ref={lijstRef} className="zoek-resultaten" aria-live="polite">
              {zoekterm.length < 2 ? (
                <section className="zoek-groep">
                  <h2 className="ot-label ot-label-licht">Zoek bijvoorbeeld</h2>
                  <ul>
                    {VOORBEELDEN.map((v) => (
                      <li key={v.term}>
                        <button type="button" onClick={() => setInvoer(v.term)}>
                          <span className="zoek-titel">{v.term}</span>
                          <span className="zoek-onder">{v.onder}</span>
                          <ChevronRight className="zoek-pijl" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : groepen.length === 0 ? (
                <section className="zoek-groep">
                  <p className="zoek-hint">Niets gevonden voor “{zoekterm}”. Misschien vind je het hier:</p>
                  <ul>
                    {UITWEGEN.map((u) => (
                      <li key={u.id}>
                        <button type="button" onClick={() => { onClose(); gaNaar(u.id); }}>
                          <span className="zoek-titel">{u.titel}</span>
                          <span className="zoek-onder">{u.onder}</span>
                          <ChevronRight className="zoek-pijl" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <>
                  {groepen.map((g) => (
                    <section key={g.titel} className="zoek-groep">
                      <h2 className="ot-label ot-label-licht">{g.titel}</h2>
                      <ul>
                        {(alles ? g.items : g.items.slice(0, g.kort)).map((t, i) => (
                          <li key={`${t.soort}-${t.titel}-${i}`}>
                            <button type="button" onClick={() => kies(t)}>
                              <span className="zoek-titel">{t.soort === 'heilige' ? <Gemarkeerd titel={t.titel} zoekterm={zoekterm} /> : t.titel}</span>
                              {t.soort === 'heilige' && t.over && <span className="zoek-over">{t.over}</span>}
                              <span className="zoek-onder">{t.onder}</span>
                              <ChevronRight className="zoek-pijl" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                  {!alles && totaal > getoond && (
                    <button type="button" className="k-knop zoek-alles" onClick={() => setAlles(true)}>Toon alle resultaten ({totaal})</button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <LiturgicalPopup kop={popup?.deel ? 'Gebed' : 'Feest'} lezen={popup?.lezen} begrippen={!popup?.deel?.pad.startsWith('gebeden/')} open={popup !== null} onClose={() => setPopup(null)} content={popup?.content ?? null} deel={popup?.deel} />
      <HeiligePopup heilige={heilige} onClose={() => setHeilige(null)} />
    </>
  );
}
