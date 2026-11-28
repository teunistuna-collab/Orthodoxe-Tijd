import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Headphones, Pause, Play, RotateCcw, SkipBack, SkipForward, X } from 'lucide-react';
import { useApp } from '../lib/context';
import { naamVan, serviceConfig } from '../lib/etmaal';
import { isZonOfFeestdag, uurOpnames } from '../lib/gebedsweg';
import { dagInfo } from '../lib/kalender';
import { heeftOpname, sluit, speel, useSpeler, volgende, vorige, wissel } from '../lib/speler';
import './speler.css';

// De spelerbalk (spec psalmaudio): smal, direct boven de onderbalk, alleen als er iets in de speler staat. Titel van de
// psalm en van de lijst, vorige/volgende (alleen bij een lijst), afspelen/pauze en sluiten. Een tik op de titel opent de
// keuzelijst van de diensten: kies een gebedsuur en de speler speelt de psalmen van dat uur met een opname.
type Opnames = { lijst: number[]; totaal: number };

export default function Speler() {
  const s = useSpeler();
  const { vandaag, vandaagYmd, mode } = useApp();
  const zonOfFeest = useMemo(() => isZonOfFeestdag(dagInfo(vandaag, mode, vandaagYmd)), [vandaag, mode, vandaagYmd]);
  const [kiezen, setKiezen] = useState(false);
  const [uren, setUren] = useState<Opnames[] | null>(null);
  const knop = useRef<HTMLButtonElement>(null);
  const balk = useRef<HTMLElement>(null);
  // Een tik buiten de speler sluit de keuzelijst
  useEffect(() => {
    if (!kiezen) return;
    const buiten = (e: PointerEvent) => !balk.current?.contains(e.target as Node) && setKiezen(false);
    document.addEventListener('pointerdown', buiten);
    return () => document.removeEventListener('pointerdown', buiten);
  }, [kiezen]);
  // De opnames per dienst pas laden als de keuzelijst opengaat (de uurbestanden worden onthouden)
  useEffect(() => {
    if (!kiezen) return;
    let actief = true;
    Promise.all(serviceConfig.map((d) => uurOpnames(d, zonOfFeest, heeftOpname))).then((o) => actief && setUren(o));
    return () => {
      actief = false;
    };
  }, [kiezen, zonOfFeest]);
  if (!s.lijst.length) return null;
  const dicht = () => {
    setKiezen(false);
    knop.current?.focus();
  };
  const nr = s.lijst[s.index];
  const lijst = s.lijst.length > 1;
  const onder = s.melding ?? (lijst ? `${s.titel} · ${s.index + 1} van ${s.lijst.length}` : s.titel);
  return (
    <section ref={balk} className="speler" aria-label="Speler" onKeyDown={(e) => kiezen && e.key === 'Escape' && dicht()}>
      {kiezen && (
        <div className="speler-uren" role="group" aria-label="Kies een gebedsuur">
          <p>Beluister een gebedsuur</p>
          <ul>
            {serviceConfig.map((d, i) => {
              const o = uren?.[i];
              const naam = naamVan(d);
              return (
                <li key={d.title}>
                  <button
                    type="button"
                    disabled={!o?.lijst.length}
                    aria-current={s.titel === naam ? 'true' : undefined}
                    onClick={() => {
                      if (!o?.lijst.length) return;
                      speel(o.lijst, naam);
                      dicht();
                    }}
                  >
                    <b>{naam}</b>
                    <span>{!o ? 'Laden…' : o.lijst.length ? `${o.lijst.length} van ${o.totaal} psalmen als opname` : 'Nog geen opnames'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <button ref={knop} type="button" className="speler-tekst speler-kies" aria-expanded={kiezen} aria-label={`Psalm ${nr}, ${onder}. Kies een gebedsuur`} onClick={() => setKiezen((k) => !k)}>
        <b>Psalm {nr}</b>
        <span>{onder}</span>
        {kiezen ? <ChevronDown className="speler-kies-pijl" aria-hidden="true" /> : <ChevronUp className="speler-kies-pijl" aria-hidden="true" />}
      </button>
      <p className="sr-only" aria-live="polite">{`Psalm ${nr}${s.klaar ? ', afgelopen' : ''}`}</p>
      {lijst && (
        <button type="button" onClick={vorige} aria-label="Vorige psalm">
          <SkipBack aria-hidden="true" />
        </button>
      )}
      <button type="button" className="speler-hoofd" onClick={wissel} aria-label={s.klaar ? 'Opnieuw afspelen' : s.speelt ? 'Pauzeren' : 'Afspelen'}>
        {s.klaar ? <RotateCcw aria-hidden="true" /> : s.speelt ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
      {lijst && (
        <button type="button" onClick={volgende} disabled={s.index >= s.lijst.length - 1} aria-label="Volgende psalm">
          <SkipForward aria-hidden="true" />
        </button>
      )}
      <button type="button" onClick={sluit} aria-label="Speler sluiten">
        <X aria-hidden="true" />
      </button>
    </section>
  );
}

/** "Luister" bij een losse psalm: start de speler met alleen deze psalm; speelt hij al, dan pauzeren/hervatten. */
export function LuisterKnop({ nr, titel }: { nr: number; titel: string }) {
  const s = useSpeler();
  if (!heeftOpname(nr)) return null;
  const deze = s.lijst.length === 1 && s.lijst[0] === nr;
  const speelt = deze && s.speelt;
  return (
    <button type="button" className="luister-knop" aria-pressed={speelt} onClick={() => (deze ? wissel() : speel([nr], titel))}>
      {speelt ? <Pause aria-hidden="true" /> : <Headphones aria-hidden="true" />}
      <span>{speelt ? 'Pauzeer' : `Luister naar Psalm ${nr}`}</span>
    </button>
  );
}
