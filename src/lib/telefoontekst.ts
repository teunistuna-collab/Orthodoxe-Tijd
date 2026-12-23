// De tekstgrootte van de telefoon of browser volgen. Alle lettergroottes staan bij het bouwen in rem (vite.config.ts), dus
// de browserinstelling en, via <meta name="text-scale">, die van Android werken vanzelf. Alleen de iPhone en iPad geven hun
// instelling langs een omweg: het lettertype -apple-system-body (standaard 17 px) groeit mee.
export function volgIphoneTekst() {
  if (!navigator.maxTouchPoints || !CSS.supports('font', '-apple-system-body')) return;
  const meet = () => {
    const proef = document.createElement('span');
    proef.style.cssText = 'position:absolute;visibility:hidden;font:-apple-system-body';
    document.body.append(proef);
    const factor = parseFloat(getComputedStyle(proef).fontSize) / 17;
    proef.remove();
    document.documentElement.style.fontSize = factor > 0 && factor !== 1 ? `${factor * 100}%` : '';
  };
  meet();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && meet());
}
