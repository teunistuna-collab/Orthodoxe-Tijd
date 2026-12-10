import { useMemo, useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { formatKort, type DagInfo } from '../lib/kalender';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import { betekenisVoor, type Tekstdeel } from '../lib/betekenisVanVandaag';
import { LiturgicalPopup } from './CycleSections';
import { useApp } from '../lib/context';

// "De betekenis van vandaag" (lib/betekenisVanVandaag.ts): alleen tijdens de Paschacyclus of de Geboortecyclus, anders niets. Bovenaan direct
// zichtbaar (op Vandaag) de periode in de Paschacyclus; daaronder compacte rijen met "Lees meer →",
// die de inhoud in het bestaande venster openen. Onderdelen zonder inhoud worden weggelaten. Opmaak: Vandaag.css (.bv).

const I = '/images/vandaag/iconen';
type Kaart = { sleutel: string; titel: string; kort: string; icoon: ReactNode; popup: PopupInhoud };

const metBron = (titel: string, d: Tekstdeel, voor: Partial<PopupInhoud> = {}): PopupInhoud => ({
  title: titel,
  eyebrow: d.concept ? `Concept · ${d.soort ?? 'Lees meer'}` : d.soort ?? 'Lees meer',
  paragraphs: [d.tekst],
  ...voor,
  sections: [{ note: `Bron: ${d.bron}${d.concept ? '. Deze tekst is een concept en wordt nog gecontroleerd.' : ''}` }],
});
const hoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const kortVan = (d: Tekstdeel, tekst = d.soort ?? '') => (d.concept ? `Concept · ${tekst}` : tekst);
const icoon = (bestand: string, b: number, h: number) => <img className="bv-icoon" src={`${I}/${bestand}`} alt="" aria-hidden="true" width={b} height={h} decoding="async" />;

// compact (Vandaag op mobiel, 9-12-2026): zonder de periode (die staat daar al bovenaan), de icoon als ronde uitsnede met de
// naam van de voorstelling en per rij alleen een pijltje in plaats van "Lees meer"
export default function BetekenisVanVandaag({ dag, opPascha = false, kop = true, compact = false }: { dag: DagInfo; opPascha?: boolean; kop?: boolean; compact?: boolean }) {
  const { mode } = useApp();
  const b = useMemo(() => betekenisVoor(dag, mode), [dag, mode]);
  const [open, setOpen] = useState<PopupInhoud | null>(null);
  if (!b) return null;

  const kaarten: Kaart[] = [];
  if (b.icoon)
    kaarten.push({
      sleutel: 'icoon',
      titel: 'Icoon van de dag',
      // Compact: "Icoon van de Geboorte van Christus (icoon van de periode)" wordt "De Geboorte van Christus"; het venster zegt het volledig
      kort: compact ? hoofdletter(b.icoon.naam.replace(/ \(icoon van de periode\)$/, '').replace(/^Icoon van (de |het )?/, (_, l?: string) => l ?? '')) : b.icoon.naam,
      icoon: <img className="bv-icoon bv-icoon-rond" src={b.icoon.beeld} alt="" aria-hidden="true" width={b.icoon.breedte} height={b.icoon.hoogte} decoding="async" />,
      popup: {
        title: b.icoon.naam,
        eyebrow: b.icoon.periodeIcoon ? 'Icoon van de periode' : 'Icoon van de dag',
        image: { src: b.icoon.beeld, alt: b.icoon.naam },
        paragraphs: [b.icoon.betekenis, ...(b.icoon.schrift ? [`Schrift: ${b.icoon.schrift}.`] : []), ...(b.icoon.periodeIcoon ? ['Dit icoon past bij de periode; het is niet de icoon die aan deze dag is verbonden.'] : [])],
        sections: [{ note: `Bron: ${b.icoon.bron}` }],
      },
    });
  if (b.liturgie)
    kaarten.push({
      sleutel: 'liturgie',
      titel: b.liturgie.titel,
      kort: kortVan(b.liturgie),
      icoon: icoon('02_vasten_feesten_kalender.webp', 66, 71),
      popup: metBron(b.liturgie.titel, b.liturgie, { paragraphs: [b.liturgie.tekst, 'Dit is de liturgische gedachtenis van de dag. De diensten en hun tijden verschillen per parochie; kijk in het rooster van je eigen parochie.'] }),
    });
  if (b.hymne)
    kaarten.push({
      sleutel: 'hymne',
      titel: b.hymne.titel,
      kort: kortVan(b.hymne),
      icoon: icoon('01_gebedsuur_lamp.webp', 81, 75),
      popup: metBron(b.hymne.titel, b.hymne, { highlight: b.hymne.tekst, paragraphs: [] }),
    });
  // Orthodoxe traditie thuis, Woord van de kerkvaders en Bijzonder weetje worden bewust niet getoond (besluit 3-11-2026).

  return (
    <section className="bv" {...(kop ? { 'aria-labelledby': opPascha ? 'bv-kop-pascha' : 'bv-kop' } : { 'aria-label': 'De betekenis van vandaag' })}>
      {kop && <h2 id={opPascha ? 'bv-kop-pascha' : 'bv-kop'} className="vg-label bv-kop">De betekenis van vandaag</h2>}
      {!opPascha && !compact && (
        <div className="bv-direct">
          <a className="bv-fase" href={b.link}>
            <span className="bv-fase-tekst">
              <span className="bv-fase-label">{b.cyclus === 'pascha' ? 'Paschacyclus' : 'Geboortecyclus'}</span>{' '}
              {/* Naam en periode breken samen af ("De Geboortevasten · 28 nov – 6 jan"), niet na "De" */}
              <span className="bv-fase-naam">
                {b.periode.label}
                <span className="bv-fase-bereik">
                  {' · '}
                  {formatKort(b.periode.van)}
                  {b.periode.van.getTime() !== b.periode.tot.getTime() && ` – ${formatKort(b.periode.tot)}`}
                </span>
              </span>
            </span>
            <ChevronRight aria-hidden="true" />
          </a>
        </div>
      )}
      {kaarten.length > 0 && (
        <ul className={compact ? 'bv-lijst bv-compact' : 'bv-lijst'}>
          {kaarten.map((k) => (
            <li key={k.sleutel}>
              <button type="button" className="bv-rij" onClick={() => setOpen(k.popup)}>
                <span className="bv-rij-icoon">{k.icoon}</span>
                <span className="bv-rij-tekst">
                  <b>{k.titel}</b>
                  {k.kort && <small>{k.kort}</small>}
                </span>
                {compact ? <ChevronRight className="bv-pijl" aria-hidden="true" /> : <span className="bv-meer">Lees meer <span aria-hidden="true">›</span></span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <LiturgicalPopup kop="Betekenis van vandaag" open={open !== null} onClose={() => setOpen(null)} content={open} lezen />
    </section>
  );
}
