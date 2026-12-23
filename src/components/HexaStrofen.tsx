import type { HexaStrofe } from '../lib/hexapsalm';

/** Strofen van de Hexapsalm: de tekst in de gewone psalmopmaak, liturgische aanwijzingen ("(3x)", "en nogmaals:",
 *  "Eer … Nu en …") kleiner en in rood, zodat ze niet hardop worden gelezen.
 *  `initialen`: rode beginletters, alleen voor de psalm zelf, niet voor de gebeden eromheen (23-12-2026). */
export default function HexaStrofen({ strofen, initialen }: { strofen: HexaStrofe[]; initialen?: boolean }) {
  return (
    <div className="pm-verzen lees-tekst gw-hexa">
      {strofen.map((s, i) => (
        // De rode beginletter alleen bij een strofe die met tekst begint, niet bij een aanwijzing of het alleluja na de psalm
        <div key={i} className={`pm-vers${initialen && !s.regels[0]?.rubriek && !s.regels[0]?.tekst?.startsWith('Allelu') ? ' met-initiaal' : ''}`}>
          <p>
            {s.regels.map((r, j) => (
              <span key={j} className={r.inspring ? 'is-in' : undefined}>
                {r.rubriek && <span className="gw-rubriek">{r.rubriek}</span>}
                {r.rubriek && r.tekst && ' '}
                {r.tekst}
                {r.na && <span className="gw-rubriek"> {r.na}</span>}
              </span>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}
