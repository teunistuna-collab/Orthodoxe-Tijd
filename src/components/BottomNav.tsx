import { useSyncExternalStore, type ReactNode } from 'react';
import { hashNu } from '../lib/adres';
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

const volgAdres = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};

// Op mobiel staat er één pagina tegelijk in beeld; de actieve knop volgt die pagina.
export default function BottomNav({ pagina: actief }: { pagina: string }) {
  // Een gebedsuur bidden (#etmaal/<uur>/bid) hoort altijd bij Bidden, ook vanaf Vandaag; de achtergrond bij Ontdek
  const bidt = useSyncExternalStore(volgAdres, () => /^#etmaal\/[^/]+\/bid/.test(hashNu()));
  const groep = actief === 'etmaal' && bidt ? 'bidden' : groepVan(actief);
  const isAan = (id: string) =>
    id === actief || (id === 'bidden' && groep === 'bidden') || (id === 'cycli' && groep === 'ontdek') || (id === 'meer' && MEER.includes(actief));
  return (
    <nav className="bottom-nav" aria-label="Onderbalk">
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
