import { useEffect, useState } from 'react';
import { CalendarDays, ChevronRight } from 'lucide-react';
import { OPEN_POPUP_EVENT, type OpenPopupDetail } from '../lib/events';

import { LiturgicalPopup, TimeSanctificationTimeline } from './CycleSections';
import { useApp } from '../lib/context';
import { addDays, bepaalToon, dagInfo, formatDag, ymd } from '../lib/kalender';
import { WEEK_INFO } from '../lib/cyclusTeksten';
import Verdieping from './Verdieping';
import ExactPageFrame from './ExactPageFrame';
import NisKop from './NisKop';
import { letterBeeld } from '../lib/letters';
import { HANDEN } from './symbolen';
import { usePaginaOpen } from '../lib/paginaOpen';
import { useMobiel } from '../lib/desktop';
import { gaNaar } from '../lib/navigatie';
import WeekMobiel from './WeekMobiel';
import { DAY_POPUPS, type DayKey } from '../lib/weekJaarTeksten';
import './Vandaag.css';

type InfoKey = 'wat' | 'dagen' | 'betekenis' | 'praktisch';

const DAYS: Array<{ key: DayKey; label: string; short: string }> = [
  { key: 'zondag', label: 'Zondag', short: 'De Verrijzenis van Christus' },
  { key: 'maandag', label: 'Maandag', short: 'De engelen en hemelse machten' },
  { key: 'dinsdag', label: 'Dinsdag', short: 'Johannes de Voorloper' },
  { key: 'woensdag', label: 'Woensdag', short: 'Het verraad en het heilig Kruis' },
  { key: 'donderdag', label: 'Donderdag', short: 'De apostelen en H. Nicolaas' },
  { key: 'vrijdag', label: 'Vrijdag', short: 'De Kruisiging van de Heer' },
  { key: 'zaterdag', label: 'Zaterdag', short: 'De heiligen en ontslapenen' },
];


const INFO_CARDS: Array<{ key: InfoKey; title: string }> = [
  { key: 'wat', title: 'Wat is de weekcyclus?' },
  { key: 'dagen', title: 'De dagen van de week' },
  { key: 'betekenis', title: 'De geestelijke betekenis' },
  { key: 'praktisch', title: 'Praktisch' },
];

const CONTENT = 'mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12';

// Dagkeuze van zondag (de Dag des Heren, eerste dag van de week) tot zaterdag; de versierde initiaal van de dag (zelfde
// letters als de diensten, lib/etmaal.ts).
const ZO_ZA: DayKey[] = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

