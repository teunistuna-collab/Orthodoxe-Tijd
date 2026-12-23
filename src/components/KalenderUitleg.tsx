import { naarAdres } from '../lib/adres';
import { useEffect, useRef } from 'react';
import { Check, ChevronRight, X } from 'lucide-react';
import { useApp } from '../lib/context';
import { KALENDER_KEUZES } from '../lib/kalender';
import { vergrendelScroll } from '../lib/scrollLock';
import { useTerugSluit } from '../lib/terug';
import { useSluiten } from '../lib/sluiten';
import { houdFocusBinnen } from '../lib/focus';
import './welkom.css';

// Welkomstvenster bij het eerste bezoek: de kalender (direct toegepast zoals in Instellingen), met "Verder naar vandaag".
// De keuze voor een traditie komt terug zodra er andere tradities zijn (Instellingen: "Binnenkort").
// Mobiel (11-12-2026): schermvullend in de opbouw van de site, de Christus in kaarslicht van Vandaag bovenaan met
// "Welkom", daaronder perkament met een zacht afgeronde overgang en dezelfde twee kalenderkaarten (naam, uitleg, gouden
// vinkje) als bij Instellingen › Kalendertraditie. Web: het venster op perkament met gouden hoeksieraden. Het perkament
// blijft ook in de donkere weergave licht met inkt en goud (welkom.css), zodat alles leesbaar is.
// Escape, de terugknop, het kruisje en een klik buiten het venster sluiten het; dan blijft de juliaanse kalender staan en
// komt het venster niet terug (App.tsx).
export default function KalenderUitleg({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { mode, setMode } = useApp();
  const vensterRef = useRef<HTMLDivElement | null>(null);
  // Sluiten door de gebruiker speelt eerst de uitgang (lib/sluiten.ts); "Verder naar vandaag" sluit meteen
  const [sluitend, sluit] = useSluiten(open, onClose);
  useTerugSluit(open, sluit);

  // Scroll vastzetten en de focus in het venster; bij sluiten terug naar waar hij vandaan kwam.
  useEffect(() => {
    if (!open) return;
    const ontgrendel = vergrendelScroll();
    const terug = document.activeElement as HTMLElement | null;
    vensterRef.current?.focus({ preventScroll: true });
    return () => {
      ontgrendel();
      terug?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  const verder = () => {
    onClose();
    naarAdres('#vandaag');
  };

  return (
    <div className={`ku-achter${sluitend ? ' is-sluitend' : ''}`} onClick={sluit}>
      <div role="dialog" aria-modal="true" aria-labelledby="ku-titel" ref={vensterRef} tabIndex={-1} className="ku-venster" onClick={(e) => e.stopPropagation()} onKeyDown={houdFocusBinnen}>
        {(['lb', 'rb', 'lo', 'ro'] as const).map((hoek) => (
          <img key={hoek} className={`ku-hoek ku-hoek-${hoek}`} src="/images/ui/hoeksier.webp" alt="" aria-hidden="true" width={256} height={256} />
        ))}
        <button type="button" className="ku-sluit" onClick={sluit} aria-label="Sluiten">
          <X aria-hidden="true" />
        </button>

        <div className="ku-kop">
          {/* Mobiel: dezelfde kop als Vandaag ("Christus Pantocrator in kaarslicht", aangeleverd); web verborgen */}
          <img className="ku-beeld" src="/images/vandaag/christus-kaarslicht-800.webp" srcSet="/images/vandaag/christus-kaarslicht-800.webp 800w, /images/vandaag/christus-kaarslicht-1086.webp 1086w" sizes="100vw" alt="" aria-hidden="true" width={1086} height={1003} decoding="async" />
          <div className="ku-kopje">
            <p className="ku-merk">Orthodoxe Tijd</p>
            <h2 id="ku-titel" className="ku-titel">Welkom</h2>
            <p className="ku-onder">Een weg door de tijd, een leven met Christus.</p>
          </div>
        </div>

        <div className="ku-papier">
          <img className="ku-sierlijn" src="/images/vandaag/sierlijn.svg" alt="" aria-hidden="true" width={480} height={40} />
          <fieldset className="ku-groep">
            <legend>Kies je kalender</legend>
            {KALENDER_KEUZES.map(({ id, naam, uitleg }) => (
              <label key={id} className="ku-keuze">
                <input type="radio" name="ku-kalender" value={id} checked={mode === id} onChange={() => setMode(id)} />
                <span className="ku-keuze-tekst">
                  <b>{naam}</b>
                  <span>{uitleg}</span>
                </span>
                <Check className="ku-vink" strokeWidth={2} aria-hidden="true" />
              </label>
            ))}
          </fieldset>

          <button type="button" className="ku-verder" onClick={verder}>
            Verder naar vandaag <ChevronRight aria-hidden="true" />
          </button>
          <p className="ku-noot">Later te wijzigen bij Instellingen › Kalendertraditie.</p>
        </div>
      </div>
    </div>
  );
}
