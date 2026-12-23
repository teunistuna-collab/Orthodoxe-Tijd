import { gebedsvorm } from '../lib/gebedsvorm';
import { useLeesvoorkeur } from '../lib/leesvoorkeur';
import './gebedstekst.css';

// Het Griekse woord nous blijft onvertaald en staat cursief (zoals bij Louth en Behr; aangegeven 18-12-2026)
const metNous = (regel: string) => regel.split(/\b(nous)\b/).map((deel, k) => (k % 2 ? <i key={k}>{deel}</i> : deel));

/** Een gebedstekst, overal in dezelfde vorm (23-12-2026): elk gebed, elke bede en elk couplet een groep,
 *  afgebroken regels springen in. `initialen`: rode beginletters, alleen voor psalmen en oden (isPsalmOfOde;
 *  ::first-letter, dus een schermlezer leest het woord heel). `ruim`: meer
 *  lucht tussen de gebeden (Begingebeden). `alleHaakjes`: alles tussen haakjes is een aanwijzing (Communie), anders
 *  alleen "(3x)". */
export default function Gebedstekst({ tekst, ruim, initialen, alleHaakjes }: { tekst: string; ruim?: boolean; initialen?: boolean; alleHaakjes?: boolean }) {
  const { herhalingen } = useLeesvoorkeur();
  const aanwijzing = alleHaakjes ? /(\([^()]*\))/ : /(\(\d+x\))/;
  return (
    <div className={ruim ? 'gt is-ruim' : 'gt'}>
      {gebedsvorm(tekst, herhalingen).map((g, i) => (
        <p key={i} className={initialen && g.initiaal ? 'gt-groep met-initiaal' : 'gt-groep'}>
          {g.regels.map((r, j) => (
            <span key={j} className={r.soort ? `gt-regel is-${r.soort}` : 'gt-regel'}>
              {r.tekst.split(aanwijzing).map((d, k) => (k % 2 ? <span key={k} className="gt-aanwijzing">{d}</span> : metNous(d)))}
              {g.herhaal && j === g.regels.length - 1 && <> <span className="gt-aanwijzing">{g.herhaal}</span></>}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
