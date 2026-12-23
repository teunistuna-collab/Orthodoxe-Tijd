// De indeling van een gebedstekst (23-12-2026), voor components/Gebedstekst.tsx. De tekst zelf blijft letterlijk: hier
// wordt alleen gegroepeerd. scripts/gebedsvorm.check.ts bewaakt dat elk woord blijft staan.
//   lege regel in de bron          nieuw gebed of couplet
//   regel met spaties ervoor       vervolg van de regel erboven (springt in)
//   regel met drie of meer spaties het antwoord op een bede ("Heer ontferm u."); daarna begint een nieuwe bede

export interface GebedRegel {
  tekst: string;
  soort?: 'in' | 'antwoord';
}
export interface GebedGroep {
  regels: GebedRegel[];
  /** Begint bij een psalm of ode met een rode letter; niet bij een korte regel als "Heer, ontferm u (12x)" */
  initiaal: boolean;
  /** "driemaal": de groep staat in de bron zo vaak achter elkaar en wordt één keer getoond */
  herhaal?: string;
}

/** Rode beginletters zijn alleen voor psalmen en oden, niet voor gebeden (23-12-2026) */
export const isPsalmOfOde = (titel: string) => /^(psalm|ode)\b/i.test(titel);

const MAAL: Record<number, string> = { 2: 'tweemaal', 3: 'driemaal' };

/** Een rij regels die in haar geheel een paar keer achter elkaar staat: één keer, met het aantal */
function vouw(regels: string[]): { regels: string[]; keer: number } {
  const n = regels.length;
  for (let u = 1; u <= n / 2; u++) if (n % u === 0 && regels.every((r, i) => r === regels[i % u])) return { regels: regels.slice(0, u), keer: n / u };
  return { regels, keer: 1 };
}

const isAntwoord = (regel: string) => /^\s{3}/.test(regel);

export function gebedsvorm(tekst: string, uitschrijven = false): GebedGroep[] {
  return tekst.split(/\n\s*\n/).flatMap((alinea) => {
    const beden: string[][] = [[]];
    const regels = alinea.split('\n').filter((r) => r.trim());
    regels.forEach((r, i) => {
      if (i && isAntwoord(regels[i - 1]) && !isAntwoord(r)) beden.push([]);
      beden[beden.length - 1].push(r);
    });
    return beden.filter((b) => b.length).flatMap((bede) => {
      const { regels: eenmaal, keer } = vouw(bede);
      const groep: GebedGroep = {
        regels: eenmaal.map((r) => ({ tekst: r.trim(), soort: isAntwoord(r) ? 'antwoord' : /^\s/.test(r) ? 'in' : undefined })),
        initiaal: !(eenmaal.length === 1 && /^.{1,30}\(\d+x\)$/.test(eenmaal[0].trim())),
      };
      if (keer === 1) return [groep];
      return uitschrijven ? Array.from({ length: keer }, () => groep) : [{ ...groep, herhaal: MAAL[keer] ?? `${keer} maal` }];
    });
  });
}
