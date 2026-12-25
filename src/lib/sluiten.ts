import { useEffect, useRef, useState } from 'react';

// Sluiten met een korte uitgang (9-12-2026): een venster gaat langs dezelfde weg weg als het kwam. Eerst `sluitend`
// (de CSS speelt de weg terug: index.css, venster-uit), pas daarna onClose. Sinds 11-12-2026 240ms met een curve die snel
// begint en zacht uitloopt (eerst 180ms ease-in: dat voelde als vallen). Bij "minder beweging" speelt de CSS een korte
// vervaging (150ms) in plaats van niets. Tijdens de uitgang is het venster terug te grijpen: `herstel` breekt het sluiten af.
export const SLUITDUUR = 240;
export const rustig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useSluiten(open: boolean, onClose: () => void) {
  const [sluitend, setSluitend] = useState(false);
  const bezig = useRef(false);
  const klok = useRef(0);
  const sluitRef = useRef(onClose);
  useEffect(() => {
    sluitRef.current = onClose;
  });
  useEffect(() => {
    if (open) return;
    bezig.current = false;
  }, [open]);
  const sluit = () => {
    if (bezig.current) return;
    bezig.current = true;
    setSluitend(true);
    klok.current = window.setTimeout(() => {
      sluitRef.current();
      // Sluit de ouder het venster toch niet, dan staat het er gewoon weer
      bezig.current = false;
      setSluitend(false);
    }, SLUITDUUR);
  };
  /** Breekt een lopende uitgang af (het venster blijft open). Geeft false als er niets te herstellen viel. */
  const herstel = () => {
    if (!bezig.current) return false;
    window.clearTimeout(klok.current);
    bezig.current = false;
    setSluitend(false);
    return true;
  };
  // Dicht is nooit 'sluitend' (de klok zet het daarna zelf terug)
  return [open && sluitend, sluit, herstel] as const;
}

/** Zet een element dat midden in zijn CSS-uitgang zit (animation … forwards) vast op wat nu te zien is en laat het van
 *  daar terugveren naar zijn rustpositie. De CSS-animatie blijft uit (inline `animation: none`) tot `losLaten`. */
export function grijpTerug(el: HTMLElement | null | undefined) {
  if (!el) return;
  const stijl = getComputedStyle(el);
  const van = { transform: stijl.transform === 'none' ? 'none' : stijl.transform, opacity: stijl.opacity };
  el.style.animation = 'none';
  // Ook een uitgang die inline liep (wegtrekken met de vinger): terug naar de rustpositie
  el.style.transition = 'none';
  el.style.removeProperty('transform');
  el.style.removeProperty('opacity');
  el.animate([van, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.32, .72, 0, 1)' });
}

/** Geeft een element dat met grijpTerug is vastgezet weer aan zijn CSS-animaties (vóór de volgende uitgang). */
export const losLaten = (el: HTMLElement | null | undefined) => el?.style.removeProperty('animation');

/** Of een laag in de pagina staat: zolang hij `open` is, en daarna ook onder een diepere laag die eruit geopend is
 *  (`dieper`). Een diepere laag die je rechtstreeks opent, krijgt er niets onder. */
export function useBlijftOnder(open: boolean, dieper: boolean) {
  const [staat, zet] = useState(open);
  const nu = open || (staat && dieper);
  if (nu !== staat) zet(nu);
  return nu;
}
