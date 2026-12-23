import { Bookmark, Pause, Volume2 } from 'lucide-react';
import { usePsalmAudio } from '../lib/psalmAudio';
import { useFavorieten, wisselFavoriet } from '../lib/favorieten';
import DeelKnop from './DeelKnop';

/** Deze tekst (psalm, gebed): titel en deeplink, om te bewaren bij favorieten en te delen. */
export type Deel = { titel: string; pad: string };

// De knoppen naast Aa bij een leestekst in een venster (Modal.tsx): audio (alleen als er een echt audiobestand is), bewaren en
// delen. Tekstgrootte en licht of donker: AaKnop.tsx. Opmaak: Bouw 74 in index.css.
export default function Leesbediening({ audioSrc, deel }: { audioSrc?: string; deel?: Deel }) {
  const audio = usePsalmAudio(audioSrc);
  const bewaard = useFavorieten().includes(deel?.pad ?? '');

  return (
    <div className="leesbediening">
      {audio.beschikbaar && (
        <button type="button" onClick={audio.wissel} aria-label={audio.speelt ? 'Audio pauzeren' : 'Audio afspelen'} title={audio.speelt ? 'Audio pauzeren' : 'Audio afspelen'}>
          {audio.speelt ? <Pause aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </button>
      )}
      {deel && (
        <button type="button" onClick={() => wisselFavoriet(deel.pad)} aria-pressed={bewaard} aria-label="Bewaren bij favorieten" title={bewaard ? 'Bewaard bij favorieten' : 'Bewaren bij favorieten'}>
          <Bookmark aria-hidden="true" />
        </button>
      )}
      {deel && <DeelKnop titel={deel.titel} pad={deel.pad} />}
    </div>
  );
}
