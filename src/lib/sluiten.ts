import { useEffect, useRef, useState } from 'react';

// Sluiten met een korte uitgang (9-12-2026): een venster gaat langs dezelfde weg weg als het kwam. Eerst `sluitend`
// (de CSS speelt de weg terug: index.css, venster-uit), pas daarna onClose. Bij "minder beweging" meteen dicht.
export const SLUITDUUR = 180;
export const rustig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useSluiten(open: boolean, onClose: () => void) {
  const [sluitend, setSluitend] = useState(false);
  const bezig = useRef(false);
  const sluitRef = useRef(onClose);
  useEffect(() => {
    sluitRef.current = onClose;
  });
  useEffect(() => {
    if (open) return;
    bezig.current = false;
    setSluitend(false);
  }, [open]);
  const sluit = () => {
    if (bezig.current) return;
    if (rustig()) return sluitRef.current();
    bezig.current = true;
    setSluitend(true);
    setTimeout(() => {
      sluitRef.current();
      // Sluit de ouder het venster toch niet, dan staat het er gewoon weer
      bezig.current = false;
      setSluitend(false);
    }, SLUITDUUR);
  };
  return [sluitend, sluit] as const;
}
