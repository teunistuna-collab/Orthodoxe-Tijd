import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { useLeesvoorkeur, vergroot, verklein } from '../lib/leesvoorkeur';
import { useSchermAan } from '../lib/schermAan';
import { vorigeAdres } from '../lib/vorigAdres';
import { Laag } from './MobielLaag';
import './gebedsweg.css';
import './gedachtenis.css';

// Het gedeelde gebedsscherm (Gedachtenis, Communie en biecht): de gebedshoek van de gebruiker als achtergrond, op stap 1
// de kaarsen aansteken, per stap Verder met teller, A−/A+, × en op de laatste stap Amen. Zoals Bid kort.

// Gewone klik (geen nieuw tabblad): zelf afhandelen
const gewoneKlik = (e: MouseEvent<Element>) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault();
  return true;
};
/** Verder vervangt het adres, zodat het gebed één plek in de geschiedenis houdt */
export const verder = (e: MouseEvent<HTMLAnchorElement>) => {
  if (gewoneKlik(e)) window.location.replace(e.currentTarget.href);
};
// Kwam stap 1 van `terug`? Na Verder is het vorige adres de vorige stap, dus dat onthouden we hier
let vanTerug: string | null = null;
/** Sluiten: kwam je van `terug`, dan een echte stap terug (de terugknop van de telefoon opent het niet opnieuw); anders vervangen */
export const sluitNaar = (terug: string) => (e: MouseEvent<Element>) => {
  if (!gewoneKlik(e)) return;
  if (vorigeAdres() === terug || vanTerug === terug) window.history.back();
  else window.location.replace(terug);
};

export function Gebedshoek({ context, label, stappen, stap, stapAdres, terug, terugLabel, kaars, steekAan, beeld }: {
  context: string;
  label: string;
  stappen: ReactNode[];
  stap: number;
  stapAdres: (n: number) => string;
  terug: string;
  terugLabel: string;
  kaars: boolean;
  steekAan: () => void;
  /** Eigen achtergrond in plaats van de gebedshoek, zonder kaarsen: 'biecht' is de lezenaar (communie.css) */
  beeld?: 'biecht';
}) {
  useSchermAan(true);
  useEffect(() => {
    if (stap === 1) vanTerug = vorigeAdres() === terug ? terug : null;
  }, [stap, terug]);
  const lees = useLeesvoorkeur();
  const aantal = stappen.length;
  const laatste = stap === aantal;
  const sluit = sluitNaar(terug);
  return (
    <Laag className={`gw gw-bid is-kort gd-bid${beeld ? ` is-${beeld}` : kaars ? ' is-aan' : ''}`} label={`${label}, ${stap} van ${aantal}`}>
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
      <div className="gw-vlak">{stappen[stap - 1]}</div>
      <div className="gw-voet">
        {/* Op het begin: de kaarsen in de gebedshoek aansteken (bij elk gebed opnieuw uit) */}
        {stap === 1 && !kaars && !beeld && (
          <button type="button" className="gw-verder" onClick={steekAan}>
            Steek de kaarsen aan
          </button>
        )}
        {laatste ? (
          <a className="gw-verder" href={terug} onClick={sluit}>
            Amen
          </a>
        ) : (
          <a className="gw-verder" href={stapAdres(stap + 1)} onClick={verder}>
            Verder
          </a>
        )}
        <span className="gw-teller">
          {stap} van {aantal}
        </span>
      </div>
    </Laag>
  );
}
