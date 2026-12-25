import type { CSSProperties, ReactNode } from 'react';
import { groepVan } from '../lib/navigatie';
import './bottom-nav.css';

// Onderbalk voor mobiel (max-width: 767px), met de vijf tabs van de app-mapping (docs/APP-MAPPING.md):
// Vandaag · Kalender · Bidden · Ontdek · Meer. Op desktop is hij verborgen via CSS en blijft de koptekst in gebruik.
// Bidden, Ontdek (#cycli) en Meer openen een overzicht (Bidden.tsx, Cycli.tsx, Meer.tsx); op dat overzicht en op de
// pagina's die je daar opent blijft die knop gemarkeerd. Adem en Etmaal horen bij beide: de knop volgt waar je vandaan kwam.

// Eigen iconen (25-12-2026) in de stijl van de gouden iconen op Vandaag: kapel, kalenderblad, olielamp, open boek en sleutel.
// Bij de actieve knop vult .nav-vlak zich met licht goud; .nav-lijn staat daar donker op (bottom-nav.css).
const ITEMS: Array<{ id: string; label: string; icoon: ReactNode }> = [
  {
    id: 'vandaag',
    label: 'Vandaag',
    icoon: (
      <>
        <path d="M14 2v4.5M12.2 3.8h3.6" />
        <path className="nav-vlak" d="M8.5 12.5C8.5 9.3 12 9 14 6.5c2 2.5 5.5 2.8 5.5 6z" />
        <path className="nav-vlak" d="M6.5 12.5h15V25h-15z" />
        <path className="nav-lijn" d="M8.5 12.5h11M11.5 25v-4.5a2.5 2.5 0 0 1 5 0V25" />
        <path d="M4 25h20" />
      </>
    ),
  },
  {
    id: 'kalender',
    label: 'Kalender',
    icoon: (
      <>
        <rect className="nav-vlak" x="4.5" y="5.5" width="19" height="19.5" rx="2.5" />
        <path d="M9.5 3v5M18.5 3v5" />
        <path className="nav-lijn" d="M5.5 10.5h17M14 13v9M11 16h6" />
      </>
    ),
  },
  {
    id: 'bidden',
    label: 'Bidden',
    icoon: (
      <>
        <path d="M14 2 6.5 14M14 2l7.5 12" />
        <path className="nav-vlak" d="M14 7.2c1.7 2.1 2.2 3 2.2 4.1a2.2 2.2 0 0 1-4.4 0c0-1.1.5-2 2.2-4.1z" />
        <path className="nav-vlak" d="M5.5 14.5h17c0 4.7-3.2 7-5.7 8h-5.6c-2.5-1-5.7-3.3-5.7-8z" />
        <path className="nav-lijn" d="M8.5 17.5h11" />
        <path d="M14 22.5V25M11.5 25.5h5" />
      </>
    ),
  },
  {
    id: 'cycli',
    label: 'Ontdek',
    icoon: (
      <>
        <path className="nav-vlak" d="M14 7.5C11.5 5.6 8 5 3.5 5.2v16.3c4.5-.2 8 .4 10.5 2.3 2.5-1.9 6-2.5 10.5-2.3V5.2C20 5 16.5 5.6 14 7.5z" />
        <path className="nav-lijn" d="M14 8.5v14M19.3 9.5V17M17 12h4.6M6.7 10c1.6 0 3.2.2 4.3.7M6.7 13.5c1.6 0 3.2.2 4.3.7M6.7 17c1.6 0 3.2.2 4.3.7" />
      </>
    ),
  },
  {
    id: 'meer',
    label: 'Meer',
    icoon: (
      <>
        <circle className="nav-vlak" cx="9" cy="9.5" r="5.8" />
        <path className="nav-lijn" d="M9 6.5v6M6.5 8.7h5" />
        <path d="M13.2 13.6 24 24.5M18.2 18.7l2.9-2.9M21.7 22.2l2.9-2.9" />
      </>
    ),
  },
];
// Meer: Boeken, instellingen en informatie; Feesten, Heiligen en Vasten horen bij Ontdek (lib/navigatie.ts)
const MEER = ['meer', 'boeken', 'woordenlijst', 'instellingen', 'bronnen'];

/** De gouden lijst met de boog; x=500 is het midden van de actieve tab. Breed genoeg om overal de balk te vullen. */
const LIJST = (
  <svg className="bottom-nav-lijst" viewBox="0 0 1000 60" aria-hidden="true">
    <defs>
      <linearGradient id="bn-goud" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="21"><stop offset="0" stopColor="#f6dc94" /><stop offset=".55" stopColor="#d9ab52" /><stop offset="1" stopColor="#9a6a24" /></linearGradient>
      <radialGradient id="bn-licht" gradientUnits="userSpaceOnUse" cx="500" cy="34" r="34"><stop offset="0" stopColor="#c17f30" /><stop offset=".55" stopColor="#7d4a1b" /><stop offset="1" stopColor="#4a2610" /></radialGradient>
      <linearGradient id="bn-uit" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="58"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <mask id="bn-masker" maskUnits="userSpaceOnUse" x="460" y="0" width="80" height="60"><rect x="460" y="0" width="80" height="60" fill="url(#bn-uit)" /></mask>
    </defs>
    <path d="M466 18.5C480 18.5 479 2.5 500 2.5S520 18.5 534 18.5C530 40 520 58 500 58S470 40 466 18.5Z" fill="url(#bn-licht)" mask="url(#bn-masker)" />
    <path d="M-300 20.5H465C483 20.5 481 4.5 500 4.5S517 20.5 535 20.5H1300" stroke="rgba(20,8,2,.6)" strokeWidth="3" />
    <path d="M-300 18.5H465C481 18.5 479 2.5 500 2.5S519 18.5 535 18.5H1300" stroke="url(#bn-goud)" strokeWidth="3" />
    <path d="M-300 22.5H466C484 22.5 482 6.5 500 6.5S516 22.5 534 22.5H1300" stroke="#a5382b" strokeWidth="1" />
  </svg>
);

// Op mobiel staat er één pagina tegelijk in beeld; de actieve knop volgt die pagina.
export default function BottomNav({ pagina: actief }: { pagina: string }) {
  const groep = groepVan(actief);
  const isAan = (id: string) =>
    id === actief || (id === 'bidden' && groep === 'bidden') || (id === 'cycli' && groep === 'ontdek') || (id === 'meer' && MEER.includes(actief));
  const tab = ITEMS.findIndex(({ id }) => isAan(id));
  return (
    <nav className="bottom-nav" aria-label="Onderbalk">
      {tab >= 0 && <i className="bottom-nav-nis" style={{ '--tab': tab } as CSSProperties} aria-hidden="true">{LIJST}</i>}
      <ul>
        {ITEMS.map(({ id, label, icoon }) => (
          <li key={id}>
            <a href={`#${id}`} className={isAan(id) ? 'is-actief' : undefined} aria-current={actief === id ? 'page' : isAan(id) ? 'true' : undefined}>
              <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">{icoon}</svg>
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
