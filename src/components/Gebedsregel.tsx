import { hashNu, naarAdres } from '../lib/adres';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, X } from 'lucide-react';
import { GEBEDEN, type Gebed } from '../lib/gebeden';
import { AANTALLEN, JEZUSGEBED, KORT, SAMENSTELLEN, type Stap, MAX_ONDERDELEN, MOMENTEN, gebedVan, korteTitel, type Moment, type Onderdeel } from '../lib/gebedsregel';
import { bewaarRegel, useGebedsregel } from '../lib/gebedsregelOpslag';
import { SLOTGEBED } from '../lib/gebedsweg';
import { Kop, LeesWeergave, Sierlijn } from './MobielLaag';
import { SIERKRUIS } from './symbolen';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './meer-mobiel.css';
import './gebeden-mobiel.css';
import './gedachtenis.css';

// Persoonlijke gebedsregel (spec docs/superpowers/specs/2026-12-15-gebedsregel-design.md). #gebedsregel: samenstellen;
// #gebedsregel/<moment> en /<n>: bidden in het gebedsscherm (Gebedshoek.tsx), elk gebed een stap, daarna het slotgebed.
// Er wordt niets bijgehouden: geen vinkjes, geen voortgang, geen geschiedenis.
const NAAM: Record<Moment, string> = { ochtend: 'Ochtend', avond: 'Avond' };
// Groepen in het keuzemenu, in deze volgorde
const CATEGORIE: Record<Gebed['categorie'], string> = { ochtend: 'Ochtend', avond: 'Avond', dagelijks: 'Dagelijks', akathisten: 'Akathisten', liturgisch: 'Liturgisch', vasten: 'Vasten', pascha: 'Pascha' };
/** Net weggehaald, om terug te zetten */
type Weg = { moment: Moment; i: number; onderdeel: Onderdeel; titel: string };


type Bid = { moment: Moment | 'kort'; stap: number };
/** Hoe vaak, zoals in de tekst van de H. Serafim: driemaal, eenmaal */
const KEER: Record<number, string> = { 1: 'Eenmaal', 3: 'Driemaal' };

