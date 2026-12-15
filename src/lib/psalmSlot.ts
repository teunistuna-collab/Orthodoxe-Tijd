import type { HexaStrofe } from './hexapsalm';

// Wat na een reeks psalmen gezegd wordt (aangeleverd 15-12-2026, ook ingesproken: zie lib/speler.ts, FRAGMENTEN).
// "Eer … Nu en …" voluit (aangeleverd 15-12-2026); "(3x)" is een aanwijzing: klein en rood, net als bij de Hexapsalm.
const EER_NU: HexaStrofe = { regels: [{ tekst: 'Eer aan de Vader, de Zoon en de Heilige Geest.' }, { tekst: 'Nu en altijd, en in de eeuwen der eeuwen, Amen.' }] };
const ALLELUIA: HexaStrofe = { regels: [{ tekst: 'Alleluia, alleluia, alleluia, eer aan U, o God.', na: '(3x)' }] };
const ONTFERM: HexaStrofe = { regels: [{ tekst: 'Heer, ontferm U.', na: '(3x)' }] };

// Elk deel een eigen alinea, zoals aangeleverd (15-12-2026)
/** Na stase 3 van een kathisma en na de drie psalmen van het Eerste, Derde, Zesde en Negende uur */
export const SLOT_PSALMEN: HexaStrofe[] = [EER_NU, ALLELUIA];

/** Na stase 1 en 2 van een kathisma */
export const NA_STASE: HexaStrofe[] = [EER_NU, ALLELUIA, ONTFERM, EER_NU];

/** Dezelfde tekst als losse alinea's in de vorm van het slotgebed (regels, met "(3x)" als aanwijzing) */
export const alsGebed = (strofen: HexaStrofe[]) =>
  strofen.map((s) => ({ regels: s.regels.map((r) => r.tekst ?? ''), herhaal: s.regels[s.regels.length - 1].na }));
