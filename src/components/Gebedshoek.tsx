import { useEffect, useRef, type ReactNode } from 'react';
import { bladerKlik, useBladerIn, useVeegBlader } from '../lib/bladeren';
import { amenNaar, sluitNaar, useStartVan } from '../lib/bidstap';
import { useLeesvoorkeur, vergroot, verklein } from '../lib/leesvoorkeur';
import { useSchermAan } from '../lib/schermAan';
import { Bladwijzer } from './Knoppen';
import { Laag } from './MobielLaag';
import './gebedsweg.css';
import './gedachtenis.css';

// Het gedeelde gebedsscherm (Gedachtenis, Communie en biecht): de gebedshoek van de gebruiker als achtergrond, op stap 1
// de kaarsen aansteken, per stap de bladwijzer (Knoppen.tsx), A−/A+, × en op de laatste stap Amen. Zoals Bid kort: vegen of Hierna
// bladert (lib/bladeren.ts), × en Amen vervagen (lib/bidstap.ts).

/** Het tekstvlak van een gebedsstap, per stap nieuw (key): alleen de tekst schuift in, de laag met het beeld blijft staan.
 *  Een nieuwe laag per stap liet het beeld bij Verder stuiteren (10-12-2026). Vegen bladert naar `vorige` of `volgende`. */
export function BidVlak({ vorige, volgende, children }: { vorige?: string; volgende?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const r = useBladerIn(ref);
  const veeg = useVeegBlader(ref, vorige, volgende);
  // Na bladeren de focus op de kop van de nieuwe stap, zodat een schermlezer hem meldt (de laag zelf doet dat alleen bij openen)
  useEffect(() => {
    if (r) ref.current?.querySelector<HTMLElement>('h1[tabindex="-1"]')?.focus({ preventScroll: true });
  }, [r]);
  return (
    <div ref={ref} className="gw-vlak" {...veeg}>
      {children}
    </div>
  );
}

export function Gebedshoek({ context, label, stappen, titels, stap, stapAdres, terug, terugLabel, kaars, steekAan, beeld }: {
  context: string;
  label: string;
  stappen: ReactNode[];
  /** De naam van elke stap, voor de bladwijzer */
  titels: string[];
  stap: number;
  stapAdres: (n: number) => string;
  terug: string;
  terugLabel: string;
  kaars: boolean;
  steekAan: () => void;
  /** Eigen achtergrond in plaats van de gebedshoek: 'biecht' is de lezenaar zonder kaarsen (communie.css), 'plank' de
   *  iconenplank met twee kaarsen van Gedachtenis (gedachtenis.css, 20-12-2026) */
  beeld?: 'biecht' | 'plank';
}) {
  useSchermAan(true);
  useStartVan(terug, stap === 1);
  const lees = useLeesvoorkeur();
  const aantal = stappen.length;
  const laatste = stap === aantal;
  const sluit = sluitNaar(terug);
  return (
    <Laag className={`gw gw-bid is-kort gd-bid${beeld ? ` is-${beeld}` : ''}${beeld !== 'biecht' && kaars ? ' is-aan' : ''}`} label={`${label}, ${stap} van ${aantal}`}>
      <div className="am-kop">
        <a className="am-terug" href={terug} onClick={sluit} aria-label={terugLabel}>
          ×
        </a>
        <span className="gw-context">{context}</span>
        {/* Tekstgrootte zoals bij Bid kort (de leesvoorkeur, --lees-schaal) */}
        <div className="gw-bediening" role="group" aria-label="Leesweergave">
          <button type="button" className="gw-nachtknop gw-aa" onClick={verklein} disabled={lees.min} aria-label="Tekst verkleinen" title="Tekst verkleinen">
            A<sup>−</sup>
          </button>
          <button type="button" className="gw-nachtknop gw-aa" onClick={vergroot} disabled={lees.max} aria-label="Tekst vergroten" title="Tekst vergroten">
            A<sup>+</sup>
          </button>
        </div>
      </div>
      <BidVlak key={stap} vorige={stap > 1 ? stapAdres(stap - 1) : undefined} volgende={laatste ? undefined : stapAdres(stap + 1)}>
        {stappen[stap - 1]}
      </BidVlak>
      {/* Op het begin: de kaarsen in de gebedshoek aansteken (bij elk gebed opnieuw uit) */}
      {stap === 1 && !kaars && beeld !== 'biecht' && (
        <button type="button" className="k-knop is-midden gd-steekaan" onClick={steekAan}>
          Steek de kaarsen aan
        </button>
      )}
      <Bladwijzer
        label="Bladeren door het gebed"
        deel={{ nr: stap, aantal }}
        vorige={stap > 1 ? { href: stapAdres(stap - 1), titel: titels[stap - 2], onClick: bladerKlik('vorige') } : null}
        volgende={laatste ? null : { href: stapAdres(stap + 1), titel: titels[stap], onClick: bladerKlik('volgende') }}
        amen={laatste ? { href: terug, onClick: amenNaar(terug) } : undefined}
      />
    </Laag>
  );
}
