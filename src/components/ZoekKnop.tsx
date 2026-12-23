import { Search } from 'lucide-react';
import { useApp } from '../lib/context';

// Het vergrootglas in de banner van Kalender, Bidden, Ontdek en Meer, op dezelfde plek als op Vandaag: rechtsboven; het
// maantje (DonkerKnop) staat links. Opent het zoekvenster (Zoeken.tsx).
export default function ZoekKnop() {
  const { openZoeken } = useApp();
  return (
    <button type="button" onClick={openZoeken} className="donker-knop is-hoek is-zoek" aria-label="Zoeken">
      <Search aria-hidden="true" />
    </button>
  );
}
