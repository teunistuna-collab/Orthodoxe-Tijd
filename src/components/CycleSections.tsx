import { Fragment, type ReactNode } from 'react';
import Modal from './Modal';
import { useBegrippen } from './Begrippen';
import { useMobiel } from '../lib/desktop';
import type { Deel } from './Leesbediening';
import type { PopupInhoud } from '../lib/cyclusTeksten';

export function GoldDivider() {
  return <div className="gold-rule my-8" />;
}

// Gedeeld overgangsblok (citaat, korte tekst en knop) voor alle cycluspagina's. De knop naar de volgende cyclus
// alleen vanaf tablet; op mobiel staan de cycli al onder Cycli in de onderbalk.
export function CycleTransition({
  quote,
  citation,
  text,
  buttonLabel,
  buttonHref,
}: {
  quote: string;
  citation: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
}) {
  return (
    <section className="cyclus-overgang">
      <div className="mx-auto box-border w-full max-w-[760px] px-5 py-8 text-center min-[900px]:py-12">
        <blockquote className="italic break-words">“{quote}”</blockquote>
        <cite className="ot-label mt-3 block">{citation}</cite>
        <p className="mt-5 break-words">{text}</p>
        <a href={buttonHref} className="btn-pill cyclus-verder mt-5">
          {buttonLabel} <span aria-hidden="true">›</span>
        </a>
      </div>
    </section>
  );
}

type PopupContent = PopupInhoud;

/** kop: het onderwerp in de bovenbalk (bijv. "Paschacyclus", "Tropaar"); een label boven de titel dat hetzelfde zegt, valt weg. */
export function LiturgicalPopup({ open, onClose, content, kop, lezen = false, deel, begrippen = true, eigen, na }: { open: boolean; onClose: () => void; content: PopupContent | null; kop: string; lezen?: boolean; deel?: Deel; begrippen?: boolean; eigen?: string; na?: ReactNode }) {
  // Begrippen aantikbaar (spec woordenlijst): alleen op mobiel en niet bij gebeden (begrippen={false})
  const mobiel = useMobiel();
  const b = useBegrippen(open ? content : null, begrippen && mobiel, eigen);
  if (!open || !content) return null;

  return (
    <Modal open={open} onClose={onClose} kopDatum={kop} eyebrow={content.eyebrow !== kop ? content.eyebrow : undefined} title={content.title} centerTitle maxWidth="max-w-3xl" lezen={lezen} deel={deel}>
      <div className="exact-popup-reading">
        {content.image && <img loading="lazy" decoding="async" src={content.image.src} alt={content.image.alt} className="exact-popup-icoon" />}
        {content.subtitle && <p className="exact-popup-subtitle">{content.subtitle}</p>}
        {content.highlight && <blockquote className="exact-popup-highlight">{content.highlight}</blockquote>}
        {content.paragraphs.length > 0 && (
          <div className="exact-popup-prose">
            {content.paragraphs.map((paragraph, index) => (
              <Fragment key={`${content.title}-${index}`}>
                <p>{b.tekst(`p${index}`, paragraph)}</p>
                {b.uitklap(`p${index}`)}
              </Fragment>
            ))}
          </div>
        )}
        {content.sections?.map((sectie, sectieIndex) => (
          <section key={`${content.title}-s${sectieIndex}`} className="exact-popup-sectie">
            {sectie.heading && <h3>{sectie.heading}</h3>}
            {sectie.paragraphs?.map((paragraph, index) => (
              <Fragment key={index}>
                <p>{b.tekst(`s${sectieIndex}p${index}`, paragraph)}</p>
                {b.uitklap(`s${sectieIndex}p${index}`)}
              </Fragment>
            ))}
            {sectie.items && (
              <ul>
                {sectie.items.map((item, index) => (
                  <li key={index}>
                    {b.tekst(`s${sectieIndex}i${index}`, item)}
                    {b.uitklap(`s${sectieIndex}i${index}`)}
                  </li>
                ))}
              </ul>
            )}
            {sectie.after?.map((paragraph, index) => (
              <Fragment key={index}>
                <p>{b.tekst(`s${sectieIndex}a${index}`, paragraph)}</p>
                {b.uitklap(`s${sectieIndex}a${index}`)}
              </Fragment>
            ))}
            {sectie.note && <p className="exact-popup-note">{sectie.note}</p>}
            {sectie.table && (
              <div className="exact-popup-tabel-wrap">
                <table className="exact-popup-tabel">
                  <thead>
                    <tr>{sectie.table.head.map((kolom) => <th key={kolom}>{kolom}</th>)}</tr>
                  </thead>
                  <tbody>
                    {sectie.table.rows.map((rij, rijIndex) => (
                      <tr key={rijIndex}>{rij.map((cel, celIndex) => <td key={celIndex}>{cel}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
        {na}
      </div>
    </Modal>
  );
}

export function TimeSanctificationTimeline({ current }: { current: string }) {
  const items = [
    { id: 'adem', label: 'ADEM', title: 'Christus in iedere ademhaling', href: '#adem', image: '/images/ui/medaillons/Adem.webp' },
    { id: 'etmaal', label: 'ETMAAL', title: 'Gebed door dag en nacht', href: '#etmaal', image: '/images/ui/medaillons/Etmaal.webp' },
    { id: 'week', label: 'WEEK', title: 'Iedere dag zijn gedachtenis', href: '#week', image: '/images/ui/medaillons/Week.webp' },
    { id: 'pascha', label: 'PASCHA', title: 'De weg van Kruis naar Verrijzenis', href: '#pascha', image: '/images/ui/medaillons/Pascha.webp' },
    { id: 'jaar', label: 'JAAR', title: 'Het gehele kerkelijke jaar geheiligd', href: '#jaar', image: '/images/ui/medaillons/Jaar.webp' },
  ];
  return <section className="v15-cycle-timeline"><p className="ot-label ot-label-licht mb-6 text-center">De heiliging van de tijd</p><div className="timeline-track">{items.map((item,index)=><div className="timeline-node" key={item.id}><a href={item.href} className={`timeline-core ${item.id===current?'active':''}`}><span className="timeline-medallion"><img loading="lazy" decoding="async" src={item.image} alt="" className="h-full w-full object-contain" /></span><span className="timeline-label">{item.label}</span><span className="timeline-title">{item.title}</span></a>{index<items.length-1&&<span className="timeline-line"/>}</div>)}</div></section>;
}
