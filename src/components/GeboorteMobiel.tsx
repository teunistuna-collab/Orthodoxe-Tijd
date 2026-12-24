import { hashNu } from '../lib/adres';
import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { geboorteToon } from '../lib/feestdagen';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../lib/context';
import { datumMetKerk, bereikLang, daysBetween, formatLang, hoofdletter, kerkDatum, kerkRegel, kortBereik, type Mode } from '../lib/kalender';
import { geboorteBannerTitel, geboortecyclusVoor, type GeboorteKey, type GeboorteStap } from '../lib/geboortecyclus';
import { BRON_CONCEPT, GEBOORTE_DAGICONEN, GEBOORTE_GEBRUIKEN, GEBOORTE_UITLEG, GEBOORTE_VERDIEPING, GEBOORTE_WEETJES, GEBOORTE_ZONDAGICOON, KERKVADER_PER_PERIODE, KERKVADERS, type GeboorteInfoKey } from '../lib/geboorteInhoud';
import type { PopupInhoud } from '../lib/cyclusTeksten';
import { Kop, Laag, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import { NisLijst } from './Nis';
import { AftelKaart, InfoRegels, Rij } from './CyclusMobiel';
import { SIERKRUIS } from './symbolen';
import { bladerKlik, useBladerIn, useVeegBlader } from '../lib/bladeren';
import './etmaal-mobiel.css';
import './geboorte-mobiel.css';
import './week-mobiel.css';

// De Geboortecyclus op mobiel (mock-up geboorte), opbouw zoals Etmaal en Week:
// 1. #geboorte: hero met het geboorte-icoon, de aftelling en "Vandaag in de Geboortecyclus";
// 2. #geboorte/cyclus: de twaalf perioden als lijst (geen ronde iconen; de huidige met een gouden streep);
// 3. #geboorte/<periode>: een periode met banner, informatieregels, betekenis en gerelateerde dagen; de Geboorte van
//    Christus zelf als hoogfeest; 4. #geboorte/<periode>/lees en #geboorte/lees/<onderwerp>: de leesweergave.
// Gegevens uit lib/geboortecyclus.ts en lib/geboorteInhoud.ts (concepten, als zodanig gemarkeerd). Beelden: aangeleverd op
// 26-10-2026 (public/images/geboorte), alleen verkleind.

const BEELD = '/images/geboorte';
const beeld = (naam: string) => ({ src: `${BEELD}/${naam}-800.webp`, srcSet: `${BEELD}/${naam}-800.webp 800w, ${BEELD}/${naam}-1200.webp 1200w` });
const CONCEPT = `${BRON_CONCEPT}.`;
const isDag = (s: GeboorteStap) => s.van.getTime() === s.tot.getTime();
const meerOver = (s: GeboorteStap) => `Lees meer over deze ${isDag(s) ? 'dag' : 'periode'}`;
// Overal de burgerlijke datum, zoals op de hoofdpagina; bij de oude kalender de kerkelijke eronder (10-12-2026)
const bereik = (s: GeboorteStap) => bereikLang(s.van, s.tot);
const kerkBereik = (s: GeboorteStap, mode: Mode) => (mode === 'oud' ? `kerkelijk ${bereikLang(kerkDatum(s.van, mode), kerkDatum(s.tot, mode))}` : null);

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#geboorte\/(.+)$/)?.[1] ?? '');

// Elke periode een eigen banner (aangeleverd 20-12-2026, 1170 × 1092, public/images/geboorte/stap); tijdens de hoogfeesten
// en hun nafeest ook bovenaan de hoofdpagina.
const stapBeeld = (k: GeboorteKey) => `/images/geboorte/stap/${k}.webp`;
const FEESTTIJD: GeboorteKey[] = ['geboorte', 'nafeest', 'theofanie', 'nafeest-theofanie'];

function Banner({ src, children }: { src: string; children: ReactNode }) {
  return (
    <div className="gm-banner">
      <img src={src} alt="" width={1170} height={1092} decoding="async" />
      <div className="gm-banner-tekst">{children}</div>
    </div>
  );
}

// 1. Hoofdscherm
function Hoofd({ stappen, huidige, dagenTot, groet }: { stappen: GeboorteStap[]; huidige: GeboorteKey | null; dagenTot: number; groet: string | null }) {
  const { vandaag, mode } = useApp();
  const stap = huidige ? stappen.find((s) => s.key === huidige)! : null;
  const eerste = stappen[0];
  const volgende = stap ? stappen[stappen.indexOf(stap) + 1] : undefined;
  // Buiten de cyclus is de aftelling de enige kaart; in de cyclus is de aftelling een regel in de kaart van vandaag en volgt
  // alleen op en na het feest de groet als eigen kaart (10-12-2026)
  const aftel = (
    <AftelKaart
      label={dagenTot > 0 ? 'Op weg naar de Geboorte' : huidige === 'geboorte' ? 'Vandaag is de Geboorte van Christus' : (stap?.label ?? 'De Geboorte van Christus')}
      dagen={dagenTot}
      onder="Tot de heilige Geboorte van Christus"
      groet={[groet ?? 'Christus wordt geboren, verheerlijkt Hem!']}
      href={dagenTot > 0 ? '#geboorte/cyclus' : `#geboorte/${huidige ?? 'geboorte'}`}
    />
  );
  return (
    <section id="geboorte" className={`am gm${stap ? ` gb-${geboorteToon(stap.key)}` : ''}`}>
      <Banner src={huidige && FEESTTIJD.includes(huidige) ? stapBeeld(huidige) : '/images/banners/geboorte.webp'}>
        <Kop terug="#cycli" merk />
        <div className="gm-titels">
          <h1 className="em-titel">Geboorte</h1>
          <p className="am-onder">Het Licht komt in de wereld</p>
          <Sierlijn />
        </div>
      </Banner>
      <div className="gm-papier">
        {/* De aftelling: het gedeelde onderdeel (CyclusMobiel.tsx), ook op Pascha en Vandaag */}
        {!stap && aftel}

        {stap && (
          <div className="gm-kaart gm-vandaag nis">
            <NisLijst />
            <h2 className="gm-kaart-titel">Vandaag in de Geboortecyclus</h2>
            <p className="gm-datumregel">{hoofdletter(formatLang(vandaag))}</p>
            <p className="kerk-regel">{kerkRegel(vandaag, mode)}</p>
            <p className="gm-periode">{stap.label}</p>
            <p className="gm-bereik">{bereik(stap)}</p>
            <p className="gm-tekst">{stap.short}</p>
            {dagenTot > 0 && <p className="gm-aftelregel">Nog {dagenTot} {dagenTot === 1 ? 'dag' : 'dagen'} tot de Geboorte</p>}
            <InfoRegels datum={vandaag} mode={mode} />
            <a className="k-knop is-breed gm-knop" href={`#geboorte/${stap.key}`}>{meerOver(stap)} <ChevronRight aria-hidden="true" /></a>
          </div>
        )}
        {stap && dagenTot <= 0 && aftel}

        <h2 className="am-label gm-kop">De Geboortecyclus</h2>
        <ul className="gm-lijst">
          {!stap && <Rij href={`#geboorte/${eerste.key}`} titel={eerste.label} onder={`Begint over ${daysBetween(vandaag, eerste.van)} ${daysBetween(vandaag, eerste.van) === 1 ? 'dag' : 'dagen'} · ${datumMetKerk(eerste.van, mode, false)}`} />}
          {volgende && <Rij href={`#geboorte/${volgende.key}`} titel={volgende.label} onder={`Volgende · ${bereik(volgende)}`} />}
          <Rij href="#geboorte/cyclus" titel="Alle perioden" onder="Van verwachting tot openbaring" />
        </ul>

        <h2 className="am-label gm-kop">Verdieping</h2>
        <ul className="gm-lijst">
          {GEBOORTE_VERDIEPING.map((v) => <Rij key={v.key} href={`#geboorte/lees/${v.key}`} titel={v.title} onder={v.intro} />)}
        </ul>
      </div>
      <img className="gm-slot" src={beeld('kerstkaarsen').src} srcSet={beeld('kerstkaarsen').srcSet} sizes="100vw" alt="" width={1672} height={941} loading="lazy" decoding="async" />
    </section>
  );
}

// 2. Overzicht van de cyclus
function Overzicht({ stappen, huidige }: { stappen: GeboorteStap[]; huidige: GeboorteKey | null }) {
  // Tijdens de cyclus staat de periode van nu bij het openen direct in beeld (zonder animatie), zoals bij Pascha
  const papier = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    papier.current?.querySelector('.gm-rij.is-nu')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);
  return (
    <Laag className="em-laag gm-laag gm-overzicht" label="De Geboortecyclus">
      {/* Smalle banner van de hoofdpagina (21-12-2026); het merk alleen op de hoofdpagina (10-12-2026) */}
      <div className="gm-banner is-smal">
        <img src="/images/banners/geboorte.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug="#geboorte" merk={false} slim />
      </div>
      <div ref={papier} className="gm-laag-papier">
        <h1 className="gm-laag-titel" tabIndex={-1}>De Geboortecyclus</h1>
        <p className="gm-laag-onder">Van verwachting tot openbaring</p>
        <Sierlijn />
        <ul className="gm-lijst gm-dagen">
          {stappen.map((s) => <Rij key={s.key} href={`#geboorte/${s.key}`} datum={kortBereik(s.van, s.tot)} titel={s.label} onder={s.short} nu={s.key === huidige} />)}
        </ul>
        {/* Geen "Over de Geboortecyclus" hier: "De menswording" staat al onder Verdieping op de hoofdpagina (10-12-2026) */}
      </div>
    </Laag>
  );
}

