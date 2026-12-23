import { useEffect, useState, type CSSProperties } from 'react';
import { lichtOp } from '../lib/daglicht';
import './daglicht.css';

const nu = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};

/** Het zonlicht op de nis van Vandaag, volgens de klok; ligt in .vg-kop-achter over het bannerbeeld. Alleen decoratie. */
export default function Daglicht() {
  const [uur, setUur] = useState(nu);
  useEffect(() => {
    const ververs = () => setUur(nu());
    const klok = window.setInterval(ververs, 60_000);
    // Terug in de app na een pauze: meteen het licht van nu
    document.addEventListener('visibilitychange', ververs);
    return () => {
      window.clearInterval(klok);
      document.removeEventListener('visibilitychange', ververs);
    };
  }, []);

  const l = lichtOp(uur);
  const stijl = {
    '--zon': l.zon, '--wand': l.wand, '--kleur': l.kleur, '--om': l.om, '--icoon': l.icoon, '--kern': l.kern, '--lamp': l.lamp,
    '--lucht': `${l.lr} ${l.lg} ${l.lb}`,
  } as CSSProperties;
  return (
    <div className="daglicht" style={stijl} aria-hidden="true">
      <div className="dl-beeld">
        <div className="dl-wand" />
        <div className="dl-wand dl-om" />
        <svg className="dl-raster dl-zon" viewBox="0 0 1536 1024" style={{ color: `rgb(${l.r} ${l.g} ${l.b})` }}>
          <defs>
            <filter id="dl-zacht" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
            <radialGradient id="dl-gloed">
              <stop stopColor="currentColor" stopOpacity=".34" />
              <stop offset=".5" stopColor="currentColor" stopOpacity=".16" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={`translate(${l.x} ${l.y})`}>
            <circle r="400" fill="url(#dl-gloed)" />
            {/* Licht door een boogvenster met kruisroede */}
            <path transform={`skewY(${l.schuin}) scale(.82)`} opacity={l.venster} fill="currentColor" filter="url(#dl-zacht)" d="M-13-26V-168C-60-164-100-120-100-60V-26ZM13-26V-168C60-164 100-120 100-60V-26ZM-13 0V160H-100V0ZM13 0V160H100V0Z" />
          </g>
        </svg>
        <div className="dl-icoon" />
        <div className="dl-raster dl-nacht" />
        <div className="dl-raster dl-lamp" />
      </div>
    </div>
  );
}
