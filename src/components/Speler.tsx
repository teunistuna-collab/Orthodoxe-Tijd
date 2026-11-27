import { Pause, Play, RotateCcw, SkipBack, SkipForward, X } from 'lucide-react';
import { sluit, useSpeler, volgende, vorige, wissel } from '../lib/speler';
import './speler.css';

// De spelerbalk (spec psalmaudio): smal, direct boven de onderbalk, alleen als er iets in de speler staat. Titel van de
// psalm en van de lijst, vorige/volgende (alleen bij een lijst), afspelen/pauze en sluiten.
export default function Speler() {
  const s = useSpeler();
  if (!s.lijst.length) return null;
  const nr = s.lijst[s.index];
  const lijst = s.lijst.length > 1;
  const onder = s.melding ?? (lijst ? `${s.titel} · ${s.index + 1} van ${s.lijst.length}` : s.titel);
  return (
    <section className="speler" aria-label="Speler">
      <div className="speler-tekst">
        <b>Psalm {nr}</b>
        <span>{onder}</span>
      </div>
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
