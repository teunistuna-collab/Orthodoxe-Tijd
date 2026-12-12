import { useMemo, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../lib/context';
import { useMobiel } from '../lib/desktop';
import { civilVanKerkdatum, formatDag, formatKort, formatMd } from '../lib/kalender';
import { lageLandenTekst } from '../lib/heiligenIconen';
import type { Resultaat } from '../lib/heiligenPopup';
import { useHeiligenjaarTekeningen, useHeiligenjaarTekst, type Tekening } from '../lib/heiligenjaarTekst';
import { ToevoegenInLeesvenster } from './OnzeHeiligen';

// Leesvenster van één heilige of gedachtenis, als een blad uit het Synaxarion: bovenaan de kerkelijke datum met
// vorige/volgende dag, de volledige tekst uit het Heiligenjaar (bij een Heilige van de Lage Landen eerst de eigen
// levensbeschrijving), daaronder "Op deze dag" (de andere vermeldingen van de dag, klikbaar), "Feest van de dag" en
// vorige/volgende heilige van dezelfde dag. Gebruikt door Vandaag, Kalender, Heiligen en Zoeken.

const LADEN = ['De tekst wordt geladen…'];

// Tekening uit het Heiligenjaar: inkt op het perkament (wit valt weg), zoals in het boek bij het begin van de vermelding.
function TekeningBeeld({ t, eerste }: { t: Tekening; eerste?: boolean }) {
  return (
    <figure className={eerste ? 'synax-tekening synax-tekening-kop' : 'synax-tekening'}>
      <img src={t.src} alt={t.alt} decoding="async" loading={eerste ? 'eager' : 'lazy'} />
    </figure>
  );
}

function sorteerMd(a: string, b: string) {
  const [am, ad] = a.split('-').map(Number);
  const [bm, bd] = b.split('-').map(Number);
  return am - bm || ad - bd;
}

function label(h: Resultaat) {
  if (h.nl) return 'Heilige van de Lage Landen';
  if (h.type === 'feast') return 'Feest van de dag';
  if (h.type === 'other') return 'Gedachtenis van de dag';
  return 'Heilige van de dag';
}

export default function HeiligePopup({ heilige, onClose, toevoegen }: { heilige: Resultaat | null; onClose: () => void; toevoegen?: boolean }) {
  // Bij de juliaanse kalender beide datums in de kop (zoals in de lijsten), zodat de dag niet "verspringt".
  const { heiligen, mode, vandaag } = useApp();
  const mobiel = useMobiel(); // mobiel: één datum in de kop
  const [actief, setActief] = useState<Resultaat | null>(heilige);
  // Een andere heilige van buitenaf geopend: die tonen (state afleiden van de prop, zonder effect).
  const [vorigeProp, setVorigeProp] = useState(heilige);
  if (heilige !== vorigeProp) {
    setVorigeProp(heilige);
    setActief(heilige);
  }

  // Alle vermeldingen van de dag van de actieve heilige (zelfde volgorde als de bron; Lage Landen erachter).
  const dag = useMemo(() => (actief && heiligen ? (heiligen.HEILIGEN[actief.md] ?? []).map((h) => ({ ...h, md: actief.md, bron: h.nl ? 'nl' : 'hj' }) as Resultaat) : []), [actief, heiligen]);
  const vandeDag = dag.filter((h) => h.type !== 'feast');
  const feesten = dag.filter((h) => h.type === 'feast' && h.id !== actief?.id);
  const plek = actief ? vandeDag.findIndex((h) => h.id === actief.id) : -1;
  const vorigeH = plek > 0 ? vandeDag[plek - 1] : null;
  const volgendeH = plek >= 0 && plek < vandeDag.length - 1 ? vandeDag[plek + 1] : null;

  // Vorige/volgende kerkelijke dag: de eerste heilige van die dag.
  const dagen = useMemo(() => (heiligen ? Object.keys(heiligen.HEILIGEN).sort(sorteerMd) : []), [heiligen]);
  const naarDag = (stap: number) => {
    if (!actief || !heiligen) return;
    const i = dagen.indexOf(actief.md);
    const md = dagen[(i + stap + dagen.length) % dagen.length];
    const lijst = heiligen.HEILIGEN[md] ?? [];
    const h = lijst.find((x) => x.type === 'saint') ?? lijst[0];
    if (h) setActief({ ...h, md, bron: h.nl ? 'nl' : 'hj' });
  };

  const hjId = actief ? (actief.nl ? actief.heiligenjaar : actief.id) : undefined;
  const tekst = useHeiligenjaarTekst(hjId);
  const [kopBeeld, ...meerBeelden] = useHeiligenjaarTekeningen(hjId);
  if (!actief) return null;
  const eigen = actief.nl ? lageLandenTekst(actief) ?? (actief.kort ? [actief.kort] : null) : null;
  const alineas = eigen ?? (actief.nl && !actief.heiligenjaar ? [] : tekst ?? LADEN);

  return (
    <Modal
      open
      onClose={onClose}
      lezen
      kopNav
      // Mobiel: in de bovenbalk de gewone datum (zoals op de pagina's), de kerkelijke datum bij de oude kalender in het label
      kopDatum={mobiel ? formatDag(civilVanKerkdatum(actief.md, vandaag.getUTCFullYear(), mode)) : mode === 'oud' ? `Jul. ${formatMd(actief.md)} · Greg. ${formatKort(civilVanKerkdatum(actief.md, vandaag.getUTCFullYear(), mode))}` : formatMd(actief.md)}
      onVorige={() => naarDag(-1)}
      onVolgende={() => naarDag(1)}
      vorigeLabel="Vorige dag"
      volgendeLabel="Volgende dag"
      eyebrow={mobiel && mode === 'oud' ? `${label(actief)} · kerkelijk ${formatMd(actief.md)}` : label(actief)}
      title={actief.naam}
      ondertitel={actief.titel && actief.titel !== actief.naam ? actief.titel : undefined}
      inhoudSleutel={actief.id}
      maxWidth="max-w-3xl"
    >
      <div className="exact-popup-reading synax">
        {kopBeeld && <TekeningBeeld key={kopBeeld.src} t={kopBeeld} eerste />}
        <div className="exact-popup-prose">
          {alineas.map((p, i) => <p key={`${actief.id}-${i}`}>{p}</p>)}
        </div>
        {meerBeelden.map((b) => <TekeningBeeld key={b.src} t={b} />)}
        {/* Onze heiligen (alleen vanaf de Heiligen-pagina, mobiel) */}
        {toevoegen && actief.type === 'saint' && <ToevoegenInLeesvenster key={actief.id} heilige={actief} />}
        {eigen && actief.heiligenjaar && (
          <section className="exact-popup-sectie">
            <h3>Uit het Heiligenjaar</h3>
            {(tekst ?? LADEN).map((p, i) => <p key={`hj-${i}`}>{p}</p>)}
          </section>
        )}

        {vandeDag.length > 1 && (mobiel ? (
          // Mobiel: de andere vermeldingen van de dag achter een uitklapper, als lijst in plaats van een rij namen
          <details className="synax-blok synax-dag synax-klap">
            <summary className="synax-kop">Op deze dag ({vandeDag.length})</summary>
            <ul>
              {vandeDag.map((h) => (
                <li key={h.id}>
                  <button type="button" onClick={() => setActief(h)} aria-current={h.id === actief.id ? 'true' : undefined}>{h.naam}</button>
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <nav className="synax-blok synax-dag" aria-label="Op deze dag">
            <p className="synax-kop">Op deze dag</p>
            <ul>
              {vandeDag.map((h) => (
                <li key={h.id}>
                  <button type="button" onClick={() => setActief(h)} aria-current={h.id === actief.id ? 'true' : undefined}>{h.naam}</button>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {feesten.length > 0 && (
          <div className="synax-blok synax-feest">
            <p className="synax-kop">Feest van de dag</p>
            {feesten.map((f) => (
              <button key={f.id} type="button" onClick={() => setActief(f)}>{f.naam} <span aria-hidden="true">›</span></button>
            ))}
          </div>
        )}

        {(vorigeH || volgendeH) && (
          <nav className="synax-bladeren" aria-label="Vorige en volgende heilige van deze dag">
            {vorigeH ? <button type="button" onClick={() => setActief(vorigeH)} aria-label={`Vorige: ${vorigeH.naam}`}><span aria-hidden="true">‹</span> {vorigeH.naam}</button> : <span />}
            <span className="synax-krul" aria-hidden="true" />
            {volgendeH ? <button type="button" onClick={() => setActief(volgendeH)} aria-label={`Volgende: ${volgendeH.naam}`}>{volgendeH.naam} <span aria-hidden="true">›</span></button> : <span />}
          </nav>
        )}
      </div>
    </Modal>
  );
}
