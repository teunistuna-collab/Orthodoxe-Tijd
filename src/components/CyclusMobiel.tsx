import type { MouseEventHandler, ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { dagInfo, type Mode } from '../lib/kalender';
import { vastenGroep } from '../lib/vasten';
import { SIERKRUIS } from './symbolen';
import { Sierlijn } from './MobielLaag';
import { NisLijst } from './Nis';
import './etmaal-mobiel.css';
import './geboorte-mobiel.css';

// Gedeelde onderdelen van de mobiele cycli (Geboorte, Pascha) en Vandaag: de aftelkaart (zoals het actuele gebedsuur op
// Etmaal), de informatieregels (vasten, plaats) en een lijstregel. Opmaak: geboorte-mobiel.css (.gm-…)
// en etmaal-mobiel.css (.em-nu).

/** Aftelling naar een feest, of op het feest en in de feesttijd de feestgroet. Eén component voor Vandaag, Geboorte en
 *  Pascha; de dagen komen uit de berekening van de cyclus zelf (lib/geboortecyclus.ts, lib/paascyclus.ts). */
export function AftelKaart({ label, dagen, onder, voet, groet, href, className = '' }: {
  label: string;
  dagen: number;
  onder: string;
  voet?: string;
  /** Feestgroet (regels) wanneer er niets meer af te tellen is */
  groet?: string[];
  href: string;
  className?: string;
}) {
  const feest = dagen <= 0 && !!groet?.length;
  // Kaartvorm (.m-kader, index.css): in de gouden lijst van nis.css, titel, cursieve onderregel, sierlijn en het label als onderstreepte
  // tekst onderaan.
  return (
    <a className={`m-kader nis gm-aftel${feest ? ' is-feest' : ''} ${className}`} href={href}>
      <NisLijst />
      {feest ? (
        <b className="m-kader-titel gm-groet">
          {groet!.map((r, i) => (
            <span key={i}>{r}</span>
          ))}
        </b>
      ) : (
        <>
          <b className="m-kader-titel">{dagen} {dagen === 1 ? 'dag' : 'dagen'}</b>
          <span className="m-kader-onder">{onder}</span>
          {voet && <span className="m-kader-onder">{voet}</span>}
        </>
      )}
      <Sierlijn />
      <span className="m-kader-pil">{label}</span>
    </a>
  );
}

/** Informatieregels: vasten en (optioneel) de plaats in de cyclus, voor één datum. */
export function InfoRegels({ datum, mode, plaats }: { datum: Date; mode: Mode; plaats?: string }) {
  const d = dagInfo(datum, mode);
  const groep = vastenGroep(d.vasten.niveau);
  return (
    <ul className="gm-info">
      <li>
        <span className="gm-info-teken" aria-hidden="true">{/* Hetzelfde vastenbeeld als op Vandaag (11-12-2026) */}<img className="vasten-beeld" src={`/images/vandaag/iconen/${groep ? 'wel-vasten' : 'geen-vasten'}.webp`} alt="" width={160} height={160} decoding="async" /></span>
        <span><b>Vasten</b><span>{d.vasten.label}</span></span>
      </li>
      {plaats && (
        <li>
          <span className="gm-info-teken" aria-hidden="true">{SIERKRUIS}</span>
          <span><b>Plaats in de cyclus</b><span>{plaats}</span></span>
        </li>
      )}
    </ul>
  );
}

/** Lijstregel zonder icoon: titel met de datum of uitleg eronder; `datum` zet een korte datum links (Pascha). */
export function Rij({ href, titel, onder, datum, nu, onClick }: { href: string; titel: string; onder: ReactNode; datum?: string; nu?: boolean; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <li>
      <a className={`gm-rij${nu ? ' is-nu' : ''}${datum ? ' met-datum' : ''}`} href={href} aria-current={nu ? 'true' : undefined} onClick={onClick}>
        {datum && <span className="gm-rij-datum">{datum}</span>}
        <span className="gm-rij-tekst">
          <b>{titel}</b>
          <span>{onder}</span>
        </span>
        <ChevronRight className="am-pijl" aria-hidden="true" />
      </a>
    </li>
  );
}
