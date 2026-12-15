import type { HexaStrofe } from '../lib/hexapsalm';

/** Strofen van de Hexapsalm: de tekst in de gewone psalmopmaak, liturgische aanwijzingen ("(3x)", "en nogmaals:",
 *  "Eer … Nu en …") kleiner en in rood, zodat ze niet hardop worden gelezen. */
export default function HexaStrofen({ strofen }: { strofen: HexaStrofe[] }) {
  return (
    <div className="pm-verzen lees-tekst gw-hexa">
      {strofen.map((s, i) => (
        // De rode beginletter alleen bij een strofe die met tekst begint, niet bij een aanwijzing
        <div key={i} className={`pm-vers${s.regels[0]?.rubriek ? '' : ' met-initiaal'}`}>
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
