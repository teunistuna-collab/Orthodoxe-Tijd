import { PSALMEN } from './psalmen';
import { speel, useSpeler, wissel } from './speler';

// Afspelen van een psalm-opname via de ene speler van de app (lib/speler.ts): nooit twee opnames tegelijk.
// Voor plekken die nog een bron (audioSrc) doorgeven in plaats van een psalmnummer.
export function usePsalmAudio(src: string | undefined) {
  const s = useSpeler();
  const nr = src ? PSALMEN.find((p) => p.audioSrc === src)?.septuagintNumber : undefined;
  const deze = !!nr && s.lijst.length === 1 && s.lijst[0] === nr;
  return {
    beschikbaar: !!nr,
    speelt: deze && s.speelt,
    positie: 0,
    duur: 0,
    wissel: () => {
      if (!nr) return;
      if (deze) wissel();
      else speel([nr], 'Psalter');
    },
  };
}
