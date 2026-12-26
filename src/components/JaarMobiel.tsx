import { hashNu } from '../lib/adres';
import { useRef, useSyncExternalStore } from 'react';
import { bladerKlik, useBladerIn, useVeegBlader } from '../lib/bladeren';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { JAAR_INFO } from '../lib/cyclusTeksten';
import { useApp } from '../lib/context';
import { bereikLang, formatDag, MAANDEN, volgendeKerkdatum, type Mode } from '../lib/kalender';
import { Kop, Laag, LeesWeergave, PopupTekst, Sierlijn, Verdieping } from './MobielLaag';
import { volgendeVan, vorigeVan } from '../lib/navigatie';
import DeelKnop from './DeelKnop';
import AaKnop from './AaKnop';
import { SIERKRUIS } from './symbolen';
import './etmaal-mobiel.css';
import './week-mobiel.css';
import './paasweg.css';

// Jaar op mobiel (mock-up jaar), zelfde opbouw als Week (WeekMobiel.tsx): 1. overzicht met de tijd van nu, de zes
// seizoenen van het heil, de feesten en de verdieping; 2. een seizoen (#jaar/<tijd>) met banner en de bestaande tekst;
// 3. de verdieping (#jaar/lees/<onderwerp>). Inhoud uit Jaarcyclus.tsx (PERIOD_POPUPS, "De orthodoxe jaarcyclus.docx")
// en lib/cyclusTeksten.ts (JAAR_INFO). Banner van de overzichtspagina: aangeleverd 15-12-2026; elk seizoen heeft sinds 18-12-2026 een eigen banner.

export type JaarTijd = { key: string; label: string; short: string; movable: boolean };
export type JaarTekst = { title: string; subtitle?: string; paragraphs: string[]; highlight?: string };
export type JaarNoot = { tekst: string; kop: string; toon?: string };
type Komend = { id: string; naam: string; onder: string };

const BANNER = { src: '/images/banners/jaar.webp', srcSet: undefined }; // aangeleverd 15-12-2026, 1170 × 960
const VERDIEPING = (Object.keys(JAAR_INFO) as Array<keyof typeof JAAR_INFO>).map((key) => ({ key, titel: JAAR_INFO[key].title }));

// Bestaande pagina's die bij een seizoen horen.
const GEBOORTE = { href: '#geboorte', titel: 'Geboorte', onder: 'Het feest van de Geboorte van Christus' };
const PASCHA = { href: '#pascha', titel: 'Pascha', onder: 'Het feest van de Verrijzenis' };
const VERBONDEN: Record<string, Array<{ href: string; titel: string; onder: string }>> = {
  kersttijd: [GEBOORTE, { href: '#feesten', titel: 'Feesten', onder: 'De Twaalf Grote Feesten' }],
  openbaringstijd: [{ href: '#feesten', titel: 'Feesten', onder: 'De Twaalf Grote Feesten' }],
  vastentijd: [PASCHA, { href: '#vasten', titel: 'Vasten', onder: 'Een weg van gebed en onthouding' }],
  passietijd: [PASCHA],
  paschatijd: [PASCHA],
  pinkstertijd: [PASCHA],
};

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#jaar\/(.+)$/)?.[1] ?? '');

