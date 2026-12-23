import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { LEES_GROOTTES, useLeesvoorkeur, vergroot, verklein, wisselDonker, zetHerhalingen } from '../lib/leesvoorkeur';
import './aaknop.css';

/** Leesinstelling: gebeden die voluit herhaald worden uitschrijven (standaard uit: één keer, met "driemaal"); ook bij Instellingen */
export function Herhalingen({ aan }: { aan: boolean }) {
  return (
    <label className="aa-herhaal">
      <input type="checkbox" checked={aan} onChange={(e) => zetHerhalingen(e.target.checked)} />
      Herhalingen uitschrijven
    </label>
  );
}

// De leesbediening van de hele site (23-12-2026): overal dezelfde knop Aa, uiterst rechts in de kopbalk, met een klein
// paneel: kleiner, groter en licht of donker. De keuze geldt voor alle leesschermen en is dezelfde als bij Instellingen
// (lib/leesvoorkeur.ts). `altijdDonker`: schermen op een donkere foto (Bid kort, Gedachtenis); daar doet licht niets.
export default function AaKnop({ altijdDonker = false }: { altijdDonker?: boolean }) {
  const [open, setOpen] = useState(false);
  const { stap, nacht, min, max, herhalingen } = useLeesvoorkeur();
  const ref = useRef<HTMLDivElement>(null);
  const knop = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const naast = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    // Vóór de laag eromheen: Escape sluit eerst alleen het paneel
    const toets = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      setOpen(false);
      knop.current?.focus();
    };
    window.addEventListener('pointerdown', naast, true);
    window.addEventListener('keydown', toets, true);
    return () => {
      window.removeEventListener('pointerdown', naast, true);
      window.removeEventListener('keydown', toets, true);
    };
  }, [open]);
  return (
    <div ref={ref} className="aa">
      <button ref={knop} type="button" className="aa-knop" aria-expanded={open} aria-label="Tekstgrootte en licht of donker" title="Tekstgrootte en licht of donker" onClick={() => setOpen(!open)}>
        Aa
      </button>
      {open && (
        <div className="aa-paneel" role="group" aria-label="Tekstgrootte en licht of donker">
          <button type="button" className="k-knop" onClick={verklein} disabled={min} aria-label="Tekst kleiner">A−</button>
          <span className="aa-stand" role="status">{LEES_GROOTTES[stap].label}</span>
          <button type="button" className="k-knop" onClick={vergroot} disabled={max} aria-label="Tekst groter">A+</button>
          {!altijdDonker && (
            <button type="button" className="k-knop aa-kleur" onClick={wisselDonker}>
              {nacht ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              {nacht ? 'Licht scherm' : 'Donker scherm'}
            </button>
          )}
          <Herhalingen aan={herhalingen} />
        </div>
      )}
    </div>
  );
}