// 3. Een periode (de Geboorte van Christus als hoogfeest)
function Periode({ stap, stappen }: { stap: GeboorteStap; stappen: GeboorteStap[] }) {
  const { mode } = useApp();
  const feest = stap.key === 'geboorte' || stap.key === 'theofanie';
  const i = stappen.findIndex((s) => s.key === stap.key);
  const verwant = [stappen[i - 1], stappen[i + 1]].filter((s): s is GeboorteStap => !!s);
  // Bladeren naar de vorige of volgende periode (vegen of de rijen onderaan), zoals bij Pascha (lib/bladeren.ts)
  const vlakRef = useRef<HTMLDivElement>(null);
  const richting = useBladerIn(vlakRef);
  const veeg = useVeegBlader(vlakRef, stappen[i - 1] && `#geboorte/${stappen[i - 1].key}`, stappen[i + 1] && `#geboorte/${stappen[i + 1].key}`);
  const kerk = kerkBereik(stap, mode);
  return (
    <Laag className={`em-laag gm-laag gm-periodelaag gb-${geboorteToon(stap.key)}${feest ? ' is-feest' : ''}${richting ? ' is-blader' : ''}`} label={stap.label}>
      {/* Het merk alleen op de hoofdpagina (10-12-2026) */}
      <Kop terug="#geboorte/cyclus" slim />
      <div ref={vlakRef} className="gm-veeg" {...veeg}>
      <Banner src={stapBeeld(stap.key)}>
        <span />
      </Banner>
      <div className="gm-laag-papier">
        <span className="gm-ornament" aria-hidden="true">{SIERKRUIS}</span>
        <h1 className="gm-laag-titel" tabIndex={-1}>{stap.label}</h1>
        <p className="gm-laag-onder">{bereik(stap)}</p>
        {kerk && <p className="kerk-regel">{kerk}</p>}
        <Sierlijn />
        {stap.key === 'geboorte' && <p className="gm-feestgroet">Christus wordt geboren,<br />verheerlijkt Hem!</p>}
        <p className="gm-tekst gm-midden">{stap.short}</p>
        <InfoRegels datum={stap.van} mode={mode} />
        <h2 className="gm-sectie">Betekenis</h2>
        <p className="gm-tekst">{GEBOORTE_UITLEG[stap.key]}</p>
        <p className="gm-concept">{CONCEPT}</p>
        <a className="k-knop is-breed gm-knop gm-knop-breed" href={`#geboorte/${stap.key}/lees`}>{meerOver(stap)} <ChevronRight aria-hidden="true" /></a>
        <h2 className="gm-sectie">Verder in de Geboortecyclus</h2>
        <ul className="gm-lijst gm-dagen">
          {verwant.map((s) => {
            const r = stappen.indexOf(s) < i ? 'vorige' : 'volgende';
            return <Rij key={s.key} href={`#geboorte/${s.key}`} titel={s.label} onder={`${r === 'vorige' ? 'Vorige' : 'Volgende'} · ${bereik(s)}`} onClick={bladerKlik(r)} />;
          })}
        </ul>
      </div>
      </div>
    </Laag>
  );
}

