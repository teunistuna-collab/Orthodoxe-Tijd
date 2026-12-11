import { useSyncExternalStore } from 'react';
import { ChevronRight } from 'lucide-react';
import { GROEPEN, LITURGIE_BRON, LITURGIE_DIENST_INDELING, LITURGIE_INLEIDING, STAPPEN, WAAR_IN_DE_KERK, stapVan } from '../lib/liturgie';
import { volgendeVan } from '../lib/navigatie';
import { Kop, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import { SIERKRUIS } from './symbolen';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import './etmaal-mobiel.css';

// Goddelijke Liturgie (#liturgie; spec docs/superpowers/specs/2026-12-11-liturgie-design.md): overzicht met de tien
// stappen in drie groepen, per stap een leeslaag (#liturgie/lees/<id>) met "Volgende". Tekst letterlijk uit
// lib/liturgie.ts. Banner aangeleverd op 11-12-2026.
// Het aangeleverde beeld (11-12-2026) volledig: de banner volgt de verhouding van het beeld (etmaal-mobiel.css .lm-banner);
// het gordijn achter de koninklijke deuren ligt onder de titel
// Beeld bovenaan een stap (11-12-2026): uitsneden uit het aangeleverde beeld en het Laatste Avondmaal; de andere stappen
// houden het sierkruis tot hun beelden zijn aangeleverd
const STAP_BEELD: Partial<Record<string, string>> = {
  oorsprong: '/images/feesten/laatste-avondmaal-banner.webp',
  proskomidie: '/images/liturgie/stap-proskomidie.webp',
  'grote-intocht': '/images/liturgie/stap-grote-intocht.webp',
  communie: '/images/liturgie/stap-communie.webp',
};
const BANNER = { src: '/images/liturgie/banner-800.webp', srcSet: '/images/liturgie/banner-800.webp 800w, /images/liturgie/banner-1672.webp 1672w' };
// Huisstijl (zoals Week, Etmaal, Jaar): op het overzicht alleen rijen; de inleiding en de indeling van de dienst lees je
// in een eigen laag
const INLEIDING: PopupInhoud = { title: 'Inleiding', paragraphs: [...LITURGIE_INLEIDING, LITURGIE_DIENST_INDELING] };
// Volgorde voor "Volgende": eerst de kerk, dan de stappen; na stap 10 door naar Communie en biecht
const VOLGORDE = [{ key: 'inleiding', titel: INLEIDING.title }, { key: 'kerk', titel: WAAR_IN_DE_KERK.title }, ...STAPPEN.map((s) => ({ key: s.id, titel: s.titel }))];

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useLees = () => useSyncExternalStore(volgHash, () => decodeURIComponent(window.location.hash).match(/^#liturgie\/lees\/(.+)$/)?.[1] ?? '');

const Rij = ({ href, titel }: { href: string; titel: string }) => (
  <li>
    <a href={href}>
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
          <img src={BANNER.src} srcSet={BANNER.srcSet} sizes="100vw" alt="" width={1672} height={941} decoding="async" />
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
            <Rij href={`#liturgie/lees/${STAPPEN[0].id}`} titel={`${STAPPEN[0].nr}. ${STAPPEN[0].titel}`} />
          </ul>
          {GROEPEN.map((g) => (
            <section key={g.titel} aria-label={g.titel}>
              <h2 className="am-label em-kop">{g.titel}</h2>
              <ol className="em-lijst cy-lijst">
                {g.stappen.map((s) => <Rij key={s} href={`#liturgie/lees/${s}`} titel={`${stapVan(s)?.nr}. ${stapVan(s)?.titel}`} />)}
              </ol>
            </section>
          ))}
          <div className="lm-bron">{LITURGIE_BRON.map((p, i) => <p key={i}>{p}</p>)}</div>
        </div>
      </section>
      {inhoud && (
        <LeesWeergave key={id} slim className="em-laag em-lees lm-lees" titel={inhoud.title} ondertitel={inhoud.eyebrow} terug="#liturgie" deelPad={`liturgie/lees/${id}`}
          // Na stap 10: verder naar Communie en biecht, of de dienst opnieuw vanaf het begin
          volgende={id === 'communie' ? [{ href: '#communie', titel: 'Communie en biecht' }, { href: '#liturgie/lees/inleiding', titel: 'Inleiding', label: 'Opnieuw vanaf het begin' }] : volgendeVan(VOLGORDE, id, 'liturgie')}
          boven={STAP_BEELD[id] ? <img className="lm-stap-beeld" src={STAP_BEELD[id]} alt="" decoding="async" /> : <span className="em-ornament">{SIERKRUIS}</span>}>
          <PopupTekst inhoud={inhoud} />
        </LeesWeergave>
      )}
    </>
  );
}
