import './laadregels.css';

/** Rustig laden (26-12-2026): zachte regels op het blad op de plek waar de tekst komt. Ze verschijnen pas na een kwart seconde,
 *  zodat er niets flitst als de tekst er meteen is. Een schermlezer hoort `melding`. */
export default function Laadregels({ melding = 'De tekst wordt geladen…', regels = 7, pagina }: { melding?: string; regels?: number; pagina?: boolean }) {
  return (
    <div className={`laadregels${pagina ? ' is-pagina' : ''}`} role="status">
      <span className="sr-only">{melding}</span>
      {Array.from({ length: regels }, (_, i) => <i key={i} aria-hidden="true" />)}
    </div>
  );
}