/** Leesweergave van een periode, met bladeren naar de vorige en volgende (vegen of de knoppen onderaan): het venster blijft
 *  staan en alleen de tekst schuift opzij in (10-12-2026). */
function LeesPeriode({ stap, vorige, volgende, mode }: { stap: GeboorteStap; vorige?: GeboorteStap; volgende?: GeboorteStap; mode: Mode }) {
  const vlakRef = useRef<HTMLElement>(null);
  const richting = useBladerIn(vlakRef);
  const veeg = useVeegBlader(vlakRef, vorige && `#geboorte/${vorige.key}/lees`, volgende && `#geboorte/${volgende.key}/lees`);
  const inhoud = periodeInhoud(stap, mode);
  return (
    <LeesWeergave slim className={`em-laag em-lees gm-lees${richting ? ' is-blader' : ''}`} vlak={{ ref: vlakRef, ...veeg }} titel={stap.label} ondertitel={bereik(stap)} terug={`#geboorte/${stap.key}`} deelPad={`geboorte/${stap.key}`} boven={<>{inhoud.image && <img className="gm-lees-icoon" src={inhoud.image.src} alt={inhoud.image.alt} decoding="async" />}<span className="em-ornament">{SIERKRUIS}</span></>}>
      <PopupTekst inhoud={inhoud} />
      {/* Verder lezen: de vorige en de volgende periode */}
      <nav className="wm-blader gm-blader" aria-label="Andere perioden">
        {vorige ? <a href={`#geboorte/${vorige.key}/lees`} onClick={bladerKlik('vorige')}><ChevronLeft aria-hidden="true" /> {vorige.label}</a> : <span />}
        {volgende && <a href={`#geboorte/${volgende.key}/lees`} onClick={bladerKlik('volgende')}>{volgende.label} <ChevronRight aria-hidden="true" /></a>}
      </nav>
    </LeesWeergave>
  );
}

