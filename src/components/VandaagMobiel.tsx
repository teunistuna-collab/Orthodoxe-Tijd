import { hashNu } from '../lib/adres';
import { samenvoegen } from '../lib/gedachtenis';
import { useSyncExternalStore, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { daysBetween, formatKort, type DagInfo } from '../lib/kalender';
import type { HtcLezingRef } from '../lib/htc';
import { roosterMelding, vertaalRef } from '../lib/htc';
import type { VastenGroep } from '../lib/vasten';
import type { Aftelling } from '../lib/aftellen';
import type { CyclusKaart } from '../lib/feestdagen';
import { Kop, Laag, Sierlijn } from './MobielLaag';
import './etmaal-mobiel.css';
import './vandaag-mobiel.css';

// Vandaag op mobiel (mock-up vandaag): onder de bestaande kop een reeks perkamentkaarten. Het pijlgebed staat bovenaan
// als het stille middelpunt van de pagina; een tik opent een rustig scherm om het te bidden (#vandaag/pijlgebed), met
// het gebedssnoer en een kleine link om het aan te passen. Alle gegevens en vensters komen uit Vandaag.tsx; dit
// onderdeel tekent alleen.

const ICONEN = '/images/vandaag/iconen';

type Klik = { href?: string; onClick?: () => void };

/** Een kaart die als link of knop werkt; met modifier-toetsen opent een link gewoon in een nieuw tabblad. */
function Kaart({ href, onClick, className, children }: Klik & { className: string; children: ReactNode }) {
  if (href)
    return (
      <a
        className={className}
        href={href}
        onClick={
          onClick
            ? (e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                onClick();
              }
            : undefined
        }
      >
        {children}
      </a>
    );
  return (
    <button type="button" className={className} onClick={onClick}>
      {children}
    </button>
  );
}

const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const usePijlgebedOpen = () => useSyncExternalStore(volgHash, () => hashNu() === '#vandaag/pijlgebed');

/** Het pijlgebed bidden: een stil, schermvullend venster met alleen het gebed. */
// Achtergrond (18-12-2026; 21-12-2026 het beeld van de Vandaag-banner, zonder lijst): alleen het Christusicoon in de nis, zonder andere iconen, kaarsen of voorwerpen, zodat niets afleidt
function PijlgebedBidden({ pijlgebed }: { pijlgebed: string }) {
  return (
    <Laag className="em-laag vm2-bidden" label="Het pijlgebed">
      <img className="vm2-hoek" src="/images/vandaag/christus-nis.webp" alt="" width={756} height={756} decoding="async" />
      <Kop terug="#vandaag" merk slim />
      <div className="vm2-bidden-vlak">
        <h1 className="vm2-bidden-gebed" tabIndex={-1}>{pijlgebed}</h1>
        <Sierlijn />
        <a className="vm2-bidden-aanpassen" href="#instellingen/pijlgebed">Pas je pijlgebed aan</a>
      </div>
    </Laag>
  );
}

export interface VandaagMobielProps {
  dag: DagInfo;
  /** De liturgische dag (vanaf de vespers de volgende): voor de toon, de periode en de melding bij de lezingen */
  kerkDag: DagInfo;
  /** "Vanaf de vespers: zondag 30 november", of null als de liturgische dag de gewone dag is */
  kerkLabel: string | null;
  pijlgebed: string;
  uur: { titel: string; href: string; onder: string; kernvers: string; open: () => void };
  vasten: { groep: VastenGroep | null; open: () => void };
  feest: { label: string; naam: string; meer: number; open: () => void; naamdagen?: { tekst: string; open: () => void }[] };
  lezingen: { lijst: HtcLezingRef[] | undefined; geladen: boolean; open: () => void; lees: (l: HtcLezingRef) => void };
  ritme: Klik;
  /** De aftelling naar het eerstvolgende grote feest (lib/aftellen.ts) */
  aftelling: Aftelling;
  /** "Vandaag in de cyclus" (lib/feestdagen.ts dagThema); buiten de cycli null */
  cyclus?: CyclusKaart | null;
  /** Het icoon van het feest of de heilige van vandaag (buiten de feesttijd); een tik opent het tropaar of "Over de dag" */
  feestIcoon?: ReactNode;
  /** Tijdens de Pascha- en Geboortecyclus: de betekenis van vandaag (BetekenisVanVandaag), zoals op het web */
  betekenis?: ReactNode;
  /** Tropaar van de dag (feest, Paastijd, Geboorte, Theofanie); null op een dag zonder aangeleverd tropaar */
  tropaar: { soort: string; tekst: string } | null;
  /** Het thema van de weekdag ("Donderdag · De heilige apostelen …"), van de liturgische dag */
  weekthema: string;
  /** De kathisma's van vandaag (lib/psalterlezing.ts) */
  psalter: { metten: string; vespers: string; href: string };
  /** Eigen namen (Gedachtenis), op zaterdag de ontslapenen voorop */
  gedachtenis: { namen: string[]; zaterdag: boolean; /** Gedenkdag van een ontslapene of zielenzaterdag (lib/gedachtenis.ts) */ gedenk: { titel: string; onder: string } | null };
}

export default function VandaagMobiel({ dag, kerkDag, kerkLabel, pijlgebed, uur, vasten, feest, lezingen, ritme, aftelling, betekenis, cyclus, tropaar, weekthema, psalter, gedachtenis, feestIcoon }: VandaagMobielProps) {
  const refs = (lezingen.lijst ?? []).slice(0, 2);
  const tropaarSoort = tropaar?.soort.replace(/^Tropaar( · |$)/, '');
  // De namen zelf in plaats van aantallen (11-12-2026): drie namen, daarna "en N anderen"
  const n = gedachtenis.namen;
  const namenRegel = n.length > 3 ? `${n.slice(0, 3).join(', ')} en ${n.length - 3} ${n.length - 3 === 1 ? 'ander' : 'anderen'}` : samenvoegen(n);
  const bidden = usePijlgebedOpen();
  const duur = cyclus ? daysBetween(cyclus.van, cyclus.tot) + 1 : 0;
  const dagNr = cyclus ? Math.min(duur, Math.max(1, daysBetween(cyclus.van, dag.civil) + 1)) : 0;
  const aftelRegel = aftelling.dagen > 0 ? `Nog ${aftelling.dagen} ${aftelling.dagen === 1 ? 'dag' : 'dagen'} tot ${aftelling.cyclus === 'pascha' ? 'Pascha' : 'de Geboorte'}` : (aftelling.groet?.[0] ?? aftelling.label);
  // De rijen na het vasten: vanaf de vespers in een eigen lijst onder de tussenregel "Vanaf de vespers: …" (die zo geen
  // lijstitem is); anders gewoon in dezelfde lijst
  const liturgischeRijen = (
    <>
      <li>
        <Kaart className="vm2-rij" href="#heiligen" onClick={feest.open}>
          <span className="vm2-icoon" aria-hidden="true">
            <img src={`${ICONEN}/feesten-en-heiligen.webp`} alt="" width={160} height={160} decoding="async" />
          </span>
          <span className="vm2-tekst">
            <h2 className="vm2-label">{feest.label}</h2>
            {/* Zonder "H." (het label zegt al "heiligen") en hooguit drie namen; alle namen staan bij de heiligen van de dag */}
            <b>{feest.naam.replace(/^HH?\. /, '').split(', ').slice(0, 3).join(', ')}</b>
            {feest.meer > 0 && <span>en nog {feest.meer} {feest.meer === 1 ? 'heilige' : 'heiligen'}</span>}
          </span>
          <ChevronRight className="vm2-pijl" aria-hidden="true" />
        </Kaart>
        {/* Onze heiligen: naamdagen van vandaag, morgen en overmorgen, elk een eigen knop naar het leesvenster */}
        {!!feest.naamdagen?.length && (
          <div className="vm2-naamdagen">
            {feest.naamdagen.map((n) => (
              <button key={n.tekst} type="button" className="vm2-naamdag" onClick={n.open}>
                {n.tekst}
                <ChevronRight aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </li>
      <li>
        {/* Schriftlezingen (10-12-2026): elke lezing opent meteen de tekst; "Alle lezingen van de dag" het venster met alle */}
        {refs.length ? (
          <div className="vm2-rij vm2-rij-lezingen">
            <span className="vm2-icoon" aria-hidden="true">
              <img src={`${ICONEN}/schriftlezingen-van-vandaag.webp`} alt="" width={160} height={160} decoding="async" />
            </span>
            <span className="vm2-tekst">
              <h2 className="vm2-label">Schriftlezingen</h2>
              {refs.map((l) => (
                <button key={l.ref + l.tag} type="button" className="vm2-lezing" onClick={() => lezingen.lees(l)}>
                  <b>{vertaalRef(l.ref).replace(/(\d)-(\d)/g, '$1–$2')}</b>
                  <ChevronRight className="vm2-pijl" aria-hidden="true" />
                </button>
              ))}
              <Kaart className="vm2-lezing vm2-lezing-alle" href="#kalender" onClick={lezingen.open}>
                <span>Alle lezingen van de dag</span>
                <ChevronRight className="vm2-pijl" aria-hidden="true" />
              </Kaart>
            </span>
          </div>
        ) : (
          <Kaart className="vm2-rij" href="#kalender" onClick={lezingen.open}>
            <span className="vm2-icoon" aria-hidden="true">
              <img src={`${ICONEN}/schriftlezingen-van-vandaag.webp`} alt="" width={160} height={160} decoding="async" />
            </span>
            <span className="vm2-tekst">
              <h2 className="vm2-label">Schriftlezingen</h2>
              <span>{lezingen.geladen ? roosterMelding(kerkDag.ymd) : 'Lezingen worden geladen…'}</span>
            </span>
            <ChevronRight className="vm2-pijl" aria-hidden="true" />
          </Kaart>
        )}
      </li>
      {dag.civil.getDay() === 0 && (
        <li>
          {/* Op zondag (11-12-2026): de Goddelijke Liturgie, wat er gebeurt en wat het betekent */}
          <Kaart className="vm2-rij" href="#liturgie">
            <span className="vm2-icoon vm2-icoon-rond" aria-hidden="true">
              <img src="/images/liturgie/rond-160.webp" alt="" width={160} height={160} decoding="async" />
            </span>
            <span className="vm2-tekst">
              <h2 className="vm2-label">Vandaag</h2>
              <b>Goddelijke Liturgie</b>
              <span>Wat er gebeurt en wat het betekent</span>
            </span>
            <ChevronRight className="vm2-pijl" aria-hidden="true" />
          </Kaart>
        </li>
      )}
      <li>
        {/* Psalter vandaag (10-12-2026): de kathisma's van de Metten en de Vespers; een tik opent het eerste kathisma */}
        <Kaart className="vm2-rij" href={psalter.href}>
          <span className="vm2-icoon" aria-hidden="true">
            <img src={`${ICONEN}/psalter_lier.webp`} alt="" width={160} height={160} decoding="async" />
          </span>
          <span className="vm2-tekst">
            <h2 className="vm2-label">Psalter vandaag</h2>
            <b>Metten: {psalter.metten}</b>
            <span>Vespers: {psalter.vespers}</span>
          </span>
          <ChevronRight className="vm2-pijl" aria-hidden="true" />
        </Kaart>
      </li>
      <li>
        {/* Het kerkelijk jaar: de periode, met de toon en de aftelling op één regel */}
        <Kaart className="vm2-rij" {...ritme}>
          <span className="vm2-icoon" aria-hidden="true">
            <img src={`${ICONEN}/het-kerkelijk-jaar.webp`} alt="" width={160} height={160} decoding="async" />
          </span>
          <span className="vm2-tekst">
            <h2 className="vm2-label">Het kerkelijk jaar</h2>
            <b>{kerkDag.seizoen}</b>
            {/* Het thema van de weekdag (10-12-2026), zoals op het web */}
            <span>{weekthema}</span>
            {(kerkDag.toon || !cyclus) && <span>{[kerkDag.toon ? `Toon ${kerkDag.toon}` : '', cyclus ? '' : aftelRegel].filter(Boolean).join(' · ')}</span>}
          </span>
          <ChevronRight className="vm2-pijl" aria-hidden="true" />
        </Kaart>
      </li>
    </>
  );

  return (
    <div className="vm2">
      {/* Gebedspaneel (9-12-2026, herontworpen 14-12-2026 zonder aparte actieregels: de pijl is de actie): pijlgebed en huidig gebedsuur samen direct onder de Christusicoon, in één paneel met
          een oudgouden omlijsting en afgeschuinde hoeken. Twee gelijkwaardige rijen op dezelfde assen (tekst, pijl; de
          ronde beelden zijn weg sinds 9-12-2026); elke rij is als geheel één link. */}
      {/* De gebedsnis (24-12-2026): een gouden lijst met een boog en het kruis, als de nis van Christus erboven */}
      <div className="vm2-gebeden">
        <span className="vm2-lijst" aria-hidden="true" />
        <svg className="vm2-boog" viewBox="0 0 124 44" width={124} height={44} aria-hidden="true">
          <defs>
            <linearGradient id="vm2-boog-goud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6dc94" />
              <stop offset="1" stopColor="#c8963c" />
            </linearGradient>
          </defs>
          <path className="vm2-boog-vlak" d="M8 30C32 30 36 3.5 62 3.5S92 30 116 30Z" />
          <path className="vm2-boog-goud" d="M0 32.5H8C34 32.5 36 3.5 62 3.5S90 32.5 116 32.5H124" stroke="url(#vm2-boog-goud)" />
          <path className="vm2-boog-rood" d="M0 37.5H8C38 37.5 40 9 62 9S86 37.5 116 37.5H124" />
          <image href="/images/ui/sierkruis.webp" x="51" y="13" width="22" height="22" />
        </svg>
        <a className="vm2-gebedrij" href="#vandaag/pijlgebed">
          <span className="vm2-gebedtekst">
            <h2 className="vm2-gebedlabel">Pijlgebed</h2>
            <b className="vm2-gebedtitel">{pijlgebed}</b>
          </span>
          <ChevronRight className="vm2-gebedpijl" aria-hidden="true" />
        </a>
        <Sierlijn />
        <Kaart className="vm2-gebedrij" href={uur.href} onClick={uur.open}>
          <span className="vm2-gebedtekst">
            <h2 className="vm2-gebedlabel">Huidige gebedsuur</h2>
            <b className="vm2-gebedtitel">{uur.titel}</b>
            <span className="vm2-gebedonder">{uur.onder}</span>
          </span>
          <ChevronRight className="vm2-gebedpijl" aria-hidden="true" />
        </Kaart>
        {/* Gedachtenis (10-12-2026): de eigen namen van levenden en ontslapenen; op zaterdag de ontslapenen voorop */}
        {/* Op een gedenkdag (3e, 9e, 40e dag, jaardag, zielenzaterdag; spec 2026-12-15) opent de rij het gebed voor de ontslapenen */}
        {/* Op andere dagen één rustige regel (24-12-2026), zodat pijlgebed en gebedsuur voorop staan */}
        <a className={`vm2-gebedrij${gedachtenis.gedenk ? '' : ' is-rustig'}`} href={gedachtenis.gedenk ? '#gedachtenis/ontslapenen' : '#gedachtenis'}>
          <span className="vm2-gebedtekst">
            <h2 className={gedachtenis.gedenk ? 'vm2-gebedlabel' : 'sr-only'}>Gedachtenis</h2>
            {gedachtenis.gedenk ? (
              <>
                <b className="vm2-gebedtitel">{gedachtenis.gedenk.titel}</b>
                <span className="vm2-gebedonder">{gedachtenis.gedenk.onder}</span>
              </>
            ) : (
              <span className="vm2-gebedonder">
                {gedachtenis.zaterdag ? `Gedenk ${namenRegel || 'wie ons zijn voorgegaan'}` : `Bid voor ${namenRegel || 'wie je liefhebt'}`}
              </span>
            )}
          </span>
          <ChevronRight className="vm2-gebedpijl" aria-hidden="true" />
        </a>
        {/* De gebedsregel staat alleen onder Bidden (15-12-2026) */}
      </div>

      {/* Tropaar van de dag (10-12-2026): boven de periode, de tekst zelf om te bidden; alleen als er een tropaar is */}
      {tropaar && (
        <section className="vm2-gloed vm2-tropaar" aria-labelledby="vm2-tropaar-kop">
          <h2 id="vm2-tropaar-kop" className="vm2-gebedlabel">Tropaar van de dag</h2>
          {tropaarSoort && <p className="vm2-tropaar-soort">{tropaarSoort}</p>}
          <p className="vm2-tropaar-tekst">{tropaar.tekst}</p>
        </section>
      )}

      {/* Periode, De liturgische dag en De betekenis van vandaag: elk een eigen vlak (.vm2-gloed) waar in donker een zachte
          goudgloed over valt, als kaarslicht van linksboven (vandaag-mobiel.css) */}
      {/* De actuele kerkelijke periode (9-12-2026): één keer op de pagina, zonder kader (het goud is voor het gebedspaneel).
          Opschrift, titel, datumbereik met "Dag n van m" en een dunne voortgangslijn als de periode meer dan één dag duurt. */}
      {cyclus && (
        <div className="vm2-gloed">
        <a className="vm2-periode" href={cyclus.href}>
          <span className="vm2-gebedtekst">
            <h2 className="vm2-gebedlabel">{cyclus.soort === 'pascha' ? 'Paschacyclus' : 'Geboortecyclus'}</h2>
            <b className="vm2-cyclustitel">{cyclus.periode}</b>
            <span className="vm2-periode-regel">
              {formatKort(cyclus.van)}
              {duur > 1 && ` – ${formatKort(cyclus.tot)} · Dag ${dagNr} van ${duur}`}
            </span>
          </span>
          <ChevronRight className="vm2-gebedpijl" aria-hidden="true" />
          {duur > 1 && (
            <span className="vm2-periode-balk" aria-hidden="true">
              <i style={{ width: `${(dagNr / duur) * 100}%` }} />
            </span>
          )}
        </a>
        </div>
      )}
      {/* Het feest- of heiligenicoon van vandaag onder de kerkelijke periode (18-12-2026; eerder bovenaan het perkament) */}
      {feestIcoon && <div className="vg-feest-icoon-los vm2-feest-icoon">{feestIcoon}</div>}

      {/* Overgang van het gebedsgedeelte (pijlgebed, gebedsuur) naar de liturgische informatie over de dag */}
      <div className="vm2-gloed">
      <div className="vm2-scheiding" role="separator" aria-label="De liturgische dag">
        <Sierlijn />
        <p aria-hidden="true">De liturgische dag</p>
      </div>

      {/* De liturgische dag als rustige lijst (mock-up 13-11-2026): per regel het icoon, een klein label, de hoofdregel en zo
          nodig een onderregel, met een pijl; dunne lijnen ertussen in plaats van losse kaarten */}
      <ul className="vm2-rijen">
        <li>
          <Kaart className="vm2-rij" href="#vasten" onClick={vasten.open}>
            <span className="vm2-icoon" aria-hidden="true">
              {/* Aangeleverde iconen (07-11-2026): wel of geen vasten */}
              <img src={`${ICONEN}/${vasten.groep ? 'wel-vasten' : 'geen-vasten'}.webp`} alt="" width={160} height={160} decoding="async" />
            </span>
            <span className="vm2-tekst">
              <h2 className="vm2-label">Vasten vandaag</h2>
              <b>{dag.vasten.label.replace(' — ', ' · ')}</b>
            </span>
            <ChevronRight className="vm2-pijl" aria-hidden="true" />
          </Kaart>
        </li>
        {!kerkLabel && liturgischeRijen}
      </ul>
      {/* Vanaf de vespers: het vasten hierboven blijft bij vandaag, de rijen hieronder zijn van de volgende dag */}
      {kerkLabel && (
        <>
          <p className="vm2-kerklabel">{kerkLabel}</p>
          <ul className="vm2-rijen vm2-rijen-morgen">{liturgischeRijen}</ul>
        </>
      )}
      </div>

      {betekenis && <div className="vm2-betekenis vm2-gloed">{betekenis}</div>}

      {/* Verantwoording (17-12-2026): het openingsscherm verschijnt maar één keer; hier blijft het instituut zichtbaar */}
      <a className="vm2-verantwoording" href="#bronnen">In samenwerking met het St&nbsp;Irenaeus Orthodox Theologisch&nbsp;Instituut</a>

      {bidden && <PijlgebedBidden pijlgebed={pijlgebed} />}
    </div>
  );
}
