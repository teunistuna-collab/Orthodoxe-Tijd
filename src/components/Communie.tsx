import { hashNu } from '../lib/adres';
import { PsalmMiniatuur } from './PsalterMobiel';
import { Fragment, useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { BRON, KANT_TITEL, communieTitel, kantenMetTekst, UITLEG, alineas, leesAdres, splitsRubrieken, zichtbaar, type Kant, type Onderdeel } from '../lib/communie';
import { Gebedshoek } from './Gebedshoek';
import Gebedstekst from './Gebedstekst';
import { Kop, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import { herkomstVan } from '../lib/vorigAdres';
import { zonderAmen } from '../lib/gebedsweg';
import './etmaal-mobiel.css';
import './heiligen-mobiel.css';
import './meer-mobiel.css';
import './gebedsweg.css';
import { isPsalmOfOde } from '../lib/gebedsvorm';
import './gedachtenis.css';
import './communie.css';

// Communie en biecht (#communie; spec docs/superpowers/specs/2026-12-08-communie-biecht-design.md): onder Bidden, alleen
// mobiel. Kies Communie of Biecht; daar de uitleg en de rijen naar de leesvensters (#communie/<id>). Een gebed kun je
// ook stap voor stap bidden in de gebedshoek (#communie/<id>/bid/<n>). Alle teksten zijn aangeleverd door de gebruiker.

/** Tekst letterlijk, in alinea's en regels; aanwijzingen tussen haakjes klein en rood (gw-rubriek) */
// Een psalm (opschrift gezet): opschrift gedempt cursief, versnummers klein in de kantlijn, "diapsalma" gedempt. De tekst
// zelf blijft letterlijk (12-12-2026).
function GebedTekst({ titel, tekst, opschrift }: { titel: string; tekst: string; opschrift?: number }) {
  if (opschrift == null) return <Gebedstekst tekst={tekst} initialen={isPsalmOfOde(titel)} alleHaakjes />;
  return (
    <>
      {alineas(tekst).map((regels, i) => (
        <p key={i} className={i < opschrift ? 'cm-opschrift' : i === opschrift ? 'cm-vers is-begin' : 'cm-vers'}>
          {regels.map((r, j) => {
            const nr = i >= opschrift && j === 0 ? r.match(/^(\d+) (.*)$/) : null;
            const dia = r.match(/^(.*?)\s*(diapsalma)$/);
            const regel = (dia ? dia[1] : r).replace(nr ? /^\d+ / : /^$/, '');
            return (
            <Fragment key={j}>
              {j > 0 && <br />}
              {splitsRubrieken(regel).map((d, k) =>
                d.rubriek ? (
                  <span key={k} className="gw-rubriek">
                    {d.tekst}
                  </span>
                ) : (
                  <Fragment key={k}>{d.tekst}</Fragment>
                ),
              )}
              {dia && <span className="cm-diapsalma"> {dia[2]}</span>}
            </Fragment>
            );
          })}
          {/* Versnummer na de tekst in de DOM (rechts in de kantlijn, zoals het Psalter): zo krijgt de eerste letter van
              het vers de rode initiaal */}
          {i >= opschrift && /^\d+ /.test(regels[0]) && <span className="cm-versnr"> {regels[0].split(' ')[0]}</span>}
        </p>
      ))}
    </>
  );
}

const Bron = () => (BRON ? <p className="cm-bron">Bron: {BRON}</p> : null);

// Het leesvenster: titel, wanneer, de delen onder elkaar. Sluiten (× of Escape) doet de Kop (slim): een echte stap terug
// als je van de pagina kwam.
function Leesvenster({ o, deel }: { o: Onderdeel; deel?: number }) {
  // Eén gebed of psalm (rij onder de kop van het onderdeel), of het hele onderdeel. "Volgende" naar het volgende gebed of
  // de volgende psalm van hetzelfde onderdeel (12-12-2026); Terug gaat meteen naar het overzicht (vervangAdres).
  if (deel != null) {
    const d = o.delen[deel];
    const v = o.delen[deel + 1];
    return (
      <LeesWeergave titel={d.titel} ondertitel={o.titel} terug="#communie" deelPad={`communie/${o.id}/${deel + 1}`} className="cm-lees" slim
        volgende={v && { href: `#communie/${o.id}/${deel + 2}`, titel: v.titel }}>
        <GebedTekst titel={d.titel} tekst={d.tekst} opschrift={d.opschrift} />
        {d.opschrift != null && <PsalmMiniatuur />}
        <Bron />
      </LeesWeergave>
    );
  }
  return (
    <LeesWeergave titel={o.titel} ondertitel={o.wanneer} terug="#communie" deelPad={`communie/${o.id}`} className="cm-lees" slim>
      {o.bidbaar && (
        <p className="cm-bid">
          <a className="k-knop" href={`#communie/${o.id}/bid/1`}>
            Bid stap voor stap
          </a>
        </p>
      )}
      {o.delen.map((d, i) => (
        <section key={i} className="cm-deel">
          <h2>{d.titel}</h2>
          <GebedTekst titel={d.titel} tekst={d.tekst} opschrift={d.opschrift} />
          {d.opschrift != null && <PsalmMiniatuur />}
        </section>
      ))}
      <Bron />
    </LeesWeergave>
  );
}

const lees = () => leesAdres(decodeURIComponent(hashNu()));

export default function Communie() {
  // Open je een onderdeel rechtstreeks, dan staat de juiste kant al gekozen (ook bij een nieuw adres, zie opAdres)
  const [kant, setKant] = useState<Kant>(() => lees()?.onderdeel.kant ?? 'communie');
  const [adres, setAdres] = useState(lees);
  const [kaars, setKaars] = useState(false);
  // Terug gaat naar waar je vandaan kwam (bijv. stap 10 van de Liturgie), anders naar Bidden (11-12-2026)
  const [terug, setTerug] = useState(() => herkomstVan('#communie', '#bidden'));
  useEffect(() => {
    const opAdres = () => {
      const nieuw = lees();
      setAdres(nieuw);
      if (nieuw) setKant(nieuw.onderdeel.kant);
      if (hashNu().split('/')[0] === '#communie') setTerug(herkomstVan('#communie', '#bidden'));
    };
    window.addEventListener('hashchange', opAdres);
    return () => window.removeEventListener('hashchange', opAdres);
  }, []);
  // Na het bidden: kaarsen weer uit en de focus op "Bid stap voor stap" (de knop die het opende bestaat na Verder niet meer)
  const bidden = adres?.stap != null;
  const wasBidden = useRef(false);
  useEffect(() => {
    if (bidden) wasBidden.current = true;
    else if (wasBidden.current) {
      wasBidden.current = false;
      setKaars(false);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.cm-lees .cm-bidknop')?.focus({ preventScroll: true }));
    }
  }, [bidden]);

  const kanten = kantenMetTekst();
  const rijen = zichtbaar(kant);
  const uitleg = UITLEG[kant];
  return (
    <section id="communie" className="am mm cm">
      <header className="em-banner vg-ontdek-banner">
        <img src="/images/banners/communie.webp" alt="" width={1170} height={657} decoding="async" />
        <Kop terug={terug} merk slim />
        <div className="em-banner-tekst">
          <h1 className="em-titel">{communieTitel()}</h1>
          <Sierlijn />
          <p className="am-onder">Voorbereiding en dankgebeden</p>
        </div>
      </header>
      <div className="mm-papier cm-papier">
        {/* De keuze alleen als beide kanten tekst hebben; zolang Biecht leeg is alleen Communie (12-12-2026) */}
        {kanten.length > 1 && <div className="gd-tabs" role="group" aria-label="Onderwerp">
          {kanten.map((k) => (
            <button key={k} type="button" className="pc-tab" aria-pressed={kant === k} onClick={() => setKant(k)}>
              {KANT_TITEL[k]}
            </button>
          ))}
        </div>}
        <h2 className="sr-only">{KANT_TITEL[kant]}</h2>
        {uitleg.length > 0 && (
          <div className="cm-uitleg">
            <PopupTekst inhoud={{ title: KANT_TITEL[kant], paragraphs: uitleg }} />
          </div>
        )}
        {/* Per onderdeel een kop, daaronder elk gebed en elke psalm als eigen rij (12-12-2026) */}
        {rijen.map((o) => (
          <section key={o.id} className="cm-groep">
            <h3 className="am-label em-kop cm-kop">{o.titel}</h3>
            <ul className="ov-lijst cm-rijen">
              {o.delen.map((d, i) => (
                <li key={i}>
                  <a className="ov-rij is-zonder-beeld" href={`#communie/${o.id}/${i + 1}`}>
                    <span className="ov-tekst">
                      <b>{d.titel}</b>
                      {d.onder && <span>{d.onder}</span>}
                    </span>
                    <ChevronRight className="ov-pijl" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!uitleg.length && !rijen.length && <p className="cm-leeg">De teksten worden binnenkort toegevoegd.</p>}
        <Bron />
      </div>
      {/* Tijdens het bidden niet: twee lagen tegelijk maken elkaar inert (Laag) */}
      {adres && adres.stap == null && <Leesvenster key={`${adres.onderdeel.id}/${adres.deel ?? ''}`} o={adres.onderdeel} deel={adres.deel} />}
      {adres?.stap != null && adres.onderdeel.bidbaar && (
        <Gebedshoek
          context={KANT_TITEL[adres.onderdeel.kant]}
          label={adres.onderdeel.titel}
          terug={`#communie/${adres.onderdeel.id}`}
          terugLabel={`Stoppen en terug naar ${adres.onderdeel.titel.toLowerCase()}`}
          stap={adres.stap}
          stapAdres={(n) => `#communie/${adres.onderdeel.id}/bid/${n}`}
          kaars={kaars}
          steekAan={() => setKaars(true)}
          beeld={adres.onderdeel.kant === 'biecht' ? 'biecht' : undefined}
          titels={adres.onderdeel.delen.map((d) => d.titel)}
          stappen={adres.onderdeel.delen.map((d, i) => (
            <Fragment key={i}>
              <h1 className="gw-titel" tabIndex={-1}>
                {d.titel}
              </h1>
              <Sierlijn />
              <GebedTekst titel={d.titel} tekst={i === adres.onderdeel.delen.length - 1 ? zonderAmen(d.tekst) : d.tekst} />
            </Fragment>
          ))}
        />
      )}
    </section>
  );
}