function Overzicht({ tijden, nu, grenzen, komend }: { tijden: JaarTijd[]; nu: string; grenzen: Record<string, [Date, Date]>; komend: Komend }) {
  return (
    <section id="jaar" className="am em wm">
      <div className="em-banner wm-banner">
        <img src={BANNER.src} srcSet={BANNER.srcSet} alt="" width={1170} height={960} decoding="async" />
        <Kop terug="#cycli" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Jaar</h1>
          <p className="am-onder">Het kerkelijk jaar</p>
          <Sierlijn />
        </div>
      </div>
      <div className="em-papier">
        {/* Elk seizoen met het voorwerp uit zijn eigen banner in de gouden lijst van de Paascyclus (public/images/jaar/paneel,
            uitgesneden uit seizoen/) en zijn periode; het seizoen van nu met "nu" en een gouden regel (26-12-2026). Geen aparte kaart voor nu en geen inleidende zin meer: die staat bij Verdieping (review 11-12-2026). */}
        <h2 className="am-label em-kop">De seizoenen van het heil</h2>
        <ol className="em-lijst cy-lijst jm-seizoenen">
          {tijden.map((t) => (
            <li key={t.key}>
              <a className={t.key === nu ? 'is-nu' : undefined} href={`#jaar/${t.key}`} aria-current={t.key === nu ? 'true' : undefined}>
                <span className="pw-paneel"><img src={`/images/jaar/paneel/${t.key}.webp`} alt="" width={240} height={240} decoding="async" /></span>
                <span className="cy-tekst">
                  <b>{t.label}{t.key === nu && <span className="cy-nu"><span className="cy-kruis" aria-hidden="true">{SIERKRUIS}</span>nu</span>}</b>
                  <span>{bereikLang(...grenzen[t.key])}</span>
                </span>
                <ChevronRight className="am-pijl" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
        <h2 className="am-label em-kop">Feesten</h2>
        <ul className="em-lijst wm-lijst">
          <li>
            <a href={`#feesten/${komend.id}`}>
              <span className="wm-dag"><b>{komend.naam}</b><span>{komend.onder}</span></span>
              <ChevronRight className="am-pijl" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href="#feesten">
              <span className="wm-dag"><b>Alle feesten</b></span>
              <ChevronRight className="am-pijl" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href="#pascha">
              <span className="wm-dag"><b>Pascha en de beweeglijke feesten</b></span>
              <ChevronRight className="am-pijl" aria-hidden="true" />
            </a>
          </li>
        </ul>
        <Verdieping items={VERDIEPING} pad="jaar" />
      </div>
    </section>
  );
}

// Een seizoen: banner met de naam en de korte omschrijving, daaronder de bestaande tekst; geen beeld onderaan.
// Een feestregel uit de bron: "8 september — Geboorte van de Moeder Gods."
const FEESTREGEL = /^(\d+ [a-z]+) — (.+)$/;
// Net als de periode in de banner en de rest van de app: de burgerlijke datum voorop, bij de oude kalender de kerkelijke erachter.
const feestDatum = (kerkelijk: string, vanaf: Date | undefined, mode: Mode) => {
  if (mode !== 'oud' || !vanaf) return kerkelijk;
  const [dag, maand] = kerkelijk.split(' ');
  return `${formatDag(volgendeKerkdatum(`${MAANDEN.indexOf(maand) + 1}-${dag}`, vanaf, mode))} · kerkelijk ${kerkelijk}`;
};

function Seizoen({ tijd, tekst, noten, grens, isNu, vorige, volgende, elders }: { tijd: JaarTijd; tekst: JaarTekst; noten: JaarNoot[]; grens?: [Date, Date]; isNu: boolean; vorige: JaarTijd; volgende: JaarTijd; elders: string[] }) {
  const { mode } = useApp();
  const vlakRef = useRef<HTMLDivElement>(null);
  const richting = useBladerIn(vlakRef);
  const veeg = useVeegBlader(vlakRef, `#jaar/${vorige.key}`, `#jaar/${volgende.key}`);
  const feesten = tekst.paragraphs.map((p) => p.match(FEESTREGEL)).filter((m): m is RegExpMatchArray => !!m);
  // Zonder de feestregels, de gedeelde noten en alinea's die bij een andere tijd volledig terugkomen (de vier
  // vastenperioden staan bij Vastentijd).
  const eigen = tekst.paragraphs.filter((p) => !FEESTREGEL.test(p) && !noten.some((n) => n.tekst === p) && !elders.some((q) => q !== p && q.startsWith(p)));
  const gedeeld = noten.filter((n) => tekst.paragraphs.includes(n.tekst));
  const verbonden = VERBONDEN[tijd.key] ?? [];
  return (
    <Laag className={`em-laag em-dienst wm-dagweergave${richting ? ' is-blader' : ''}`} label={tijd.label}>
      <Kop
        terug="#jaar"
        merk
        slim
        rechts={
          <>
            <DeelKnop titel={tijd.label} pad={`jaar/${tijd.key}`} className="am-knopje" />
            <AaKnop />
          </>
        }
      />
      {/* Vegen of de knoppen onderaan: naar de vorige of volgende tijd (lib/bladeren.ts, zoals Week) */}
      <div ref={vlakRef} className="wm-veeg" {...veeg}>
      <div className="em-dienst-beeld wm-dag-beeld">
        {/* Elk seizoen een eigen banner (aangeleverd 18-12-2026, 1170 × 1092, public/images/jaar/seizoen) */}
        <img src={`/images/jaar/seizoen/${tijd.key}.webp`} alt="" width={1170} height={1092} decoding="async" />
        <div className="em-dienst-tekst">
          <h1 className="em-titel" tabIndex={-1}>{tijd.label}</h1>
          {grens && (
            <p className="em-dienst-tijd">
              {isNu && <span className="jm-nu">Nu</span>}
              {bereikLang(grens[0], grens[1])}
            </p>
          )}
          <p className="em-dienst-onder">{tijd.short}</p>
          {tekst.subtitle && <p className="jm-plaats">{tekst.subtitle}</p>}
          <Sierlijn />
        </div>
      </div>
      <article className="wm-tekst jm-tekst lees-vlak">
        <div className="lees-tekst">
          {feesten.length > 0 ? (
            <section>
              <Sierlijn />
              <h2 className="am-label">De feesten</h2>
              <ul className="jm-feesten">
                {feesten.map(([, datum, naam]) => (
                  <li key={datum}>
                    <span className="jm-datum">{feestDatum(datum, grens?.[0], mode)}</span>
                    {naam}
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            tekst.highlight && (
              <section>
                <Sierlijn />
                <h2 className="am-label">Feest</h2>
                <p>{tekst.highlight}</p>
              </section>
            )
          )}
          {eigen.length > 0 && (
            <section>
              <Sierlijn />
              <h2 className="am-label">Betekenis</h2>
              {eigen.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          )}
          {gedeeld.map((n) => (
            <section key={n.kop}>
              <Sierlijn />
              <h2 className="am-label">{n.kop}</h2>
              <p>{n.toon ?? n.tekst}</p>
            </section>
          ))}
          {verbonden.length > 0 && (
            <section>
              <Sierlijn />
              <h2 className="am-label">Verbonden pagina’s</h2>
              {verbonden.map((v) => (
                <a key={v.href} className="em-kaart wm-kalender" href={v.href}>
                  <span className="em-kaart-tekst">
                    <b>{v.titel}</b>
                    <span>{v.onder}</span>
                  </span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              ))}
            </section>
          )}
          <section>
            <Sierlijn />
            <h2 className="am-label">Verdieping</h2>
            <a className="em-kaart wm-kalender" href="#jaar/lees/jaarcyclus">
              <span className="em-kaart-kruis">{SIERKRUIS}</span>
              <span className="em-kaart-tekst">
                <b>{JAAR_INFO.jaarcyclus.title}</b>
                <span>{JAAR_INFO.jaarcyclus.subtitle}</span>
              </span>
              <ChevronRight className="am-pijl" aria-hidden="true" />
            </a>
          </section>
          {/* Verder door het jaar: de vorige en de volgende tijd */}
          <nav className="wm-blader" aria-label="Andere tijden van het jaar">
            <a href={`#jaar/${vorige.key}`} onClick={bladerKlik('vorige')}><ChevronLeft aria-hidden="true" /> {vorige.label}</a>
            <a href={`#jaar/${volgende.key}`} onClick={bladerKlik('volgende')}>{volgende.label} <ChevronRight aria-hidden="true" /></a>
          </nav>
        </div>
      </article>
      </div>
    </Laag>
  );
}

export default function JaarMobiel({ tijden, teksten, noten, nu, grenzen, komend }: { tijden: JaarTijd[]; teksten: Record<string, JaarTekst>; noten: JaarNoot[]; nu: string; grenzen: Record<string, [Date, Date]>; komend: Komend }) {
  const onderdeel = useOnderdeel();
  const [eerste, tweede] = onderdeel.split('/');
  const i = tijden.findIndex((t) => t.key === eerste);
  const tijd = tijden[i];
  const info = eerste === 'lees' && tweede && tweede in JAAR_INFO ? (tweede as keyof typeof JAAR_INFO) : null;
  return (
    <>
      <Overzicht tijden={tijden} nu={nu} grenzen={grenzen} komend={komend} />
      {tijd && (
        <Seizoen
          key={tijd.key}
          tijd={tijd}
          tekst={teksten[tijd.key]}
          noten={noten}
          grens={grenzen[tijd.key]}
          isNu={tijd.key === nu}
          vorige={tijden[(i + tijden.length - 1) % tijden.length]}
          volgende={tijden[(i + 1) % tijden.length]}
          elders={tijden.filter((t) => t.key !== tijd.key).flatMap((t) => teksten[t.key].paragraphs)}
        />
      )}
      {info && (
        <LeesWeergave key={info} volgende={volgendeVan(VERDIEPING, info, 'jaar')} vorige={vorigeVan(VERDIEPING, info, 'jaar')} slim className="em-laag em-lees" titel={JAAR_INFO[info].title} ondertitel={JAAR_INFO[info].subtitle} terug="#jaar" deelPad={`jaar/lees/${info}`} boven={<span className="em-ornament">{SIERKRUIS}</span>}>
          <PopupTekst inhoud={JAAR_INFO[info]} />
        </LeesWeergave>
      )}
    </>
  );
}
