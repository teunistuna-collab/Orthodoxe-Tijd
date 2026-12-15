import { ChevronRight } from 'lucide-react';
import { usePaginaOpen } from '../lib/paginaOpen';
import { naamVan, slugVan } from '../lib/etmaal';
import { useDienstNu, useGebedstijden } from '../lib/gebedstijden';
import { communieTitel, heeftInhoud } from '../lib/communie';
import { GEBEDEN_ZICHTBAAR } from '../lib/gebeden';
import { SAMENSTELLEN } from '../lib/gebedsregel';
import { Sierlijn } from './MobielLaag';
import './bidden.css';
import DonkerKnop from './DonkerKnop';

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
    // Tot de gebeden zijn vrijgegeven alleen de korte regel van de H. Serafim (lib/gebedsregel.ts, SAMENSTELLEN)
    { href: '#gebedsregel', titel: 'Mijn gebedsregel', onder: SAMENSTELLEN ? 'Je eigen ochtend- en avondgebed' : 'Korte regel van de H. Serafim', beeld: '/images/bidden/kort-aan.webp', positie: '50% 40%' },
    { href: '#psalmen', titel: 'Psalter', onder: 'Lees en bid de psalmen', beeld: '/images/psalmen/manuscript-800.webp', positie: '62% 50%' },
    // Bidden opent het gebed zelf; de uitleg over het Jezusgebed staat onder Ontdek (Adem)
    { href: '#adem/bidden', titel: 'Jezusgebed', onder: 'Bid in je eigen tempo', beeld: '/images/ontdek/adem-kaart.webp', positie: '18% 50%' },
  ] },
  { titel: 'Bij bijzondere momenten', regels: [
    { href: '#gedachtenis', titel: 'Gedachtenis', onder: 'Bid voor levenden en ontslapenen', beeld: '/images/bidden/banner-800.webp', positie: '50% 40%' },
    // Communie en biecht pas zodra er een aangeleverde tekst is (lib/communie.ts); lokaal (npm run dev) al wel, om te bouwen
    ...(heeftInhoud() || OPBOUW ? [{ href: '#communie', titel: communieTitel(), onder: 'Voorbereiding en dankgebeden', beeld: '/images/communie/banner-800.webp', positie: '60% 14%' }] : []),
    // Gebeden pas zodra die beschikbaar zijn; lokaal al wel
    ...(GEBEDEN_ZICHTBAAR || OPBOUW ? [{ href: '#gebeden', titel: 'Gebeden', onder: 'Morgen, avond, maaltijd en akathisten', beeld: '/images/bidden/gebeden-kaart.webp', positie: '12% 50%' }] : []),
  ] },
];

const Rond = ({ src, positie }: { src: string; positie?: string }) => (
  <span className="ov-beeld is-rond" aria-hidden="true">
    <img src={src} alt="" decoding="async" style={positie ? { objectPosition: positie } : undefined} />
  </span>
);

export default function Bidden() {
  const open = usePaginaOpen('bidden');
  // Het gebedsuur van nu, volgens de eigen gebedstijden (lib/gebedstijden.ts)
  const uur = useDienstNu();
  const samen = useGebedstijden().derdeZesdeSamen;

  return (
    <section id="bidden" className="am bd">
      <div className="bd-banner">
        <img
          src="/images/bidden/banner-800.webp"
          srcSet="/images/bidden/banner-800.webp 800w, /images/bidden/banner-1086.webp 1086w"
          sizes="100vw"
          alt=""
          width={1086}
          height={1000}
          decoding="async"
          loading={open ? 'eager' : 'lazy'}
        />
        <p className="am-merk">Orthodoxe Tijd</p>
        <DonkerKnop className="is-hoek" />
        <div className="bd-banner-tekst">
          <h1 className="bd-titel">Bidden</h1>
          <Sierlijn />
          <p className="bd-banner-onder">Een moment van stilte en gebed</p>
        </div>
      </div>

      <nav className="bd-kaarten is-lijst" aria-label="Ingangen om te bidden">
        {/* Het huidige gebedsuur als eigen kaart, dezelfde als op Vandaag (VandaagMobiel, .vm2-kaart): naam, korte uitleg en
            het kernvers; de hele kaart opent het gebed van dit uur */}
        <section className="bd-nu vm2">
          <a className="vm2-kaart vm2-uur" href={`#etmaal/${slugVan(uur)}/bid`}>
            <span className="vm2-tekst">
              <h2 className="vm2-label">Huidige gebedsuur</h2>
              <b className="vm2-groot">{naamVan(uur)}</b>
              <span>{samen && uur.title === 'Derde Uur' ? `${uur.hoofdgedachtenis} · samen met het Zesde uur` : uur.hoofdgedachtenis}</span>
              <i className="vm2-kernvers">“{uur.kernvers.verses.join(' ')}”</i>
            </span>
            <ChevronRight className="vm2-pijl" aria-hidden="true" />
          </a>
          <a className="bd-ander" href="#etmaal">
            Kies een ander gebedsuur <ChevronRight aria-hidden="true" />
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
    </section>
  );
}
