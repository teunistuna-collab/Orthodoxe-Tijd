// De kaars met sierlijn (uitgesneden, transparant; aangeleverd 6-12-2026): onderaan Vandaag, Bidden en Meer.
// Opmaak: .vg-stilte-kaars in Vandaag.css (aan de zijkanten bijgesneden, zodat de kaars groot genoeg is).
export default function KaarsSierlijn({ className = '' }: { className?: string }) {
  return <img className={`vg-stilte-kaars ${className}`.trim()} src="/images/vandaag/kaars-sierlijn-900.webp" srcSet="/images/vandaag/kaars-sierlijn-900.webp 900w, /images/vandaag/kaars-sierlijn-1600.webp 1600w" sizes="(min-width: 960px) 960px, 100vw" alt="" aria-hidden="true" width={1753} height={264} loading="lazy" decoding="async" />;
}
