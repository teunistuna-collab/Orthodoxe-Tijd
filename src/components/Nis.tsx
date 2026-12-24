import { useId } from 'react';
import './nis.css';

/** De gouden lijst met boog en kruis van de gebedsnis (24-12-2026). Zet dit als eerste in een vlak met de class `nis`. */
export function NisLijst() {
  const goud = useId();
  return (
    <>
      <span className="nis-lijst" aria-hidden="true" />
      <svg className="nis-boog" viewBox="0 0 124 44" width={124} height={44} aria-hidden="true">
        <defs>
          <linearGradient id={goud} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6dc94" />
            <stop offset="1" stopColor="#c8963c" />
          </linearGradient>
        </defs>
        <path className="nis-boog-vlak" d="M8 30C32 30 36 3.5 62 3.5S92 30 116 30Z" />
        <path className="nis-boog-goud" d="M0 32.5H8C34 32.5 36 3.5 62 3.5S90 32.5 116 32.5H124" stroke={`url(#${goud})`} />
        <path className="nis-boog-rood" d="M0 37.5H8C38 37.5 40 9 62 9S86 37.5 116 37.5H124" />
        <image href="/images/ui/sierkruis.webp" x="51" y="13" width="22" height="22" />
      </svg>
    </>
  );
}
