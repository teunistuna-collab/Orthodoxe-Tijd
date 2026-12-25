import { rustig, SLUITDUUR } from './sluiten';

// De kaart wordt de pagina (25-12-2026): tik je op een kaart met een icoon (de grote feesten, zoekresultaten), dan groeit de
// kaart uit tot de pagina van het feest en schuift het icoon door naar zijn plek bovenaan. Terug gaat dezelfde weg, naar de
// kaart in de lijst. Zonder kaart (een rij zonder beeld, een rechtstreekse link) of bij "minder beweging" schuift de laag
// zoals altijd van rechts binnen (index.css, laag-heen).

type Vlak = { b: number; h: number; x0: number; y0: number };

/** Transform en clip-path waarmee een heel beeld (op `vlak`) precies op de uitsnede van `img` (object-fit: cover) ligt. */
export function uitsnede(img: HTMLImageElement, { b, h, x0, y0 }: Vlak) {
  const k = img.getBoundingClientRect();
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((p) => parseFloat(p) / 100);
  const f = Math.max(k.width / b, k.height / h);
  const dx = (k.width - b * f) * px;
  const dy = (k.height - h * f) * py;
  return {
    transform: `translate(${k.left + dx - x0}px, ${k.top + dy - y0}px) scale(${f})`,
    clipPath: `inset(${-dy / f}px ${(b * f + dx - k.width) / f}px ${(h * f + dy - k.height) / f}px ${-dx / f}px)`,
  };
}

const ZACHT = 'cubic-bezier(.22, 1, .36, 1)';
const DUUR = 440;
let gekozen: { id: string; kaart: HTMLElement; op: number } | null = null;

/** Bij de klik op een kaart: onthoud welke, zodat de pagina eruit kan groeien. */
export const kiesKaart = (id: string, kaart: HTMLElement) => {
  gekozen = { id, kaart, op: performance.now() };
};

/** In een useLayoutEffect van de laag die opengaat; `vak` is het vak bovenaan met het icoon. Geeft het opruimen terug. */
export function kaartOvergang(id: string, vak: HTMLElement) {
  const laag = vak.closest<HTMLElement>('.am-laag');
  const doel = vak.querySelector('img');
  const kaart = gekozen?.id === id && performance.now() - gekozen.op < 800 ? gekozen.kaart : null;
  const bron = kaart?.querySelector('img');
  if (!laag || !doel || !kaart || !bron?.naturalWidth || rustig() || !window.matchMedia('(max-width: 767.98px)').matches) return;

  let vlieger: HTMLImageElement | null = null;
  let lopend: Animation[] = [];
  const ruimOp = () => {
    lopend.forEach((a) => a.cancel());
    lopend = [];
    vlieger?.remove();
    vlieger = null;
    vak.style.visibility = '';
  };
  // Een los beeld boven de laag (onder de onderbalk) gaat van de ene uitsnede naar de andere
  const vlieg = () => {
    const r = doel.getBoundingClientRect();
    const vlak = { b: r.width, h: (r.width * bron.naturalHeight) / bron.naturalWidth, x0: 0, y0: 0 };
    vlieger = new Image();
    vlieger.src = bron.currentSrc || bron.src;
    vlieger.alt = '';
    vlieger.style.cssText = `position:fixed;left:0;top:0;width:${vlak.b}px;height:${vlak.h}px;max-width:none;transform-origin:0 0;z-index:86;pointer-events:none`;
    document.body.append(vlieger);
    vak.style.visibility = 'hidden';
    return vlak;
  };
  const kaartVorm = () => {
    const l = laag.getBoundingClientRect();
    const k = kaart.getBoundingClientRect();
    return `inset(${k.top - l.top}px ${l.right - k.right}px ${l.bottom - k.bottom}px ${k.left - l.left}px round 6px)`;
  };
  const inhoud = [...laag.children].filter((e) => e !== vak);

  laag.style.animation = 'none';
  const vlak = vlieg();
  const heen = { duration: DUUR, easing: ZACHT };
  lopend = [
    laag.animate([{ clipPath: kaartVorm() }, { clipPath: 'inset(0px round 0px)' }], heen),
    laag.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }), // de tekst van de kaart lost op
    ...inhoud.map((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 100, fill: 'backwards' })),
    vlieger!.animate([uitsnede(bron, vlak), uitsnede(doel, vlak)], { ...heen, fill: 'forwards' }),
  ];
  lopend.at(-1)!.finished.then(ruimOp, () => {});

  // Terug (MobielLaag.tsx): staat de kaart nog in beeld en het icoon ook, dan krimpt de pagina ernaartoe
  const sluit = () => {
    const k = kaart.getBoundingClientRect();
    const l = laag.getBoundingClientRect();
    ruimOp();
    laag.style.removeProperty('transform');
    laag.style.removeProperty('opacity');
    if (!kaart.isConnected || k.bottom < 40 || k.top > l.bottom - 40 || vak.getBoundingClientRect().bottom < 80) return; // schuift naar rechts weg
    laag.style.animation = 'none';
    const vlak = vlieg();
    const terug: KeyframeAnimationOptions = { duration: SLUITDUUR, easing: 'cubic-bezier(.32, .72, 0, 1)', fill: 'forwards' };
    lopend = [
      laag.animate([{ clipPath: 'inset(0px round 0px)' }, { clipPath: kaartVorm() }], terug),
      laag.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { ...terug, easing: 'linear' }),
      ...inhoud.map((e) => e.animate([{ opacity: 0 }], { ...terug, duration: 120 })),
      vlieger!.animate([uitsnede(doel, vlak), uitsnede(bron, vlak)], terug),
    ];
    // Aanraken breekt het sluiten af (MobielLaag.tsx, grijp): de pagina staat er weer
    laag.addEventListener('pointerdown', ruimOp, { once: true });
  };
  laag.addEventListener('laag-sluit', sluit);
  return () => {
    ruimOp();
    laag.style.removeProperty('animation');
    laag.removeEventListener('laag-sluit', sluit);
    laag.removeEventListener('pointerdown', ruimOp);
  };
}
