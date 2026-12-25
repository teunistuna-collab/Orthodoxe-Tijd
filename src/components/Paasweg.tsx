import { daysBetween } from '../lib/kalender';
import type { Paascyclus, StapKey } from '../lib/paascyclus';
import './paasweg.css';

// De weg naar Pascha (25-12-2026): de tien perioden als panelen van een iconenwand, met bij elke periode een waskaars. Is een
// periode begonnen of voorbij, dan brandt de kaars en is de icoon verlicht; wat nog komt, ligt in de schemer. Buiten de
// cyclus is er geen voortgang: alle iconen helder, geen kaars brandt.
type Stap = Paascyclus['stappen'][number];

// Verkleinde iconen (public/images/feesten/paneel, 240 breed) met hun hoogte. Uit de aangeleverde iconen, behalve (Wikimedia
// Commons, publiek domein, met de gebruiker gekozen):
// - tollenaar: "Pharisee and the Publican.png", Venediktos Emporios, 1600–1628, Grieks Instituut Venetië;
// - lazarus: "Lazarus, Russian icon.jpg", school van Novgorod, ca. 1497, Russisch Museum Sint-Petersburg.
const ICOON: Record<Exclude<StapKey, 'pascha'>, [string, number]> = {
  voorbereiding: ['tollenaar', 297],
  'grote-vasten': ['orthodoxie', 300],
  lazarus: ['lazarus', 302],
  palmzondag: ['palmzondag', 321],
  'goede-week': ['graflegging', 314],
  'lichte-week': ['levenschenkende-bron', 293],
  paastijd: ['thomas', 357],
  hemelvaart: ['hemelvaart', 291],
  pinksteren: ['pinksteren', 307],
};

/** De kleurverlopen van de kaarsen; één keer op de pagina */
export function KaarsVerf() {
  return (
    <svg className="pw-verf" width={0} height={0} aria-hidden="true">
      <defs>
        <linearGradient id="pw-was"><stop offset="0" stopColor="#9a6a24" /><stop offset=".3" stopColor="#f0cd80" /><stop offset=".55" stopColor="#dcae58" /><stop offset="1" stopColor="#6f4513" /></linearGradient>
        <linearGradient id="pw-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffdf8a" stopOpacity=".95" /><stop offset=".35" stopColor="#ffb84a" stopOpacity="0" /></linearGradient>
        <linearGradient id="pw-messing"><stop offset="0" stopColor="#5f3c10" /><stop offset=".35" stopColor="#e8c06a" /><stop offset="1" stopColor="#6a4312" /></linearGradient>
        <radialGradient id="pw-vlam" cx=".5" cy=".68" r=".6"><stop offset="0" stopColor="#fffbe6" /><stop offset=".45" stopColor="#ffe08a" /><stop offset=".85" stopColor="#ff9d2e" /><stop offset="1" stopColor="#e0661a" stopOpacity=".7" /></radialGradient>
        <radialGradient id="pw-gloed"><stop offset="0" stopColor="#ffc861" stopOpacity=".5" /><stop offset=".4" stopColor="#ff9f32" stopOpacity=".18" /><stop offset="1" stopColor="#ff8a1e" stopOpacity="0" /></radialGradient>
      </defs>
    </svg>
  );
}

function Kaars({ aan }: { aan: boolean }) {
  return (
    <svg className="pw-kaars" viewBox="0 0 24 88" width={24} height={88} aria-hidden="true">
      <ellipse cx="12" cy="84" rx="11" ry="3" fill="#1a0b03" opacity=".45" />
      <path d="M9.2 32.5Q12 31.2 14.8 32.5V79H9.2Z" fill="url(#pw-was)" />
      <path d="M4 78Q12 81 20 78L18 83Q12 85.5 6 83Z" fill="url(#pw-messing)" />
      <ellipse cx="12" cy="78" rx="8" ry="1.8" fill="#8a5c1e" />
      <path d="M12 32.4V27.5" stroke="#2a1408" strokeWidth="1.1" strokeLinecap="round" />
      {aan && (
        <>
          <circle cx="12" cy="22" r="34" fill="url(#pw-gloed)" />
          <path d="M9.2 32.5Q12 31.2 14.8 32.5V79H9.2Z" fill="url(#pw-warm)" />
          <path className="pw-vlam" d="M12 9C13.2 15 16.2 18.5 16.2 23.5C16.2 27.2 14.3 29.5 12 29.5S7.8 27.2 7.8 23.5C7.8 18.5 10.8 15 12 9Z" fill="url(#pw-vlam)" />
        </>
      )}
    </svg>
  );
}

/** Eén periode; Pascha zelf groot in het midden, tussen twee kaarsen */
export function PaaswegStap({ stap, bereik, vandaag, cyclus }: { stap: Stap; bereik: string; vandaag: Date; cyclus: Paascyclus }) {
  const nu = stap.key === cyclus.huidige;
  const aan = cyclus.huidige !== null && stap.van.getTime() <= vandaag.getTime();
  const duur = daysBetween(stap.van, stap.tot) + 1;
  const tekst = (
    <span className="pw-tekst">
      {nu && <span className="pw-nu">{duur > 1 ? `Nu · dag ${daysBetween(stap.van, vandaag) + 1} van ${duur}` : 'Vandaag'}</span>}
      <b>{stap.label}</b>
      <span>{bereik}</span>
      <span>{stap.short}</span>
    </span>
  );
  const klas = `${nu ? ' is-nu' : ''}${cyclus.huidige && !aan ? ' is-later' : ''}`;
  if (stap.key === 'pascha')
    return (
      <li>
        <a className={`pw-stap is-pascha${klas}`} href="#pascha/pascha" aria-current={nu ? 'date' : undefined}>
          <span className="pw-rij">
            <Kaars aan={aan} />
            <span className="pw-paneel"><img src="/images/feesten/pascha.webp" alt="" width={569} height={800} decoding="async" /></span>
            <Kaars aan={aan} />
          </span>
          {tekst}
        </a>
      </li>
    );
  const [beeld, hoogte] = ICOON[stap.key];
  return (
    <li>
      <a className={`pw-stap${klas}`} href={`#pascha/${stap.key}`} aria-current={nu ? 'date' : undefined}>
        <span className="pw-paneel"><img src={`/images/feesten/paneel/${beeld}.webp`} alt="" width={240} height={hoogte} decoding="async" /></span>
        {tekst}
        <Kaars aan={aan} />
      </a>
    </li>
  );
}
