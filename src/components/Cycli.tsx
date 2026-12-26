import { ChevronRight } from 'lucide-react';
import { Sierlijn } from './MobielLaag';
import { usePaginaOpen } from '../lib/paginaOpen';
import './Vandaag.css';
import './paasweg.css';
import DonkerKnop from './DonkerKnop';
import ZoekKnop from './ZoekKnop';

// Ontdek (#cycli): onder de banner drie groepen (20-11-2026): Gebed en dagelijks leven, Het kerkelijk jaar, Feesten en
// heiligen. Per onderwerp de naam met een korte vaste informatieregel; aftellingen en wat er nu speelt staan op de
// pagina's zelf. Elke regel heeft een ronde uitsnede van het bestaande beeld;
// een ikoon staat nooit in een cirkel maar volledig in een gouden lijst (`ikoon`, 26-12-2026). Adem en Gebedsuren openen de
// hoofdpagina's Adem en Etmaal.

const GROEPEN: { titel: string; regels: { href: string; titel: string; onder: string; beeld: string; positie?: string; ikoon?: boolean }[] }[] = [
  {
    titel: 'Gebed en dagelijks leven',
    regels: [
      { href: '#adem', titel: 'Adem', onder: 'Het Jezusgebed en de adem', beeld: '/images/ontdek/adem-kaart.webp', positie: '18% 50%' },
      { href: '#etmaal', titel: 'Over de gebedsuren', onder: 'Betekenis en achtergrond van de uren', beeld: '/images/banners/rond/etmaal.webp' },
      { href: '#week', titel: 'De week', onder: 'Elke dag een eigen gedachtenis', beeld: '/images/banners/rond/week.webp' },
    ],
  },
  {
    titel: 'Het kerkelijk jaar',
    regels: [
      { href: '#jaar', titel: 'Kerkelijk jaar', onder: 'De perioden, feesten en vastentijden', beeld: '/images/banners/rond/jaar.webp' },
      { href: '#pascha', titel: 'Pascha', onder: 'Van de Grote Vasten tot Pinksteren', beeld: '/images/banners/rond/pascha.webp' },
      { href: '#geboorte', titel: 'Geboorte', onder: 'Van de Geboortevasten tot Theofanie', beeld: '/images/banners/rond/geboorte.webp' },
    ],
  },
  {
    titel: 'Feesten en heiligen',
    regels: [
      { href: '#feesten', titel: 'Feesten', onder: 'Wat de Kerk viert, door het jaar heen', beeld: '/images/banners/rond/feesten.webp' },
      { href: '#heiligen', titel: 'Heiligen', onder: 'Wie de Kerk vandaag gedenkt', beeld: '/images/heiligen/nicolaas-paneel.webp', ikoon: true },
      { href: '#vasten', titel: 'Vasten', onder: 'Wat je vandaag eet en waarom', beeld: '/images/banners/rond/vasten.webp' },
    ],
  },
  {
    titel: 'De Kerk',
    regels: [
      { href: '#liturgie', titel: 'Goddelijke Liturgie', onder: 'Wat er gebeurt en wat het betekent', beeld: '/images/banners/rond/liturgie.webp' },
    ],
  },
];

export default function Cycli() {
  const open = usePaginaOpen('cycli');
  return (
    <section id="cycli" className="vg vg-cycli">
      {/* Banner zoals Etmaal: het aangeleverde beeld van de kapel met het wierookvat, titel en sierlijn als tekst */}
      <div className="em-banner vg-ontdek-banner">
        <img src="/images/banners/ontdek.webp" alt="" width={1170} height={657} loading={open ? 'eager' : 'lazy'} decoding="async" />
        <p className="am-merk vg-ontdek-merk">Orthodoxe Tijd</p>
        <DonkerKnop className="is-hoek" />
        <ZoekKnop />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Ontdek</h1>
          <Sierlijn />
          <p className="am-onder">De ritmes van de Kerk</p>
        </div>
      </div>
      <nav className="vg-papier vg-ontdek" aria-label="Ontdek">
        {GROEPEN.map((g, i) => (
          <section key={g.titel} className="ov-groep" aria-labelledby={`ov-groep-${i}`}>
            <h2 className="ov-label" id={`ov-groep-${i}`}>{g.titel}</h2>
            <ul className="ov-lijst">
              {g.regels.map(({ href, titel, onder, beeld, positie, ikoon }) => (
                <li key={href}>
                  <a className="ov-rij is-rond" href={href}>
                    <span className={ikoon ? 'pw-paneel ov-ikoon' : 'ov-beeld is-rond'} aria-hidden="true">
                      <img src={beeld} alt="" loading="lazy" decoding="async" style={positie ? { objectPosition: positie } : undefined} />
                    </span>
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
