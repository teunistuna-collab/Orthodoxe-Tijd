import type { KeyboardEvent } from 'react';

// De gebedshoek van het Jezusgebed (#adem/bidden) met een kaars die je zelf aansteekt: de foto met de gedoofde kaars,
// de echte vlam uit de brandende foto (public/images/adem/vlam.webp, uitgeknipt met scripts/vlam-uitknippen.mjs) en een
// warme lichtlaag die vanuit de vlam over de hoek uitwaaiert. Eén foto, dus niets verschuift. Bij elk bezoek opnieuw uit.
// Alles in één SVG met dezelfde maten als de foto (941 × 1672), zodat vlam, licht en tikvlak precies op de kaars liggen.

const B = 941;
const H = 1672;
const LONT = { x: 135, y: 636 }; // onderkant van de vlam, net boven het lontje (gemeten in de foto's van 21-12-2026)

export default function KaarsHoek({ aan, steekAan }: { aan: boolean; steekAan: () => void }) {
  const toets = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      steekAan();
    }
  };
  return (
    <svg className={`am-bid-beeld am-kaarshoek${aan ? ' is-aan' : ''}`} viewBox={`0 0 ${B} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ ['--lont-x' as string]: `${LONT.x}px`, ['--lont-y' as string]: `${LONT.y}px` }}>
      <defs>
        {/* Het kaarslicht: helderder en warmer, het sterkst bij de vlam en zacht uitlopend over de hoek */}
        <filter id="kh-warm" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="2.1 0 0 0 .02  0 1.75 0 0 .01  0 0 1.25 0 0  0 0 0 1 0" />
        </filter>
        <radialGradient id="kh-val" cx={LONT.x} cy={LONT.y - 40} r="1050" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".85" />
          <stop offset=".55" stopColor="#fff" stopOpacity=".38" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="kh-licht" maskUnits="userSpaceOnUse" x="0" y="0" width={B} height={H}>
          <circle className="kh-lichtcirkel" cx={LONT.x} cy={LONT.y - 40} r="1050" fill="url(#kh-val)" />
        </mask>
        <radialGradient id="kh-gloed" cx={LONT.x} cy={LONT.y - 60} r="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd38a" stopOpacity=".55" />
          <stop offset=".45" stopColor="#ffb35c" stopOpacity=".18" />
          <stop offset="1" stopColor="#ff9a40" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kh-adem" cx={LONT.x} cy={LONT.y - 60} r="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffcf80" stopOpacity=".7" />
          <stop offset=".3" stopColor="#ffb45a" stopOpacity=".42" />
          <stop offset=".65" stopColor="#ff9a40" stopOpacity=".14" />
          <stop offset="1" stopColor="#ff9a40" stopOpacity="0" />
        </radialGradient>
      </defs>
      <image href="/images/adem/gebedshoek-gedoofd-941.webp" width={B} height={H} />
      {/* Het licht van de kaars: dezelfde foto, belicht, alleen zichtbaar rond de vlam */}
      <g className="kh-licht" mask="url(#kh-licht)">
        <image href="/images/adem/gebedshoek-gedoofd-941.webp" width={B} height={H} filter="url(#kh-warm)" />
      </g>
      {/* Ademt mee met de ademhulp (AdemMobiel.tsx) */}
      <circle className="kh-adem" cx={LONT.x} cy={LONT.y - 60} r="190" fill="url(#kh-adem)" />
      <circle className="kh-gloed" cx={LONT.x} cy={LONT.y - 60} r="190" fill="url(#kh-gloed)" />
      <circle className="kh-vonk" cx={LONT.x} cy={LONT.y - 4} r="9" fill="#ffe2a6" />
      <image className="kh-vlam" href="/images/adem/vlam.webp" x={LONT.x - 50} y={LONT.y - 190} width="100" height="200" />
      {/* Tikvlak over de kaars */}
      <rect
        className="kh-tik"
        x={LONT.x - 85}
        y={LONT.y - 200}
        width="170"
        height="430"
        fill="transparent"
        role="button"
        tabIndex={aan ? -1 : 0}
        aria-label={aan ? 'De kaars brandt' : 'Steek de kaars aan'}
        aria-pressed={aan}
        onClick={steekAan}
        onKeyDown={toets}
      />
    </svg>
  );
}
