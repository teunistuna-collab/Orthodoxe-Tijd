import type { CSSProperties, MouseEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// De knoppenset (knoppen.css). De gewone knop, tekstlink en onderwerpknop zijn alleen een klasse (.k-knop, .k-link,
// .k-onderwerp); hier staan de twee soorten met een vaste opbouw: de bladwijzer en het slotkader.

type Klik = (e: MouseEvent<HTMLAnchorElement>) => void;
export type BladDoel = { href: string; titel?: string; label?: string; onClick?: Klik };

/** De delen van een gebed als knopen van een gebedssnoer, het huidige deel groter */
function Snoer({ nr, aantal }: { nr: number; aantal: number }) {
  return (
    <span className="k-snoer" role="img" style={{ '--k-aantal': aantal } as CSSProperties} aria-label={`Deel ${nr} van ${aantal}`}>
      {Array.from({ length: aantal }, (_, i) => <i key={i} className={i + 1 === nr ? 'is-nu' : undefined} />)}
    </span>
  );
}

/** Amen: het slotkader */
export function Slotkader({ href, onClick }: { href: string; onClick?: Klik }) {
  return (
    <a className="k-slot" href={href} onClick={onClick}>
      {/* Klein kruisje in een medaillon op de bovenlijn */}
      <svg viewBox="0 0 20 20" fill="#5c1d14" stroke="#e8b54f" aria-hidden="true">
        <circle cx="10" cy="10" r="9.3" />
        <path d="M10 4.5v11M6.5 8.3h7" strokeWidth="1.8" />
      </svg>
      Amen
    </a>
  );
}

/** Verder en terug in een tekst. `deel` geeft de knopenrij; `amen` komt op het laatste deel in de plaats van Hierna. */
export function Bladwijzer({ label, vorige, volgende, deel, amen, className = '' }: { label: string; vorige?: BladDoel | null; volgende?: BladDoel | null; deel?: { nr: number; aantal: number }; amen?: { href: string; onClick?: Klik }; className?: string }) {
  return (
    <nav className={`k-blad${deel || amen ? ' is-stap' : ''} ${className}`} aria-label={label}>
      {vorige && (
        <a className="k-terug" href={vorige.href} onClick={vorige.onClick} aria-label={vorige.titel ? `Vorige: ${vorige.titel}` : 'Vorige'}>
          <ChevronLeft aria-hidden="true" />
        </a>
      )}
      {deel && <Snoer {...deel} />}
      {amen ? (
        <Slotkader {...amen} />
      ) : (
        volgende && (
          <a className="k-verder" href={volgende.href} onClick={volgende.onClick}>
            <span>
              {volgende.titel && <small>{volgende.label ?? 'Hierna'}</small>}
              <b>{volgende.titel ?? 'Verder'}</b>
            </span>
            <ChevronRight aria-hidden="true" />
          </a>
        )
      )}
    </nav>
  );
}
