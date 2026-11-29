import { Moon, Sun } from 'lucide-react';
import { useLeesvoorkeur, wisselDonker } from '../lib/leesvoorkeur';

// Het maantje (spec donkere-modus): rechtsboven in de kopbalk van de hoofdpagina's; één tik wisselt licht en donker voor
// de hele app en onthoudt dat (terug naar "Systeem" in Instellingen).
export default function DonkerKnop({ className = '' }: { className?: string }) {
  const { nacht } = useLeesvoorkeur();
  return (
    <button type="button" className={`donker-knop ${className}`.trim()} onClick={wisselDonker} aria-label="Donkere modus" aria-pressed={nacht}>
      {nacht ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}
