import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { vergrendelScroll } from '../lib/scrollLock';
import { useTerugSluit } from '../lib/terug';
import './gedachtenis.css';

// Klein venster om iets toe te voegen (Gedachtenis: een naam; Heiligen: een heilige). Native dialog: focus blijft erin,
// Escape sluit, de pagina erachter wordt zacht en wazig via ::backdrop. Een klik naast het venster, × of de terugknop
// sluit het. Het venster groeit uit de knop die het opende (`opener`, een selector) en gaat langs dezelfde weg terug
// (gedachtenis.css, .gd-venster); pas na die overgang verdwijnt het uit de pagina.
const SLUITDUUR = 220;

// Sluiten vanuit de inhoud (na Toevoegen, Annuleren): useVensterSluit()
const Sluit = createContext<() => void>(() => {});
// eslint-disable-next-line react-refresh/only-export-components
export const useVensterSluit = () => useContext(Sluit);

export default function Venster({ titel, onder, opener, onKlaar, children }: { titel: string; onder?: string; opener: string; onKlaar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const dicht = useRef(false);
  const sluit = () => {
    if (dicht.current) return;
    dicht.current = true;
    ref.current?.close();
    setTimeout(onKlaar, SLUITDUUR);
  };
  useTerugSluit(true, sluit);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    // Oorsprong van de groei: het midden van de knop, gezien vanuit het venster
    const knop = document.querySelector(opener)?.getBoundingClientRect();
    const v = d.getBoundingClientRect();
    if (knop) d.style.transformOrigin = `${Math.round(knop.left + knop.width / 2 - v.left)}px ${Math.round(knop.top + knop.height / 2 - v.top)}px`;
    d.querySelector('input')?.focus();
    const ontgrendel = vergrendelScroll();
    return () => {
      ontgrendel();
      // Terug op de knop die het opende (een tik op een knop geeft op iPhone geen focus, dus niet activeElement)
      document.querySelector<HTMLElement>(opener)?.focus({ preventScroll: true });
    };
  }, [opener]);
  return (
    <dialog
      ref={ref}
      className="gd-venster"
      aria-labelledby="gd-venster-titel"
      onCancel={(e) => {
        e.preventDefault();
        sluit();
      }}
      // Een tik naast het venster sluit alleen als er nog niets is ingevuld: anders gaat getypte tekst per ongeluk verloren
      onClick={(e) => {
        const ingevuld = [...e.currentTarget.querySelectorAll('input')].some((i) => i.value.trim());
        if (e.target === e.currentTarget && !ingevuld) sluit();
      }}
    >
      <div className="gd-venster-binnen">
        <button type="button" className="gd-venster-sluit" aria-label="Sluiten" onClick={sluit}>
          <X aria-hidden="true" />
        </button>
        <h2 id="gd-venster-titel">{titel}</h2>
        {onder && <p className="gd-venster-onder">{onder}</p>}
        <Sluit.Provider value={sluit}>{children}</Sluit.Provider>
      </div>
    </dialog>
  );
}
