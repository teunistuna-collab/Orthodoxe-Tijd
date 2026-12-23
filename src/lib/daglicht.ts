// Het licht op de nis van de Vandaag-banner volgt het etmaal (23-12-2026, naar het voorbeeld "De nis als zonnewijzer",
// zonder de uurcijfers): 's morgens valt de zon van links binnen, 's middags van rechts, 's nachts geeft alleen de lamp licht.
const NAMEN = ['uur', 'x', 'y', 'r', 'g', 'b', 'zon', 'venster', 'schuin', 'wand', 'kleur', 'om', 'icoon', 'lr', 'lg', 'lb', 'kern', 'lamp'] as const;
export type Licht = Record<(typeof NAMEN)[number], number>;

// Per tijdstip; daartussen loopt het vloeiend over. x en y in beeldpunten van het voorbeeld (1536 x 1024).
// De zon staat dichter bij de nis dan in het voorbeeld (daar 320 tot 1230): de banner is smaller en het raamlicht viel er anders buiten.
// uur | zon x,y | zonkleur | zonkracht | venster | schuinte | wand | kleur | rechts | icoon | nachtlucht | kern | lamp
const STANDEN: number[][] = [
  [0, 768, 900, 70, 80, 110, 0, 0, 0, 0.95, 0.7, 0.5, 1.05, 70, 92, 165, 0.1, 1],
  [4, 425, 760, 70, 80, 110, 0, 0, 26, 0.95, 0.7, 0.1, 1.05, 78, 98, 165, 0.12, 0.95],
  [5, 425, 700, 95, 85, 105, 0.5, 0, 26, 1.05, 0.7, 0, 1.05, 128, 128, 180, 0.3, 0.8],
  [6, 425, 560, 105, 95, 100, 0.8, 0.9, 24, 1.1, 0.8, 0, 1.08, 222, 192, 196, 0.7, 0.55],
  [9, 425, 270, 72, 102, 112, 0.85, 1, 16, 1.2, 0.88, 0, 1.12, 255, 248, 236, 1, 0.3],
  [12, 768, 60, 70, 85, 95, 0.85, 0, 0, 1.3, 0.8, 0.5, 1.2, 255, 253, 246, 1, 0.15],
  [15, 1111, 270, 85, 98, 92, 0.85, 1, -16, 1.2, 0.95, 1, 1.12, 255, 238, 214, 1, 0.3],
  [18, 1111, 560, 98, 84, 72, 0.85, 1, -24, 1.08, 0.88, 1, 1.06, 235, 182, 160, 0.7, 0.65],
  [19.5, 1111, 640, 105, 72, 85, 0.5, 0.3, -26, 1, 0.85, 1, 1.05, 150, 130, 175, 0.35, 0.85],
  [21, 1111, 600, 85, 100, 125, 0.6, 0.75, -26, 1, 0.7, 1, 1.05, 92, 112, 180, 0.15, 0.95],
  [24, 768, 900, 70, 80, 110, 0, 0, 0, 0.95, 0.7, 0.5, 1.05, 70, 92, 165, 0.1, 1],
];

/** Het licht op `uur` uren na middernacht (0 tot 24, bv. 9.5) */
export function lichtOp(uur: number): Licht {
  const j = STANDEN.findIndex((s) => s[0] > uur);
  const a = STANDEN[j - 1], b = STANDEN[j];
  const deel = (uur - a[0]) / (b[0] - a[0]);
  return Object.fromEntries(NAMEN.map((n, i) => [n, +(a[i] + (b[i] - a[i]) * deel).toFixed(3)])) as Licht;
}
