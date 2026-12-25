import { hashNu } from '../lib/adres';
import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../lib/context';
import { datumMetKerk, daysBetween, formatDag, formatKort, formatLang, hoofdletter, kerkRegel } from '../lib/kalender';
import { paascyclusVoor, type Paascyclus, type StapKey } from '../lib/paascyclus';
import { PAASCYCLUS } from '../lib/feesten';
import { PASCHA_DAGICONEN, PERIODE_POPUPS, STAP_INHOUD } from '../lib/paascyclusTeksten';
import { PASCHA_INFO } from '../lib/cyclusTeksten';
import { Kop, Laag, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import { NisLijst } from './Nis';
import { AftelKaart, InfoRegels, Rij } from './CyclusMobiel';
import { KaarsVerf, PaaswegStap } from './Paasweg';
import { SIERKRUIS } from './symbolen';
import { useBlijftOnder } from '../lib/sluiten';
import { bladerKlik, useBladerIn, useVeegBlader } from '../lib/bladeren';
import './etmaal-mobiel.css';
import './geboorte-mobiel.css';
import './pascha-mobiel.css';

// De Paschacyclus op mobiel (mock-up 12_pascha), dezelfde opbouw als de Geboortecyclus (GeboorteMobiel.tsx):
// 1. #pascha: banner met het icoon van de Verrijzenis, de aftelling (gedeeld met Geboorte en Vandaag) en "Vandaag in de
//    Paschacyclus"; 2. #pascha/cyclus: de tien perioden met hun datum; 3. #pascha/<periode>: banner, plaats, betekenis,
//    liturgische informatie en "Over deze periode"; Pascha zelf als hoogfeest; 4. #pascha/lees/<onderwerp>: verdieping.
// Alles uit bestaande gegevens: lib/paascyclus.ts (perioden en datums), lib/paascyclusTeksten.ts (uitleg en iconen),
// lib/cyclusTeksten.ts (PASCHA_INFO) en lib/feesten.ts (toelichting en troparion van Pascha). De sfeer van de pagina volgt
// de periode (pascha-mobiel.css): sober in de Grote Vasten, verstild in de Goede Week, licht rond Pascha.

type Stap = Paascyclus['stappen'][number];
type InfoKey = keyof typeof PASCHA_INFO;

const PASCHA_FEEST = PAASCYCLUS.find((f) => f.id === 'pascha');
const GROET = ['Christus is opgestaan!', 'Hij is waarlijk opgestaan!'];
const VERDIEPING: Array<{ key: InfoKey; titel: string }> = [
  { key: 'wat', titel: 'Wat is Pascha?' },
  { key: 'cyclus', titel: 'De Paschacyclus' },
  { key: 'betekenis', titel: 'De betekenis in ons leven' },
  { key: 'tradities', titel: 'Tradities en viering' },
];
const INLEIDING = 'Van de voorbereidende vasten tot Pinksteren: één beweging van dood naar nieuw leven.';

// Banners: bij elke periode de icoon die ook in het overzicht staat (25-12-2026; bronnen: Paasweg.tsx), bij Pascha zelf het
// aangeleverde beeld van de Verrijzenis.
const VERRIJZENIS = { src: '/images/vandaag/pascha-verrijzenis-800.webp', srcSet: '/images/vandaag/pascha-verrijzenis-800.webp 800w, /images/vandaag/pascha-verrijzenis-1600.webp 1600w', icoon: false };
const ICOON: Record<Exclude<StapKey, 'pascha'>, string> = {
  voorbereiding: '/images/feesten/tollenaar.webp',
  'grote-vasten': '/images/feesten/orthodoxie.webp',
  lazarus: '/images/feesten/lazarus.webp',
  palmzondag: '/images/feesten/palmzondag.webp',
  'goede-week': '/images/feesten/grote-zaterdag.webp',
  'lichte-week': '/images/feesten/lichte-vrijdag.webp',
  paastijd: '/images/feesten/thomas.webp',
  hemelvaart: '/images/feesten/hemelvaart.webp',
  pinksteren: '/images/feesten/pinksteren.webp',
};
const bannerVoor = (k: StapKey) => (k === 'pascha' ? VERRIJZENIS : { src: ICOON[k], srcSet: undefined, icoon: true });

/** De sfeer van een periode: sober, verstild of feestelijk (alleen kleur en licht, zie pascha-mobiel.css). */
const SFEER: Record<StapKey, string> = {
  voorbereiding: 'is-voorbereiding', 'grote-vasten': 'is-vasten', lazarus: 'is-vasten', palmzondag: 'is-vasten', 'goede-week': 'is-goede-week',
  pascha: 'is-pascha', 'lichte-week': 'is-pascha', paastijd: 'is-paastijd', hemelvaart: 'is-paastijd', pinksteren: 'is-pinksteren',
};

const bereik = (s: Stap) => (s.van.getTime() === s.tot.getTime() ? formatKort(s.van) : `${formatKort(s.van)} – ${formatKort(s.tot)}`);
/** Met het jaartal erbij als de periode niet in het lopende jaar valt (eind oktober: "21 feb – 14 mrt 2027"). */
const bereikMetJaar = (s: Stap, jaar: number) => (s.tot.getUTCFullYear() !== jaar ? `${bereik(s)} ${s.tot.getUTCFullYear()}` : bereik(s));

// De tien perioden in drie delen (alleen een indeling voor het overzicht; volgorde en datums uit lib/paascyclus.ts).
const DELEN: Array<{ titel: string; keys: StapKey[] }> = [
  { titel: 'Voorbereiding en Grote Vasten', keys: ['voorbereiding', 'grote-vasten', 'lazarus', 'palmzondag'] },
  { titel: 'Goede Week en Pascha', keys: ['goede-week', 'pascha', 'lichte-week'] },
  { titel: 'Paastijd tot Pinksteren', keys: ['paastijd', 'hemelvaart', 'pinksteren'] },
];
const eersteAlinea = (k: StapKey) => STAP_INHOUD[k].sections?.[0]?.paragraphs?.[0] ?? STAP_INHOUD[k].paragraphs[0] ?? '';

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#pascha\/(.+)$/)?.[1] ?? '');

function Banner({ beeld, children, className = '' }: { beeld: ReturnType<typeof bannerVoor>; children?: ReactNode; className?: string }) {
  return (
    <div className={`gm-banner pm2-banner${beeld.icoon ? ' is-icoon' : ''} ${className}`}>
      <img src={beeld.src} srcSet={beeld.srcSet} sizes="100vw" alt="" decoding="async" />
      <div className="gm-banner-tekst">{children}</div>
    </div>
  );
}

// 1. Hoofdscherm
function Hoofd({ cyclus }: { cyclus: Paascyclus }) {
  const { vandaag, mode } = useApp();
  const stap = cyclus.huidige ? cyclus.stappen.find((s) => s.key === cyclus.huidige)! : null;
  const eerste = cyclus.stappen[0];
  const sfeer = stap ? SFEER[stap.key] : '';
  // Na Pascha (t/m Pinksteren) is er niets meer af te tellen: de feestgroet, met de naam van de periode als label.
  const label = cyclus.dagenTotPascha > 0 ? 'Op weg naar Pascha' : cyclus.offset === 0 ? 'Vandaag is het heilige Pascha' : (stap?.label ?? 'Pascha');
  // In de periode staat "Vandaag in de Paschacyclus" bovenaan en volgt de aftelling (of de groet) eronder
  const aftel = (
    <AftelKaart
      label={label}
      dagen={cyclus.dagenTotPascha}
      onder="Tot de heilige Verrijzenis van Christus"
      voet="Een weg van vasten, gebed en verwachting."
      groet={GROET}
      href={cyclus.offset === 0 ? '#pascha/pascha' : '#pascha/cyclus'}
    />
  );
  return (
    <section id="pascha" className={`am gm pm2 ${sfeer}`}>
      <Banner beeld={{ src: '/images/banners/pascha.webp', srcSet: undefined, icoon: false }} className="is-hoofd">
        <Kop terug="#cycli" merk />
        <div className="gm-titels">
          <h1 className="em-titel">Pascha</h1>
          <p className="am-onder">Van het Kruis naar de Verrijzenis</p>
          <Sierlijn />
        </div>
      </Banner>
      <div className="gm-papier">
        {!stap && aftel}

        {/* Binnen de cyclus: de periode van vandaag met de kleur en het vasten van vandaag. Daarbuiten (het grootste deel van
            het jaar) eerlijk de eerstvolgende periode, zonder de gegevens van vandaag erbij (die horen niet bij die periode). */}
        {stap ? (
          <div className="gm-kaart gm-vandaag nis">
            <NisLijst />
              <h2 className="gm-kaart-titel">Vandaag in de Paschacyclus</h2>
              <p className="gm-datumregel">{hoofdletter(formatLang(vandaag))}</p>
              <p className="kerk-regel">{kerkRegel(vandaag, mode)}</p>
              <p className="gm-periode">{stap.label}</p>
              <p className="gm-bereik">{bereik(stap)}</p>
              <p className="gm-tekst">{stap.short}</p>
              <InfoRegels datum={vandaag} mode={mode} />
              <a className="k-knop is-breed gm-knop" href={`#pascha/${stap.key}`}>Lees meer over deze periode <ChevronRight aria-hidden="true" /></a>
          </div>
        ) : (
          // Buiten de cyclus is de aftelling tot Pascha de enige kaart; de eerstvolgende periode is een rij (10-12-2026)
          <h2 className="am-label gm-kop">De Paschacyclus</h2>
        )}
        {stap && aftel}

        <ul className="gm-lijst pm2-naar-cyclus">
          {!stap && <Rij href={`#pascha/${eerste.key}`} titel={eerste.label} onder={`Begint over ${daysBetween(vandaag, eerste.van)} ${daysBetween(vandaag, eerste.van) === 1 ? 'dag' : 'dagen'} · ${datumMetKerk(eerste.van, mode, false)}`} />}
          <Rij href="#pascha/cyclus" titel="De tien perioden" onder="Van de voorbereidende zondagen tot Pinksteren" />
        </ul>

        <h2 className="am-label gm-kop">Meer over Pascha</h2>
        <ul className="gm-lijst">
          {VERDIEPING.map((v) => <Rij key={v.key} href={`#pascha/lees/${v.key}`} titel={v.titel} onder={PASCHA_INFO[v.key].subtitle ?? ''} />)}
        </ul>
      </div>
    </section>
  );
}

// 2. De Paschacyclus
function Overzicht({ cyclus }: { cyclus: Paascyclus }) {
  const { vandaag } = useApp();
  // Het jaar één keer bovenaan (het jaar van Pascha), de data in de lijst zonder jaar (10-12-2026)
  const jaar = cyclus.stappen.find((s) => s.key === 'pascha')!.van.getUTCFullYear();
  // Tijdens de cyclus staat de periode van nu bij het openen direct in beeld (zonder animatie)
  const papier = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    papier.current?.querySelector('.pw-stap.is-nu')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);
  return (
    <Laag className="em-laag gm-laag gm-overzicht pm2-laag" label="De Paschacyclus">
      {/* Smalle banner van de hoofdpagina (21-12-2026) */}
      <div className="gm-banner is-smal">
        <img src="/images/banners/pascha.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug="#pascha" merk={false} slim />
      </div>
      <div ref={papier} className="gm-laag-papier">
        <h1 className="gm-laag-titel" tabIndex={-1}>De Paschacyclus</h1>
        <p className="gm-laag-onder">Pascha {jaar}{cyclus.dagenTotPascha > 0 && ` · nog ${cyclus.dagenTotPascha} ${cyclus.dagenTotPascha === 1 ? 'dag' : 'dagen'}`}</p>
        <Sierlijn />
        <p className="gm-tekst gm-midden">{INLEIDING}</p>
        <KaarsVerf />
        {DELEN.map((d) => (
          <section key={d.titel} aria-label={d.titel}>
            <h2 className="am-label pm2-sectie pm2-deel">{d.titel}</h2>
            <ul className="pw-lijst">
              {d.keys.map((k) => cyclus.stappen.find((s) => s.key === k)!).map((s) => <PaaswegStap key={s.key} stap={s} bereik={bereik(s)} vandaag={vandaag} cyclus={cyclus} />)}
            </ul>
          </section>
        ))}
        {/* Geen "Meer over Pascha" hier: de hoofdpagina heeft die lijst al en Terug gaat daarheen (10-12-2026) */}
      </div>
    </Laag>
  );
}

