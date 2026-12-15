import type { KeyboardEvent } from 'react';

// De gebedshoek achter het pijlgebed (#vandaag/pijlgebed) met kaarsen die je zelf aansteekt. Twee foto's van dezelfde
// hoek: gedoofd (basis) en brandend (pijlgebed-hoek.webp). Eerst gaan de vlammen één voor één aan, van het midden naar
// buiten (alleen het stukje brandende foto rond elke vlam, zacht uitlopend), daarna vloeit het warme licht van de hele
// brandende foto over de hoek. Bij elk bezoek opnieuw uit. Eén SVG met de maten van de gedoofde foto (941 × 1536; nieuwe foto's 15-12-2026).

const B = 941;
const H = 1536;
// Vlammen in de brandende foto (op 941 × 1536): midden x, boven- en onderkant; gemeten op de helderste pixels
const VLAMMEN: [number, number, number][] = [
  [471, 92, 120], [180, 892, 929], [733, 888, 925], [257, 965, 999], [652, 967, 1002], [765, 1009, 1042],
  [290, 1028, 1059], [219, 1049, 1088], [694, 1062, 1098], [472, 1147, 1183],
];
// Volgorde van aansteken: vanaf het midden naar buiten
const VOLGORDE = VLAMMEN.map((v, i) => ({ i, d: Math.abs(v[0] - B / 2) }))
  .sort((a, b) => a.d - b.d)
  .reduce<number[]>((r, { i }, n) => ((r[i] = n), r), []);

export default function PijlgebedHoek({ aan, steekAan }: { aan: boolean; steekAan: () => void }) {
  const toets = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      steekAan();
    }
  };
  const tik = { role: 'button', tabIndex: aan ? -1 : 0, 'aria-label': aan ? 'De kaarsen branden' : 'Steek de kaarsen aan', 'aria-pressed': aan, onClick: steekAan, onKeyDown: toets, fill: 'transparent' } as const;
  return (
    <svg className={`vm2-hoek${aan ? ' is-aan' : ''}`} viewBox={`0 0 ${B} ${H}`} preserveAspectRatio="xMidYMin slice">
      <defs>
        <image id="pk-brandend" href="/images/vandaag/pijlgebed-hoek.webp" width={B} height={H} preserveAspectRatio="none" />
        <radialGradient id="pk-zacht">
          <stop offset=".35" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        {VLAMMEN.map(([x, boven, onder], i) => (
          <mask key={i} id={`pk-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={B} height={H}>
            <ellipse cx={x} cy={(boven + onder) / 2} rx="24" ry={(onder - boven) / 2 + 22} fill="url(#pk-zacht)" />
          </mask>
        ))}
      </defs>
      <image href="/images/vandaag/pijlgebed-hoek-gedoofd.webp" width={B} height={H} />
      {VLAMMEN.map(([x, , onder], i) => (
        <g key={i} className="pk-vlam" style={{ transformOrigin: `${x}px ${onder}px`, animationDelay: `${VOLGORDE[i] * 0.09}s` }}>
          <use href="#pk-brandend" mask={`url(#pk-m${i})`} />
        </g>
      ))}
      <use className="pk-licht" href="#pk-brandend" />
      {/* Tikvlakken over de twee groepen kaarsen */}
      <rect x="120" y="860" width="240" height="380" {...tik} />
      <rect x="600" y="860" width="220" height="380" {...tik} aria-hidden="true" tabIndex={-1} />
    </svg>
  );
}