export default function Weekcyclus() {
  const { vandaag, mode, openDag } = useApp();
  const [dayOpen, setDayOpen] = useState<DayKey | null>(null);
  const [infoOpen, setInfoOpen] = useState<InfoKey | null>(null);
  const vandaagKey = DAYS[vandaag.getUTCDay()].key;
  const [gekozen, setGekozen] = useState<DayKey>(vandaagKey);
  const open = usePaginaOpen('week');

  // Vandaag kan een pop-up van deze pagina openen.
  useEffect(() => {
    const opPopup = (event: Event) => {
      const { pagina, sleutel } = (event as CustomEvent<OpenPopupDetail>).detail;
      // Mobiel: de dag als eigen weergave (WeekMobiel.tsx); web: het venster.
      if (pagina === 'week') {
        if (window.matchMedia('(max-width: 767.98px)').matches) gaNaar(`week/${sleutel}`);
        else setDayOpen(sleutel as DayKey);
      }
    };
    window.addEventListener(OPEN_POPUP_EVENT, opPopup);
    return () => window.removeEventListener(OPEN_POPUP_EVENT, opPopup);
  }, []);

  // Deze week: zondag tot en met zaterdag rond vandaag; de toon uit de Oktoïch (lib/kalender.ts).
  const toon = bepaalToon(vandaag);
  const zondag = addDays(vandaag, -vandaag.getUTCDay());
  const index = DAYS.findIndex((d) => d.key === gekozen);
  const dag = DAYS[index];
  const datum = addDays(zondag, index);
  const info = dagInfo(datum, mode);
  const tekst = DAY_POPUPS[gekozen];

  const naarKalender = () => openDag(ymd(datum));
  const mobiel = useMobiel();
  if (mobiel) return <WeekMobiel dagen={DAY_POPUPS} vandaagKey={vandaagKey} />;

  return (
    <>
      {/* Bovenkant volgens het pakket Etmaal, Week en Jaar (paneel 3): de dagkeuze, de dag met zijn initiaal en drie
          ingangen. Gekozen dag blijft staan tot "Terug naar vandaag". */}
      <section id="week" className="vg vg-week">
        <NisKop open={open} balk terug="#cycli">
          <img className="vg-ritmewiel vg-kop-teken" src="/images/Chi-Rho.webp" alt="" aria-hidden="true" width={496} height={640} />
        </NisKop>
        <div className="vg-papier vg-cy">
          <h1 className="vg-cy-titel">De zeven dagen</h1>
          <img className="vg-sierlijn vg-cy-sierlijn" src="/images/vandaag/sierlijn.svg" alt="" aria-hidden="true" width={480} height={40} />
          {/* Zoals Etmaal: mobiel eerst de gekozen dag, dan de tijdlijn; op web de tijdlijn links en de dag ernaast */}
          <div className="vg-et-twee vg-wk-twee">
            <div className="vg-wk-rechts">
              <section className="vg-uur vg-wk-dag" aria-labelledby="wk-dag-titel" aria-live="polite">
                {letterBeeld(dag.label) && <img className="vg-initiaal" src={letterBeeld(dag.label)} alt="" width={280} height={280} decoding="async" />}
                <h2 id="wk-dag-titel" className="vg-dienst">
                  {letterBeeld(dag.label) ? (
                    <>
                      <span className="sr-only">{dag.label}</span>
                      <span aria-hidden="true">{dag.label.slice(1)}</span>
                    </>
                  ) : (
                    dag.label
                  )}
                </h2>
                <p className="vg-label vg-wk-thema">{tekst.subtitle}</p>
              </section>
              <img className="vg-sierlijn" src="/images/vandaag/sierlijn.svg" alt="" aria-hidden="true" width={480} height={40} />

              <ul className="vg-cy-lijst">
                <li>
                  <button type="button" className="vg-cy-kaart" onClick={() => setDayOpen(gekozen)}>
                    <span className="vg-verd-symbool">{HANDEN}</span>
                    <span className="vg-verd-tekst"><b>Thema van de dag</b><span>{tekst.highlight}</span></span>
                    <ChevronRight className="vg-verd-pijl" aria-hidden="true" />
                  </button>
                </li>
                <li>
                  <button type="button" className="vg-cy-kaart" onClick={naarKalender}>
                    <span className="vg-verd-symbool"><CalendarDays strokeWidth={1.3} aria-hidden="true" /></span>
                    <span className="vg-verd-tekst"><b>{dag.label} {formatDag(datum)}</b><span>{info.vasten.label}{toon ? ` · Toon ${toon}` : ''}</span></span>
                    <ChevronRight className="vg-verd-pijl" aria-hidden="true" />
                  </button>
                </li>
              </ul>
            </div>
            <div className="vg-et-links">
              <p className="vg-label">De dagen met de Heer</p>
            {/* De zeven dagen als tijdlijn, zoals de diensten op Etmaal: dag en thema, de gekozen dag als bordeaux pil */}
            <ol className="vg-et-lijn vg-wk-lijn" aria-label="Kies een dag">
              {ZO_ZA.map((key) => (
                <li key={key}>
                  <button type="button" className={key === gekozen ? 'is-actief' : undefined} aria-pressed={key === gekozen} aria-current={key === vandaagKey ? 'date' : undefined} onClick={() => setGekozen(key)}>
                    <span className="vg-wk-naam">{key.charAt(0).toUpperCase() + key.slice(1)}{key === vandaagKey && <span className="sr-only"> (vandaag)</span>}</span>
                    <span>{DAY_POPUPS[key].subtitle}</span>
                    <ChevronRight aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
            {gekozen !== vandaagKey && (
              <button type="button" className="vg-link vg-et-volg" onClick={() => setGekozen(vandaagKey)}>Terug naar vandaag ›</button>
            )}
            </div>
          </div>
        </div>
      </section>

      <ExactPageFrame title="Week">
        <div className="pc-pagina bg-parchment text-ink">
          <div className={CONTENT}>
            <Verdieping items={INFO_CARDS.map((c) => ({ ...c, intro: WEEK_INFO[c.key]?.subtitle }))} onOpen={setInfoOpen} />
          </div>
        </div>
      <TimeSanctificationTimeline current="week" />
      </ExactPageFrame>

      <LiturgicalPopup kop="De week" open={dayOpen !== null} onClose={() => setDayOpen(null)} content={dayOpen ? DAY_POPUPS[dayOpen] : null} />
      <LiturgicalPopup kop="De week" open={infoOpen !== null} onClose={() => setInfoOpen(null)} content={infoOpen ? WEEK_INFO[infoOpen] : null} />
    </>
  );
}
