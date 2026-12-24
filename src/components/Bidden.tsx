import Kaarsgloed from './Kaarsgloed';
import { hashNu } from '../lib/adres';
import { useSyncExternalStore } from 'react';
import { ChevronRight } from 'lucide-react';
import { usePaginaOpen } from '../lib/paginaOpen';
import { naamVan, slugVan } from '../lib/etmaal';
import { useDienstNu, useGebedstijden } from '../lib/gebedstijden';
import { communieTitel, heeftInhoud } from '../lib/communie';
import { GEBEDEN_ZICHTBAAR } from '../lib/gebeden';
import { Sierlijn } from './MobielLaag';
import { NisLijst } from './Nis';
import { UrenKeuze } from './EtmaalMobiel';
import './bidden.css';
import DonkerKnop from './DonkerKnop';
import ZoekKnop from './ZoekKnop';

// Bidden (#bidden): het overzicht achter Bidden in de onderbalk: de sfeerbanner, het gebedsuur van nu (één klikbare regel
// naar het gebed van dit uur, met "Kies een ander gebedsuur" eronder) en de andere gebedsvormen als rustige regels met een
// ronde uitsnede (Jezusgebed, Psalter; Gebeden zodra die beschikbaar zijn).
// Beelden: aangeleverd op 25-10-2026 (public/images/bidden), alleen uitgesneden en verkleind. In de banner is het
// paneel met de Christusvoorstelling bedekt met het originele Sinaï-icoon (uitgesneden en geschaald, met een warme
// kaarslichtlaag erover). Psalter gebruikt het goedgekeurde manuscriptbeeld van de Psalter-pagina; Gebeden het
// evangelieboek; het gebedsuur en het Jezusgebed dezelfde kaartbeelden als Etmaal en Adem onder Ontdek.

// Regels onder het gebedsuur van nu (20-11-2026, referentie): ronde uitsnede van het bestaande kaartbeeld, naam, korte
// regel en een chevron; de hele regel opent het gebed.
type Regel = { href: string; titel: string; onder: string; beeld: string; positie?: string };
// Alleen in de ontwikkelversie (npm run dev), nooit in de live build: rijen die nog in opbouw zijn
const OPBOUW = import.meta.env.DEV;
// Twee groepen (15-12-2026), zoals Ontdek en Meer: wat je elke dag bidt, en gebed bij bijzondere momenten
const GROEPEN: { titel: string; regels: Regel[] }[] = [
  { titel: 'Elke dag', regels: [
    // Alle gebedsuren op een eigen scherm (17-12-2026), bovenaan bij Elke dag; de achtergrond van de uren staat onder Ontdek
    { href: '#bidden/uren', titel: 'Gebedsuren', onder: 'Bid de uren van dag en nacht', beeld: '/images/banners/rond/etmaal.webp' },
    // Gebeden direct onder Gebedsuren (17-12-2026; was bovenaan); Mijn gebedsritme staat niet meer in Bidden (17-12-2026)
    // Gebeden online sinds 16-12-2026: de vrijgegeven gebeden (Begingebeden, Onze Vader, Wees gegroet, Geloofsbelijdenis)
    { href: '#gebeden', titel: 'Gebeden', onder: GEBEDEN_ZICHTBAAR ? 'Morgen, avond, maaltijd en akathisten' : 'Onze Vader, Wees gegroet en meer', beeld: '/images/banners/rond/gebeden.webp' },
    { href: '#psalmen', titel: 'Psalter', onder: 'Lees en bid de psalmen', beeld: '/images/psalmen/manuscript-800.webp', positie: '62% 50%' },
    // Opent de pagina over het Jezusgebed (Adem), met daar de ingang om te bidden (15-12-2026)
    { href: '#adem', titel: 'Jezusgebed', onder: 'Bid in je eigen tempo', beeld: '/images/ontdek/adem-kaart.webp', positie: '18% 50%' },
  ] },
  { titel: 'Bij bijzondere momenten', regels: [
    { href: '#gedachtenis', titel: 'Gedachtenis', onder: 'Bid voor levenden en ontslapenen', beeld: '/images/banners/rond/gedachtenis.webp' },
    // Communie en biecht pas zodra er een aangeleverde tekst is (lib/communie.ts); lokaal (npm run dev) al wel, om te bouwen
    ...(heeftInhoud() || OPBOUW ? [{ href: '#communie', titel: communieTitel(), onder: 'Voorbereiding en dankgebeden', beeld: '/images/banners/rond/communie.webp' }] : []),
  ] },
];

const Rond = ({ src, positie }: { src: string; positie?: string }) => (
  <span className="ov-beeld is-rond" aria-hidden="true">
    <img src={src} alt="" decoding="async" style={positie ? { objectPosition: positie } : undefined} />
  </span>
);

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};

export default function Bidden() {
  const open = usePaginaOpen('bidden');
  // Het gebedsuur van nu, volgens de eigen gebedstijden (lib/gebedstijden.ts)
  const uur = useDienstNu();
  const samen = useGebedstijden().derdeZesdeSamen;
  const uren = useSyncExternalStore(volgHash, () => hashNu() === '#bidden/uren');

  return (
    <section id="bidden" className="am bd">
      <div className="bd-banner">
        <img
          src="/images/banners/bidden.webp"
          alt=""
          width={1170}
          height={657}
          decoding="async"
          loading={open ? 'eager' : 'lazy'}
        />
        <Kaarsgloed />
        <p className="am-merk">Orthodoxe Tijd</p>
        <DonkerKnop className="is-hoek" />
        <ZoekKnop />
        <div className="bd-banner-tekst">
          <h1 className="bd-titel">Bidden</h1>
          <Sierlijn />
          <p className="bd-banner-onder">Een moment van stilte en gebed</p>
        </div>
      </div>

      <nav className="bd-kaarten is-lijst" aria-label="Ingangen om te bidden">
        {/* Het huidige gebedsuur als eigen kaart, dezelfde als op Vandaag (VandaagMobiel, .vm2-kaart): naam, korte uitleg en
            het kernvers; de hele kaart opent het gebed van dit uur */}
        <section className="bd-nu vm2 nis">
          <NisLijst />
          <a className="vm2-kaart vm2-uur" href={`#etmaal/${slugVan(uur)}/bid`}>
            <span className="vm2-tekst">
              <h2 className="vm2-label">Huidige gebedsuur</h2>
              <b className="vm2-groot">{naamVan(uur)}</b>
              <span>{samen && uur.title === 'Derde Uur' ? `${uur.hoofdgedachtenis} · samen met het Zesde uur` : uur.hoofdgedachtenis}</span>
              <i className="vm2-kernvers">„{uur.kernvers.verses.join(' ')}”</i>
            </span>
            <ChevronRight className="vm2-pijl" aria-hidden="true" />
          </a>
        </section>
        {GROEPEN.map((g, i) => (
          <section key={g.titel} aria-labelledby={`bd-groep-${i}`}>
            <h2 className="ov-label bd-kopje" id={`bd-groep-${i}`}>{g.titel}</h2>
            <ul className="ov-lijst bd-vormen">
              {g.regels.map(({ href, titel, onder, beeld, positie }) => (
                <li key={href}>
                  <a className="ov-rij is-rond" href={href}>
                    <Rond src={beeld} positie={positie} />
                    <span className="ov-tekst">
                      <b>{titel}</b>
                      <span>{onder}</span>
                    </span>
                    <ChevronRight className="ov-pijl" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      {uren && <UrenKeuze nu={uur} />}
    </section>
  );
}