/** Leesweergave van een periode: uitleg, icoon (indien aangeleverd), weetje, woord van de kerkvaders en gebruiken. */
function periodeInhoud(stap: GeboorteStap, mode: Mode): PopupInhoud {
  const kerk = kerkDatum(stap.van, mode);
  const md = `${kerk.getUTCMonth() + 1}-${kerk.getUTCDate()}`;
  const icoon = stap.key === 'geboorte' ? { bestand: '', naam: 'Ikoon van de Geboorte van Christus' } : stap.key === 'voorouders' || stap.key === 'vaders' ? GEBOORTE_ZONDAGICOON : GEBOORTE_DAGICONEN[md];
  const vader = KERKVADERS[KERKVADER_PER_PERIODE[stap.key]];
  const gebruik = GEBOORTE_GEBRUIKEN[stap.key];
  return {
    title: stap.label,
    image: icoon ? { src: icoon.bestand ? `/images/feesten/${icoon.bestand}` : '/images/feesten/kerst.jpg', alt: icoon.naam } : undefined,
    paragraphs: [GEBOORTE_UITLEG[stap.key]],
    sections: [
      { heading: 'Weetje', paragraphs: [GEBOORTE_WEETJES[stap.key]] },
      { heading: 'Woord van de kerkvaders', paragraphs: [`„${vader.tekst}”`, `Bron: ${vader.bron}.`] },
      ...(gebruik ? [{ heading: gebruik.soort, paragraphs: [gebruik.tekst] }] : []),
      { note: CONCEPT },
    ],
  };
}

export default function GeboorteMobiel({ info }: { info: Record<GeboorteInfoKey, PopupInhoud> }) {
  const { vandaag, mode } = useApp();
  const onderdeel = useOnderdeel();
  const cyclus = useMemo(() => geboortecyclusVoor(vandaag, mode), [vandaag, mode]);
  const [eerste, tweede] = onderdeel.split('/');
  const i = cyclus.stappen.findIndex((s) => s.key === eerste);
  const stap = cyclus.stappen[i];
  const vorige = cyclus.stappen[i - 1];
  const volgende = cyclus.stappen[i + 1];
  const onderwerp = eerste === 'lees' && tweede && tweede in info ? (tweede as GeboorteInfoKey) : null;
  return (
    <>
      <Hoofd stappen={cyclus.stappen} huidige={cyclus.huidige} dagenTot={cyclus.dagenTotGeboorte} groet={cyclus.huidige ? geboorteBannerTitel(vandaag, mode) : null} />
      {eerste === 'cyclus' && <Overzicht stappen={cyclus.stappen} huidige={cyclus.huidige} />}
      {stap && !tweede && <Periode key={stap.key} stap={stap} stappen={cyclus.stappen} />}
      {stap && tweede === 'lees' && (
        <LeesPeriode key={stap.key} stap={stap} vorige={vorige} volgende={volgende} mode={mode} />
      )}
      {onderwerp && (
        <LeesWeergave key={onderwerp} slim className="em-laag em-lees" titel={info[onderwerp].title} ondertitel={GEBOORTE_VERDIEPING.find((v) => v.key === onderwerp)?.intro} terug="#geboorte" deelPad={`geboorte/lees/${onderwerp}`} boven={<span className="em-ornament">{SIERKRUIS}</span>}>
          <PopupTekst inhoud={info[onderwerp]} />
        </LeesWeergave>
      )}
    </>
  );
}