const leesBid = (): Bid | null => {
  const m = hashNu().match(/^#gebedsregel\/(ochtend|avond|kort)(?:\/(\d+))?$/);
  return m ? { moment: m[1] as Bid['moment'], stap: Math.max(1, Number(m[2] ?? 1)) } : null;
};

// Bidden in de leesweergave, zoals de gebeden op de Gebeden-pagina (15-12-2026): perkament, geen foto en geen kaarsen.
// Elk gebed een eigen blad met Volgende en Vorige; het laatste blad is het slotgebed.
function Bidscherm({ moment, stap, onderdelen }: Bid & { onderdelen: Stap[] }) {
  const adres = (n: number) => (n === 1 ? `#gebedsregel/${moment}` : `#gebedsregel/${moment}/${n}`);
  const n = Math.min(stap, onderdelen.length + 1);
  const titelVan = (k: number) => (k > onderdelen.length ? 'Slotgebed' : korteTitel(gebedVan(onderdelen[k - 1].gebed)!));
  const o = onderdelen[n - 1];
  const g = o && gebedVan(o.gebed)!;
  return (
    <LeesWeergave
      key={n}
      className="em-laag em-lees gbm-lees"
      titel={titelVan(n)}
      ondertitel={`${moment === 'kort' ? 'Korte regel van de H. Serafim' : `Je ${moment}gebed`} · ${n} van ${onderdelen.length + 1}`}
      onder={
        n !== 1 ? undefined : moment === 'kort' ? (
          'Voor wie weinig tijd heeft: driemaal het Onze Vader, driemaal Wees gegroet, Moeder Gods en eenmaal de Geloofsbelijdenis.'
        ) : (
          <a href="#gebedsregel/kort">Weinig tijd? Bid de korte regel</a>
        )
      }
      terug="#vandaag"
      slim
      deelPad="gebedsregel"
      boven={<span className="em-ornament">{SIERKRUIS}</span>}
      volgende={n <= onderdelen.length ? { href: adres(n + 1), titel: titelVan(n + 1) } : { href: '#vandaag', titel: 'Terug naar Vandaag', label: 'Amen' }}
      vorige={n > 1 ? { href: adres(n - 1), titel: titelVan(n - 1) } : undefined}
    >
      {g ? (
        <>
          {g.tekst.split(/\n\s*\n/).map((alinea, i) => (
            <p key={i} className="gbm-gebedstekst">
              {alinea}
            </p>
          ))}
          {o.keer && o.keer > 1 && <p className="gbm-gebedstekst gr-aantal">{KEER[o.keer] ?? `${o.keer} keer`}</p>}
          {o.aantal && (
            <p className="gbm-gebedstekst gr-aantal">
              {o.aantal} keer · <a href="#adem/bidden">Tellen met het gebedssnoer</a>
            </p>
          )}
        </>
      ) : (
        SLOTGEBED.map((a) => (
          <p key={a.regels[0]} className="gbm-gebedstekst">
            {a.regels.join('\n')}
            {a.herhaal && ` ${a.herhaal}`}
          </p>
        ))
      )}
    </LeesWeergave>
  );
}

function MomentBlok({ moment, onderdelen, wijzig, onWeg }: { moment: Moment; onderdelen: Onderdeel[]; wijzig: (o: Onderdeel[]) => void; onWeg: (w: Weg) => void }) {
  // Volgorde en weghalen pas na Wijzig (zoals een lijst in iOS): gewoon bekeken blijft de regel rustig
  const [open, setOpen] = useState(false);
  const bewerk = open && onderdelen.length > 0;
  const verplaats = (i: number, d: -1 | 1) => {
    const o = [...onderdelen];
    [o[i], o[i + d]] = [o[i + d], o[i]];
    wijzig(o);
  };
  const vrij = GEBEDEN.filter((g) => !onderdelen.some((o) => o.gebed === g.id));
  const groepen = (Object.keys(CATEGORIE) as Gebed['categorie'][]).filter((c) => vrij.some((g) => g.categorie === c));
  return (
    <div className="gr-moment">
      <div className="gr-kop">
        <h2 className="ov-label">{NAAM[moment]}</h2>
        {onderdelen.length > 0 && (
          <button type="button" className="oh-bewerk gr-wijzig" aria-pressed={bewerk} onClick={() => setOpen(!bewerk)}>
            {bewerk ? 'Klaar' : 'Wijzig'}
          </button>
        )}
      </div>
      {onderdelen.length > 0 && !bewerk && (
        <a className="k-knop is-breed" href={`#gebedsregel/${moment}`}>
          <span>
            Bid je {NAAM[moment].toLowerCase()}gebed
            <small>
              {onderdelen.length} {onderdelen.length === 1 ? 'gebed' : 'gebeden'}
            </small>
          </span>
        </a>
      )}
      {onderdelen.length ? (
        <ul className="oh-lijst">
          {onderdelen.map((o, i) => {
            const titel = korteTitel(gebedVan(o.gebed)!);
            return (
              <li key={o.gebed} className="oh-rij gr-rij">
                <span className="gd-naam">
                  <b>{titel}</b>
                  {o.gebed === JEZUSGEBED && (
                    <span className="gd-lijstkeuze gd-groepkeuze gr-aantallen" role="group" aria-label={`Aantal keer ${titel}`}>
                      {AANTALLEN.map((n) => (
                        <button key={n} type="button" aria-pressed={o.aantal === n} onClick={() => wijzig(onderdelen.map((x, j) => (j === i ? { ...x, aantal: n } : x)))}>
                          {n}
                        </button>
                      ))}
                    </span>
                  )}
                </span>
                {bewerk && (
                  <>
                <button type="button" className="oh-bewerk gr-icoon" aria-label={`${titel} omhoog`} disabled={i === 0} onClick={() => verplaats(i, -1)}>
                  <ChevronUp aria-hidden="true" />
                </button>
                <button type="button" className="oh-bewerk gr-icoon" aria-label={`${titel} omlaag`} disabled={i === onderdelen.length - 1} onClick={() => verplaats(i, 1)}>
                  <ChevronDown aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="oh-bewerk gr-icoon gr-weg"
                  aria-label={`${titel} weghalen`}
                  onClick={() => {
                    wijzig(onderdelen.filter((_, j) => j !== i));
                    onWeg({ moment, i, onderdeel: o, titel });
                  }}
                >
                  <X aria-hidden="true" />
                </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="oh-leeg">Nog geen gebeden. Kies hieronder een gebed om te beginnen.</p>
      )}
      {onderdelen.length < MAX_ONDERDELEN && !bewerk && (
        <label className="oh-veld gr-toevoegen">
          <span>Gebed toevoegen</span>
          <select value="" onChange={(e) => e.target.value && wijzig([...onderdelen, { gebed: e.target.value, ...(e.target.value === JEZUSGEBED ? { aantal: 33 as const } : {}) }])}>
            <option value="">Kies een gebed</option>
            {groepen.map((c) => (
              <optgroup key={c} label={CATEGORIE[c]}>
                {vrij
                  .filter((g) => g.categorie === c)
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {korteTitel(g)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

export default function Gebedsregel() {
  const regel = useGebedsregel();
  const [bid, setBid] = useState(leesBid);
  // Weghalen kan 5 seconden worden teruggezet
  const [weg, setWeg] = useState<Weg | null>(null);
  const klok = useRef(0);
  const opWeg = (w: Weg) => {
    setWeg(w);
    window.clearTimeout(klok.current);
    klok.current = window.setTimeout(() => setWeg(null), 5000);
  };
  const zetTerug = () => {
    if (!weg) return;
    const o = [...regel[weg.moment]];
    o.splice(weg.i, 0, weg.onderdeel);
    bewaarRegel({ ...regel, [weg.moment]: o });
    setWeg(null);
  };
  useEffect(() => () => window.clearTimeout(klok.current), []);
  useEffect(() => {
    const opAdres = () => setBid(leesBid());
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, []);
  // Een moment zonder gebeden heeft geen gebedsscherm: terug naar het samenstellen
  const leeg = bid && bid.moment !== 'kort' && !regel[bid.moment].length;
  useEffect(() => {
    if (leeg) naarAdres('#gebedsregel', true);
  }, [leeg]);

  return (
    <section id="gebedsregel" className="am mm gd gr">
      <header className="em-banner vg-ontdek-banner">
        <img src="/images/banners/mijn-gebedsregel.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug="#bidden" merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">Mijn gebedsritme</h1>
          <Sierlijn />
          <p className="am-onder">{SAMENSTELLEN ? 'Ochtend en avond' : 'Een korte regel voor elke dag'}</p>
        </div>
      </header>
      <div className="mm-papier gd-papier">
        {SAMENSTELLEN ? (
          <>
            <p className="gr-zin">Stel je regel samen met je biechtvader. Lukt het een dag niet, begin dan gewoon opnieuw.</p>
            {MOMENTEN.map((m) => (
              <MomentBlok key={m} moment={m} onderdelen={regel[m]} wijzig={(o) => bewaarRegel({ ...regel, [m]: o })} onWeg={opWeg} />
            ))}
            <p className="gd-opslag">Je regel staat alleen op dit toestel.</p>
          </>
        ) : (
          // Tot de gebeden zijn vrijgegeven (SAMENSTELLEN): alleen de korte regel van de H. Serafim, zonder keuzes
          <>
            <p className="gr-zin">Lukt het een dag niet, begin dan gewoon opnieuw.</p>
            <div className="gr-moment">
              <h2 className="ov-label">Korte regel van de H. Serafim</h2>
              <a className="k-knop is-breed" href="#gebedsregel/kort">
                Bid de korte regel
              </a>
              <ul className="oh-lijst">
                {KORT.map((o, i) => (
                  <li key={o.gebed} className="oh-rij gr-rij">
                    {/* Een tik opent het gebed op zijn eigen stap in de korte regel */}
                    <a className="gd-naam gr-stap" href={`#gebedsregel/kort/${i + 1}`}>
                      <b>{korteTitel(gebedVan(o.gebed)!)}</b>
                      <span>{KEER[o.keer ?? 1] ?? `${o.keer} keer`}</span>
                    </a>
                    <ChevronRight className="gr-pijl" size={20} strokeWidth={1.5} aria-hidden />
                  </li>
                ))}
              </ul>
            </div>
            <p className="gr-zin gr-toelichting">
              Volgens Serafim gaat het bij gebed niet om het afvinken van lange teksten, maar om het voortdurend richten van het
              hart op God en het verwerven van de Heilige Geest. Een korte, oprechte gebedsregel die je trouw volhoudt, is
              waardevoller dan een lange regel die je uit overbelasting steeds overslaat.
            </p>
          </>
        )}
      </div>
      <div className="gr-melding" role="status">
        {weg && (
          <>
            <span>{weg.titel} weggehaald</span>
            <button type="button" onClick={zetTerug}>
              Terugzetten
            </button>
          </>
        )}
      </div>
      {bid && !leeg && <Bidscherm {...bid} onderdelen={bid.moment === 'kort' ? KORT : regel[bid.moment]} />}
    </section>
  );
}
