import { BookOpenText, ExternalLink } from 'lucide-react';
import type { LezingKeuze } from '../lib/context';
import { nbv21Url, vertaalRef, vertaalTag } from '../lib/htc';
import { formatDag, kerkDatum } from '../lib/kalender';
import Modal from './Modal';
import { useApp } from '../lib/context';
import { useMobiel } from '../lib/desktop';

interface Props {
  keuze: LezingKeuze | null;
  onClose: () => void;
}

export default function LezingModal({ keuze, onClose }: Props) {
  // Mobiel: alleen de kerkelijke datum, en een rustige link die duidelijk zegt dat hij de app verlaat.
  const mobiel = useMobiel();
  const { mode } = useApp();

  const refNl = keuze ? vertaalRef(keuze.ref) : '';
  const nbv = keuze ? nbv21Url(keuze.ref) : null;

  return (
    // Zelfde opbouw als "Schriftlezingen" (DagLezingen): de datum in de bovenbalk, eronder kort de soort lezing. Geen
    // leesbediening: de tekst zelf staat op debijbel.nl (16-12-2026).
    <Modal open={Boolean(keuze)} onClose={onClose} kopDatum={keuze ? formatDag(keuze.civil) : ''} eyebrow={keuze ? `${vertaalTag(keuze.tag, refNl)}${mode === 'oud' ? ` · kerkelijk\u00a0${formatDag(kerkDatum(keuze.civil, mode)).replace(' ', '\u00a0')}` : ''}` : ''} title={refNl} centerTitle maxWidth="max-w-2xl">
            <div>
              {/* NBV21 */}
              <div className="lz-nbv rounded-xl border border-gold/40 bg-gold-pale/60 p-5">
                <div className="ot-label flex items-center gap-2">
                  <BookOpenText className="h-4 w-4" /> Lezen in de NBV21
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  De Nederlandse tekst wordt geopend in de Nieuwe Bijbelvertaling 2021 op debijbel.nl (Nederlands-Vlaams Bijbelgenootschap).
                </p>
                {nbv ? (
                  <a
                    href={nbv}
                    target="_blank"
                    rel="noreferrer"
                    className="lz-nbv-knop mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-wine px-5 py-2.5 text-sm font-bold text-gold-light transition hover:bg-wine-deep"
                  >
                    {mobiel ? 'Lees verder op debijbel.nl' : `Open ${refNl} in de NBV21`} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
                {nbv && mobiel && <p className="lz-nbv-noot">Opent buiten de app, in een nieuw venster.</p>}
                {nbv ? null : (
                  <p className="mt-3 text-sm text-ink-mute">Voor dit bijbelboek is geen NBV21-verwijzing beschikbaar.</p>
                )}
              </div>
            </div>
    </Modal>
  );
}
