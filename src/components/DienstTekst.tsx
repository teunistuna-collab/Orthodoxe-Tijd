import { useEffect, useState } from 'react';
import type { ServiceMapping } from '../lib/etmaal';
import { leesPdfTekst, pdfTekstUitCache, type PdfLine } from './dienstPdf';

// De diensttekst uit de PDF van een dienst, opgemaakt zoals in het dienstvenster op desktop (UrenCyclus.tsx): regels met
// hun inspringing, nieuwe alinea na een korte regel die met een leesteken eindigt; het kernvers bovenaan valt weg omdat
// het al apart staat.
export default function DienstTekst({ dienst }: { dienst: ServiceMapping }) {
  const url = dienst.pdf;
  const [geladen, setGeladen] = useState<{ url: string; pages: PdfLine[][] | null } | null>(null);
  const pages = pdfTekstUitCache(url) ?? (geladen?.url === url ? geladen.pages : undefined);
  useEffect(() => {
    if (pdfTekstUitCache(url)) return;
    let actief = true;
    leesPdfTekst(url)
      .then((p) => actief && setGeladen({ url, pages: p }))
      .catch(() => actief && setGeladen({ url, pages: null }));
    return () => {
      actief = false;
    };
  }, [url]);

  if (pages === undefined) return <p className="etmaal-pdf-melding">De tekst wordt geladen…</p>;
  if (pages === null)
    return (
      <p className="etmaal-pdf-melding">
        De tekst kon niet worden geladen.{' '}
        <a href={url} target="_blank" rel="noreferrer" className="underline">
          Open de PDF
        </a>
      </p>
    );
  return (
    <div className="etmaal-pdf">
      {pages.map((paginaRegels, pageIndex) => {
        const kernversRegels = 1 + dienst.kernvers.verses.length;
        const lines = pageIndex === 0 && paginaRegels[0]?.text.startsWith('Psalm Kernvers') ? paginaRegels.slice(kernversRegels) : paginaRegels;
        if (lines.length === 0) return null;
        const minX = Math.min(...lines.map((line) => line.x));
        const langste = Math.max(...lines.map((line) => line.text.length));
        // Regels van één alinea worden één lopende alinea; een nieuwe alinea na een korte regel die met een leesteken
        // eindigt (zoals voorheen). Een afgebroken woord ("ver-") wordt weer heel. De tekst zelf verandert niet.
        const alineas: { tekst: string; inspring: number }[] = [];
        lines.forEach((line, lineIndex) => {
          const vorige = lines[lineIndex - 1];
          const nieuweAlinea = !vorige || (vorige.text.length < langste * 0.7 && /[.!?:”"’)]$/.test(vorige.text));
          const tekst = line.text.trim();
          if (nieuweAlinea || !alineas.length) alineas.push({ tekst, inspring: Math.min(48, Math.max(0, (line.x - minX) / 2)) });
          else {
            const laatste = alineas[alineas.length - 1];
            laatste.tekst = /[a-zà-ÿ]-$/i.test(laatste.tekst) ? laatste.tekst.slice(0, -1) + tekst : `${laatste.tekst} ${tekst}`;
          }
        });
        // Een heel lange alinea (meer dan ~700 tekens, op een telefoon 15+ regels) wordt bij een zinseinde in gelijke stukken
        // van hooguit ~500 tekens verdeeld (17-12-2026, met de gebruiker afgesproken); de tekst zelf verandert niet.
        const delen = alineas.flatMap((a) => (a.tekst.length > 700 ? splitsAlinea(a.tekst).map((tekst) => ({ ...a, tekst })) : [a]));
        return (
          <div key={`${url}-${pageIndex}`} className="etmaal-pdf-pagina">
            {delen.map((a, i) => (
              <p key={i} className={i > 0 ? 'etmaal-pdf-alinea' : undefined} style={a.inspring ? { paddingLeft: `${a.inspring}px` } : undefined}>
                {/* Alleen de LXX-nummering: "Psalm 103 (104)" wordt "Psalm 103" (ook als het over twee regels liep) */}
                {a.tekst.replace(/(Psalm(?:en)? \d+) ?\(\d+\)/g, '$1')}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** Verdeel een lange alinea in ongeveer gelijke stukken, alleen na een zinseinde (een woord van 2+ letters, dan . ! of ?
 *  en een hoofdletter erna), zodat afkortingen als "Luk." of "o.a." niet breken. */
function splitsAlinea(tekst: string): string[] {
  const zinnen = tekst.split(/(?<=[a-zà-ÿ)”’"]{2}[.!?])\s+(?=[A-Z“‘"(])/);
  const doel = tekst.length / Math.ceil(tekst.length / 500);
  const stukken: string[] = [];
  let huidig = '';
  for (const zin of zinnen) {
    if (huidig && huidig.length + zin.length / 2 > doel) {
      stukken.push(huidig);
      huidig = zin;
    } else huidig = huidig ? `${huidig} ${zin}` : zin;
  }
  // Een te kort slotstuk (één losse zin) hoort bij het vorige stuk
  if (huidig && stukken.length && huidig.length < doel / 2) stukken[stukken.length - 1] += ` ${huidig}`;
  else if (huidig) stukken.push(huidig);
  return stukken;
}