// 3. Een periode; Pascha zelf als hoogfeest
function Periode({ stap, cyclus }: { stap: Stap; cyclus: Paascyclus }) {
  const { mode, vandaag } = useApp();
  const i = cyclus.stappen.findIndex((s) => s.key === stap.key);
  const verwant = [cyclus.stappen[i - 1], cyclus.stappen[i + 1]].filter((s): s is Stap => !!s);

  const feest = stap.key === 'pascha';
  const icoon = PASCHA_DAGICONEN[stap.offsetRange[0]];
  const inhoud = STAP_INHOUD[stap.key];
  const verder = (inhoud.sections ?? []).flatMap((s) => s.paragraphs ?? []).slice(1, 3);
  const isVandaag = feest && vandaag.getTime() === stap.van.getTime();
  // Bladeren naar de vorige of volgende periode (vegen of de rijen onderaan): de periode schuift in, de laag blijft staan
  const vlakRef = useRef<HTMLDivElement>(null);
  const vorige = cyclus.stappen[i - 1];
  const volgende = cyclus.stappen[i + 1];
  const richting = useBladerIn(vlakRef);
  const veeg = useVeegBlader(vlakRef, vorige && `#pascha/${vorige.key}`, volgende && `#pascha/${volgende.key}`);
  return (
    <Laag className={`em-laag gm-laag gm-periodelaag pm2-laag ${SFEER[stap.key]}${feest ? ' is-feest' : ''}${richting ? ' is-blader' : ''}`} label={stap.label}>
      {/* Het merk alleen op de hoofdpagina (10-12-2026) */}
      <Kop terug="#pascha/cyclus" slim />
      <div ref={vlakRef} className="gm-veeg" {...veeg}>
      <Banner beeld={bannerVoor(stap.key)} className={feest ? 'is-hoogfeest' : ''}>
        {feest ? (
          <p className="pm2-groet">„{GROET[0]}”<br />„{GROET[1]}”</p>
        ) : (
          <div className="gm-titels" aria-hidden="true">
            <p className="em-titel">{stap.label}</p>
            <p className="am-onder">{bereikMetJaar(stap, vandaag.getUTCFullYear())}</p>
          </div>
        )}
      </Banner>
      <div className="gm-laag-papier">
        {feest ? (
          <>
            <span className="gm-ornament" aria-hidden="true">{SIERKRUIS}</span>
            <h1 className="gm-laag-titel" tabIndex={-1}>{isVandaag ? 'Vandaag is het heilige Pascha' : 'Het heilige Pascha'}</h1>
            <p className="gm-laag-onder">{formatDag(stap.van)} {stap.van.getUTCFullYear()}</p>
            <Sierlijn />
            {PASCHA_FEEST?.toelichting && <p className="gm-tekst">{PASCHA_FEEST.toelichting}</p>}
            <InfoRegels datum={stap.van} mode={mode} />
            {PERIODE_POPUPS.pascha.highlight && (
              <>
                <h2 className="am-label pm2-sectie">Uit de liturgie</h2>
                <blockquote className="pm2-hymne">„{PERIODE_POPUPS.pascha.highlight}”</blockquote>
                <p className="gm-concept">Tropaar van Pascha; eigen Nederlandse weergave (zie Bronnen).</p>
              </>
            )}
            <a className="k-knop is-breed gm-knop gm-knop-breed" href="#pascha/lees/wat">Lees meer over Pascha <ChevronRight aria-hidden="true" /></a>
          </>
        ) : (
          <>
            <h1 className="sr-only" tabIndex={-1}>{stap.label}, {bereikMetJaar(stap, vandaag.getUTCFullYear())}</h1>
            <h2 className="am-label pm2-sectie">Plaats in de Paschacyclus</h2>
            <p className="gm-tekst">
              {stap.label} ({bereik(stap)} {stap.tot.getUTCFullYear()}) is de {i + 1}e van de tien perioden van de Paschacyclus: {stap.short.charAt(0).toLowerCase() + stap.short.slice(1)}.
            </p>
            <h2 className="am-label pm2-sectie">Betekenis</h2>
            <p className="gm-tekst">{eersteAlinea(stap.key)}</p>
            <h2 className="am-label pm2-sectie">Liturgische informatie</h2>
            <InfoRegels datum={stap.van} mode={mode} />
            {(verder.length > 0 || (icoon && !icoon.periode)) && (
              <>
                <h2 className="am-label pm2-sectie">Over deze periode</h2>
                {verder.map((p, j) => <p key={j} className="gm-tekst">{p}</p>)}
                {icoon && !icoon.periode && (
                  <p className="gm-tekst">
                    <b>{icoon.naam}.</b> {icoon.betekenis}{icoon.schrift ? ` (${icoon.schrift})` : ''}
                  </p>
                )}
              </>
            )}
            <a className="k-knop is-breed gm-knop gm-knop-breed" href={`#pascha/${stap.key}/lees`}>Lees de volledige tekst <ChevronRight aria-hidden="true" /></a>
          </>
        )}
        {/* De cyclus als een weg: de vorige en de volgende periode */}
        <h2 className="am-label pm2-sectie">Verder in de Paschacyclus</h2>
        <ul className="gm-lijst gm-dagen">
          {verwant.map((s) => {
            const r = cyclus.stappen.indexOf(s) < i ? 'vorige' : 'volgende';
            return (
              <li key={s.key}>
                <a className="gm-rij" href={`#pascha/${s.key}`} onClick={bladerKlik(r)}>
                  <span className="gm-rij-tekst">
                    <b>{s.label}</b>
                    <span>{r === 'vorige' ? 'Vorige periode' : 'Volgende periode'} · {bereik(s)}</span>
                  </span>
                  <ChevronRight className="am-pijl" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      </div>
    </Laag>
  );
}

export default function PaschaMobiel() {
  const { vandaag } = useApp();
  const onderdeel = useOnderdeel();
  const cyclus = useMemo(() => paascyclusVoor(vandaag), [vandaag]);
  const [eerste, tweede] = onderdeel.split('/');
  const stap = cyclus.stappen.find((s) => s.key === eerste);
  const info = eerste === 'lees' && tweede && tweede in PASCHA_INFO ? (tweede as InfoKey) : null;
  // Wat je opende blijft onder een diepere laag staan, zodat Terug er zonder flits en op dezelfde plek weer is (25-12-2026)
  const metCyclus = useBlijftOnder(eerste === 'cyclus', !!stap);
  const metPeriode = useBlijftOnder(!!stap && !tweede, !!stap && tweede === 'lees');
  return (
    <>
      <Hoofd cyclus={cyclus} />
      {metCyclus && <Overzicht cyclus={cyclus} />}
      {/* key: elke periode een eigen venster, zodat hij bovenaan opent en de focus op de titel komt */}
      {stap && metPeriode && <Periode key={stap.key} stap={stap} cyclus={cyclus} />}
      {stap && tweede === 'lees' && (
        <LeesWeergave key={`lees-${stap.key}`} slim className="em-laag em-lees" titel={stap.label} ondertitel={bereik(stap)} terug={`#pascha/${stap.key}`} deelPad={`pascha/${stap.key}`} boven={<span className="em-ornament">{SIERKRUIS}</span>}>
          <PopupTekst inhoud={STAP_INHOUD[stap.key]} />
        </LeesWeergave>
      )}
      {info && (
        <LeesWeergave key={info} slim className="em-laag em-lees" titel={PASCHA_INFO[info].title} ondertitel={PASCHA_INFO[info].subtitle} terug="#pascha" deelPad={`pascha/lees/${info}`} boven={<span className="em-ornament">{SIERKRUIS}</span>}>
          <PopupTekst inhoud={PASCHA_INFO[info]} />
        </LeesWeergave>
      )}
    </>
  );
}
