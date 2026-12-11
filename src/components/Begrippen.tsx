import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { begripVan, markeer, type Stuk } from '../lib/begrippen';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import './begrippen.css';

// Aantikbare begrippen in een uitlegtekst (spec woordenlijst): de eerste keer dat een begrip voorkomt is het woord een knop;
// een tik klapt de korte uitleg open direct onder de alinea (geen tweede venster). Alleen alinea's, lijstitems en alinea's na
// een lijst; nooit titel, koppen, citaat, noten of tabellen.

/** De teksten van een venster of laag in leesvolgorde, met een vaste sleutel per tekst. */
function tekstenVan(inhoud: PopupInhoud): [string, string][] {
  return [
    ...inhoud.paragraphs.map((t, i): [string, string] => [`p${i}`, t]),
    ...(inhoud.sections ?? []).flatMap((s, si) => [
      ...(s.paragraphs ?? []).map((t, i): [string, string] => [`s${si}p${i}`, t]),
      ...(s.items ?? []).map((t, i): [string, string] => [`s${si}i${i}`, t]),
      ...(s.after ?? []).map((t, i): [string, string] => [`s${si}a${i}`, t]),
    ]),
  ];
}

// Gezongen woorden tussen aanhalingstekens (“Heilig, heilig, heilig”): met een hoofdletter, dus geen woordverklaring
// zoals “dankzegging”. Een eigen span; de opmaak alleen waar gewenst (Liturgie, etmaal-mobiel.css .bg-gezang).
function gezongen(t: string): ReactNode {
  const delen = t.split(/(“[A-Z][^”]*”)/);
  return delen.length === 1 ? t : delen.map((d, i) => (i % 2 ? <span key={i} className="bg-gezang">{d}</span> : d));
}

export function useBegrippen(inhoud: PopupInhoud | null, aan = true, eigen?: string) {
  // De open uitklap hoort bij één inhoud (herkend aan de titel): wisselt het venster van inhoud, dan is hij vanzelf dicht.
  // Niet aan de objectreferentie: sommige pagina's maken de inhoud bij elke render opnieuw.
  const [open, setOpen] = useState<{ van: string; sleutel: string; id: string } | null>(null);
  const stukken = useMemo(() => {
    if (!aan || !inhoud) return null;
    const lijst = tekstenVan(inhoud);
    const r = markeer(lijst.map(([, t]) => t), eigen);
    return new Map<string, Stuk[]>(lijst.map(([s], i) => [s, r[i]]));
  }, [inhoud, aan, eigen]);
  const isOpen = (sleutel: string, id: string) => !!inhoud && open?.van === inhoud.title && open.sleutel === sleutel && open.id === id;

  const tekst = (sleutel: string, origineel: string): ReactNode => {
    const s = stukken?.get(sleutel);
    if (!s || !inhoud) return gezongen(origineel);
    return s.map((stuk, i) =>
      typeof stuk === 'string' ? (
        <Fragment key={i}>{gezongen(stuk)}</Fragment>
      ) : (
        <button
          key={i}
          type="button"
          className="bg-woord"
          aria-expanded={isOpen(sleutel, stuk.id)}
          aria-label={`${stuk.tekst}, uitleg tonen`}
          onClick={() => setOpen(isOpen(sleutel, stuk.id) ? null : { van: inhoud.title, sleutel, id: stuk.id })}
        >
          {stuk.tekst}
        </button>
      ),
    );
  };

  const uitklap = (sleutel: string): ReactNode => {
    if (!open || open.van !== inhoud?.title || open.sleutel !== sleutel) return null;
    const b = begripVan(open.id);
    if (!b) return null;
    return (
      <div className="bg-uitklap">
        <b>{b.woord}</b>
        {b.concept && <span className="bg-concept">Concept</span>} {b.kort}{' '}
        <a className="bg-meer" href={`#woordenlijst/${b.id}`}>
          Meer in de woordenlijst ›
        </a>
      </div>
    );
  };

  return { tekst, uitklap };
}
