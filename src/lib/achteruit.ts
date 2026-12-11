// Onderblad open: wat eronder ligt wijkt een stukje terug, zoals een kaart in iOS (11-12-2026). De pagina (of de bovenste
// open laag) schaalt naar 95% rond het midden van het scherm; erachter wordt het donker (index.css, html.sheet-achter).
// Het onderblad zelf staat in de bovenste laag van de browser (popover, Modal.tsx) en schaalt dus niet mee.
// Een transform op een voorouder van iets met position: fixed verplaatst dat ding; daarom nooit #top of main als er een
// laag open is, maar dan alleen die laag. Alleen mobiel, niet bij "minder beweging". Meerdere bladen tegelijk: alleen het
// eerste zet de pagina terug, het laatste haalt hem weer naar voren.

const IN = { duration: 400, easing: 'cubic-bezier(.32, .72, 0, 1)' };
const UIT = { duration: 240, easing: 'cubic-bezier(.32, .72, 0, 1)' };
const SCHAAL = 'scale(.95)';

type Doel = { el: HTMLElement; pseudo?: string };
let diepte = 0;
let lopend: { doelen: Doel[]; anims: Animation[] } | null = null;

function doelen(): Doel[] {
  const lagen = [...document.querySelectorAll<HTMLElement>('.am-laag:not(.is-sluitend, .is-weg)')].filter((l) => l.offsetParent || getComputedStyle(l).position === 'fixed');
  if (lagen.length) return [{ el: lagen[lagen.length - 1] }];
  const top = document.getElementById('top');
  const main = document.getElementById('inhoud');
  const kop = top?.querySelector<HTMLElement>(':scope > header');
  return [main && { el: main }, kop && { el: kop }, top && { el: top, pseudo: '::before' }].filter((d): d is Doel => !!d);
}

/** Zet de pagina achteruit; geeft de functie die hem weer naar voren haalt. */
export function achteruit(): () => void {
  if (!window.matchMedia('(max-width: 767.98px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  diepte++;
  if (diepte === 1) {
    const ds = doelen();
    const midden = window.innerHeight / 2;
    document.documentElement.classList.add('sheet-achter');
    lopend = {
      doelen: ds,
      anims: ds.map(({ el, pseudo }) => {
        // Draaipunt: het midden van het scherm, in de eigen maat van het element (de pagina is langer dan het scherm)
        const oorsprong = `50% ${midden - el.getBoundingClientRect().top}px`;
        const nu = getComputedStyle(el, pseudo).transform;
        return el.animate(
          [
            { transform: nu === 'none' ? 'none' : nu, transformOrigin: oorsprong },
            { transform: SCHAAL, transformOrigin: oorsprong },
          ],
          { ...IN, fill: 'forwards', pseudoElement: pseudo },
        );
      }),
    };
  }
  let los = false;
  return () => {
    if (los) return;
    los = true;
    if (--diepte > 0 || !lopend) return;
    const { doelen: ds, anims } = lopend;
    lopend = null;
    anims.forEach((a, i) => {
      const { el, pseudo } = ds[i];
      const nu = getComputedStyle(el, pseudo);
      const terug = el.animate(
        [
          { transform: nu.transform, transformOrigin: nu.transformOrigin },
          { transform: 'none', transformOrigin: nu.transformOrigin },
        ],
        { ...UIT, pseudoElement: pseudo },
      );
      a.cancel();
      if (i === 0) terug.finished.finally(() => !lopend && document.documentElement.classList.remove('sheet-achter'));
    });
    if (!anims.length) document.documentElement.classList.remove('sheet-achter');
  };
}
