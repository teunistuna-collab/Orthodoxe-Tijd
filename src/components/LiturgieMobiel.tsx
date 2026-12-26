import { hashNu } from '../lib/adres';
import { useSyncExternalStore } from 'react';
import { ChevronRight } from 'lucide-react';
import { GROEPEN, LITURGIE_DIENST_INDELING, LITURGIE_INLEIDING, STAPPEN, WAAR_IN_DE_KERK, stapVan } from '../lib/liturgie';
import { communieTitel } from '../lib/communie';
import { volgendeVan, vorigeVan } from '../lib/navigatie';
import { Kop, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import './etmaal-mobiel.css';

// Goddelijke Liturgie (#liturgie; spec docs/superpowers/specs/2026-12-11-liturgie-design.md): overzicht met de tien
// stappen in drie groepen, per stap een leeslaag (#liturgie/lees/<id>) met "Volgende". Tekst letterlijk uit
// lib/liturgie.ts. Banner aangeleverd op 11-12-2026.
// Het aangeleverde beeld (11-12-2026) volledig: de banner volgt de verhouding van het beeld (etmaal-mobiel.css .lm-banner);
// het gordijn achter de koninklijke deuren ligt onder de titel
// Banner bovenaan elk hoofdstuk (aangeleverd 11-12-2026, public/images/liturgie/stappen/<id>.webp); stap 1 het Laatste
// Avondmaal
const stapBeeld = (id: string) => (id === 'oorsprong' ? '/images/feesten/laatste-avondmaal-banner.webp' : `/images/liturgie/stappen/${id}.webp`);
const BANNER = { src: '/images/banners/liturgie.webp', srcSet: undefined }; // aangeleverd 16-12-2026, 1170 × 960
// Huisstijl (zoals Week, Etmaal, Jaar): op het overzicht alleen rijen; de inleiding en de indeling van de dienst lees je
// in een eigen laag
const INLEIDING: PopupInhoud = { title: 'Inleiding', paragraphs: [...LITURGIE_INLEIDING, LITURGIE_DIENST_INDELING] };
// Volgorde voor "Volgende": eerst de kerk, dan de stappen; na stap 10 door naar Communie en biecht
const VOLGORDE = [{ key: 'inleiding', titel: INLEIDING.title }, { key: 'kerk', titel: WAAR_IN_DE_KERK.title }, ...STAPPEN.map((s) => ({ key: s.id, titel: s.titel }))];

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useLees = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#liturgie\/lees\/(.+)$/)?.[1] ?? '');

const Rij = ({ href, titel, nr }: { href: string; titel: string; nr?: number }) => (
  <li>
    <a href={href}>
      {nr && <span className="lm-nr">{nr}</span>}
      <span className="cy-tekst"><b>{titel}</b></span>
      <ChevronRight className="am-pijl" aria-hidden="true" />
    </a>
  </li>
);

export default function LiturgieMobiel() {
  const id = useLees();
  const inhoud = id === 'inleiding' ? INLEIDING : id === 'kerk' ? WAAR_IN_DE_KERK : stapVan(id)?.inhoud;
  return (
    <>
      <section id="liturgie" className="am em lm">
        <div className="em-banner lm-banner">
          <img src={BANNER.src} srcSet={BANNER.srcSet} alt="" width={1170} height={960} decoding="async" />
          <Kop terug="#cycli" merk slim />
          <div className="em-banner-tekst">
            <h1 className="em-titel">Goddelijke Liturgie</h1>
            <p className="am-onder">Wat er gebeurt en wat het betekent</p>
            <Sierlijn />
          </div>
        </div>
        <div className="em-papier">
          <h2 className="am-label em-kop">Vooraf</h2>
          <ul className="em-lijst cy-lijst">
            <Rij href="#liturgie/lees/inleiding" titel={INLEIDING.title} />
            <Rij href="#liturgie/lees/kerk" titel={WAAR_IN_DE_KERK.title} />
          </ul>
          {/* De tien stappen als één weg: een gouden lijn van de oorsprong tot de communie (26-12-2026) */}
          <div className="lm-weg">
          <ol className="em-lijst cy-lijst">
            <Rij href={`#liturgie/lees/${STAPPEN[0].id}`} titel={STAPPEN[0].titel} nr={STAPPEN[0].nr} />
          </ol>
          {GROEPEN.map((g) => (
            <section key={g.titel} aria-label={g.titel}>
              <h2 className="am-label em-kop">{g.titel}</h2>
              <ol className="em-lijst cy-lijst">
                {g.stappen.map((s) => <Rij key={s} href={`#liturgie/lees/${s}`} titel={stapVan(s)?.titel ?? ''} nr={stapVan(s)?.nr} />)}
              </ol>
            </section>
          ))}
          </div>
        </div>
      </section>
      {inhoud && (
        <LeesWeergave key={id} slim className="em-laag em-lees lm-lees" titel={inhoud.title} ondertitel={inhoud.eyebrow} terug="#liturgie" deelPad={`liturgie/lees/${id}`}
          // Na stap 10: verder naar Communie en biecht, of de dienst opnieuw vanaf het begin
          volgende={id === 'communie' ? [{ href: '#communie', titel: communieTitel() }, { href: '#liturgie/lees/inleiding', titel: 'Inleiding', label: 'Opnieuw vanaf het begin' }] : volgendeVan(VOLGORDE, id, 'liturgie')}
          vorige={vorigeVan(VOLGORDE, id, 'liturgie')}
          boven={<img className="lm-stap-beeld" src={stapBeeld(id)} alt="" width={960} height={400} decoding="async" />}>
          <PopupTekst inhoud={inhoud} />
        </LeesWeergave>
      )}
    </>
  );
}
