import { hashNu, naarAdres } from '../lib/adres';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { BookOpen, Check, ChevronRight, Heart } from 'lucide-react';
import { ADEM_INLEIDING, ADEM_POPUPS } from '../lib/cyclusTeksten';
import { bewaarVorm, leesVorm, useVormen, type Vorm } from '../lib/jezusgebed';
import { BLAD, HANDEN, KRUIS } from './symbolen';
import { Kop, Laag, LeesWeergave, PopupTekst, Sierlijn } from './MobielLaag';
import { herkomstVan, vorigeAdres } from '../lib/vorigAdres';
import { terugNaarGroep } from '../lib/navigatie';
import KaarsHoek from './KaarsHoek';
import { rustig } from '../lib/sluiten';

const ZACHT = 'cubic-bezier(.22, 1, .36, 1)';

// Adem op mobiel (< 768 px), volgens de goedgekeurde mock-up (mobile/docs/mockups/goedgekeurd/08-adem.png), vier weergaven:
//   #adem                  1. de gebedshoek met het Jezusgebed, "Begin met bidden" en de vier verdiepingen
//   #adem/bidden[/vorm]    2. de verstilde gebedsweergave (schermvullend)
//   #adem/lees/<onderwerp> 3. de leesweergave van een verdieping (lib/cyclusTeksten.ts, ADEM_POPUPS)
//   #adem/vormen[/vorm]    4. de keuze van de gebedsvorm
// Beeld: de aangeleverde gebedshoek (public/images/adem/gebedshoek-*.webp), ongewijzigd, alleen verkleind.
// Gebedsteksten alleen uit de site: het Jezusgebed en de kortere vormen uit lib/gebeden.ts, het eigen pijlgebed uit
// Instellingen. Desktop houdt de bestaande pagina (Ademcyclus.tsx).

type Onderwerp = keyof typeof ADEM_POPUPS;
const ONDERWERPEN: { key: Onderwerp; titel: string; onder: string; symbool: ReactNode; nr: string }[] = [
  { key: 'wat', titel: 'Wat is de ademcyclus?', onder: 'Het kleinste ritme van het gebedsleven.', symbool: BLAD, nr: 'I' },
  { key: 'jezusgebed', titel: 'Het Jezusgebed', onder: 'De woorden en betekenis van het gebed.', symbool: KRUIS, nr: 'II' },
  { key: 'gebedskoord', titel: 'Het gebedskoord', onder: 'De chotki als hulpmiddel bij het bidden.', symbool: <SnoerSymbool />, nr: 'III' },
  { key: 'hart', titel: 'Gebed van het hart', onder: 'Van de lippen, naar het verstand, tot een gebed dat het hart zelf doordringt.', symbool: <Heart strokeWidth={1.3} aria-hidden="true" />, nr: 'IV' },
];

/** Lijnsymbool van een gebedssnoer (kring van knopen met een kruis), in de stijl van symbolen.tsx. */
function SnoerSymbool() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const h = (i / 12) * Math.PI * 2;
        return <circle key={i} cx={12 + 7 * Math.sin(h)} cy={9 - 6.5 * Math.cos(h)} r="1.1" />;
      })}
      <path d="M12 15.5v6.5M10 18h4" />
    </svg>
  );
}

// Bidden of Ontdek, gelezen na de paginawissel in App (die de groep bijhoudt)
const useTerugNaarGroep = () => useSyncExternalStore((f) => volgHash(() => queueMicrotask(f)), terugNaarGroep);
const volgHash = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
/** Het deel na "#adem/" ("bidden/kortst", "lees/wat", "vormen"), of '' op de beginweergave. */
const useOnderdeel = () => useSyncExternalStore(volgHash, () => decodeURIComponent(hashNu()).match(/^#adem\/(.+)$/)?.[1] ?? '');

/** Het gebed regel voor regel, afgebroken na elke komma (zoals in de mock-up). */
export function Gebedsregels({ tekst }: { tekst: string }) {
  const regels = tekst.split(/(?<=,)\s+/);
  return <>{regels.map((r, i) => <span key={i} className="am-regel">{r}{i < regels.length - 1 ? ' ' : ''}</span>)}</>;
}

const BEELD = '/images/adem/gebedshoek';
const SRCSET = `${BEELD}-800.webp 800w, ${BEELD}-941.webp 941w`;

// 1. Beginweergave
function Begin({ laatste }: { laatste: string }) {
  const terug = useTerugNaarGroep();
  return (
    <section id="adem" className="am">
      <div className="am-held">
        <img className="am-held-beeld" src={`${BEELD}-800.webp`} srcSet={SRCSET} sizes="100vw" alt="" width={941} height={1672} decoding="async" />
        {/* Titel en ondertitel onderaan, boven de knop: niets over het gelaat op het icoon */}
        <Kop terug={terug} merk slim />
        <div className="am-held-onder">
          <Sierlijn />
          <h1 className="am-titel">Adem</h1>
          <p className="am-onder">Het Jezusgebed</p>
          <a className="k-knop k-donker am-begin" href={`#adem/bidden/${laatste}`}>
            {HANDEN}Begin met bidden
          </a>
        </div>
      </div>
      <section className="am-verdieping" aria-labelledby="am-verd-kop">
        <p className="am-label">Verdieping</p>
        <h2 id="am-verd-kop" className="am-verd-kop">De weg van het Jezusgebed</h2>
        <ul className="am-lijst">
          {ONDERWERPEN.map(({ key, titel, onder, symbool }) => (
            <li key={key}>
              <a className="am-rij" href={`#adem/lees/${key}`}>
                <span className="am-tegel">{symbool}</span>
                <span className="am-rij-tekst">
                  <b>{titel}</b>
                  <span>{onder}</span>
                </span>
                <ChevronRight className="am-pijl" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

// 2. Gebedsweergave
const TEMPI = [
  { id: 'normaal', label: 'Normaal', sec: 8 },
  { id: 'rustig', label: 'Rustig', sec: 10 },
  { id: 'langzaam', label: 'Langzaam', sec: 12 },
] as const;

function Bidden({ vorm, metAdem }: { vorm: Vorm; metAdem: boolean }) {
  // Vanuit Bidden ("Bid het Jezusgebed") gaat Terug naar Bidden, ook nadat je een andere gebedsvorm koos
  const [terug] = useState(() => herkomstVan('#adem/bidden', '#adem', (v) => /^#adem\/(bidden|vormen)/.test(v)));
  // De ademhulp is één schakelaar: aan = het ritme loopt en de tempi staan erboven
  const [actief, setActief] = useState(metAdem);
  const [kaars, setKaars] = useState(false);
  // Aansteken (knop of de kaars zelf): een tikje op het moment van de vonk, waar het toestel dat kan (niet op iPhone)
  // De knop "Kaars aansteken" krimpt weg in plaats van te verdwijnen, zodat de andere knoppen meeglijden naar het midden
  const kaarsKnop = useRef<HTMLButtonElement>(null);
  const [kaarsKnopWeg, setKaarsKnopWeg] = useState(false);
  const steekAan = () => {
    if (kaars) return;
    navigator.vibrate?.(6);
    setKaars(true);
    const knop = kaarsKnop.current;
    if (!knop || rustig()) return setKaarsKnopWeg(true);
    knop
      .animate([{ maxWidth: `${knop.offsetWidth}px`, opacity: 1 }, { maxWidth: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: '-8px', borderWidth: '0px', opacity: 0 }], { duration: 200, easing: ZACHT, fill: 'forwards' })
      .finished.then(() => setKaarsKnopWeg(true), () => {});
  };
  useEffect(() => bewaarVorm(vorm.id), [vorm.id]);
  // Een andere gebedsvorm: het scherm blijft staan, alleen de vorm en het gebed wisselen met een vervaging
  const tekstRef = useRef<HTMLDivElement>(null);
  const vorigeVorm = useRef(vorm.id);
  useLayoutEffect(() => {
    if (vorigeVorm.current === vorm.id) return;
    vorigeVorm.current = vorm.id;
    tekstRef.current?.querySelectorAll('.am-bid-vorm, .am-bid-gebed').forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: ZACHT }));
  }, [vorm.id]);
  const [tempo, setTempo] = useState<(typeof TEMPI)[number]>(() => {
    try {
      return TEMPI.find((t) => t.id === localStorage.getItem('adem-tempo')) ?? TEMPI[0];
    } catch {
      return TEMPI[0];
    }
  });
  // Het ritme dat loopt: een nieuw tempo gaat pas in bij de volgende inademing (niet midden in een adem)
  const [ritme, setRitme] = useState(tempo.sec);
  const herstart = useRef(false);
  const fasenRef = useRef<HTMLParagraphElement>(null);
  const opNieuweAdem = () => {
    if (ritme === tempo.sec) return;
    herstart.current = true;
    setRitme(tempo.sec);
  };
  useLayoutEffect(() => {
    if (!herstart.current) return;
    herstart.current = false;
    fasenRef.current?.querySelectorAll('span').forEach((s) => s.getAnimations().forEach((a) => (a.currentTime = 0)));
  }, [ritme]);
  // Brandt de kaars, dan ademt haar gloed mee: groter bij het inademen, kleiner bij het uitademen, gelijk met de woorden
  useEffect(() => {
    const gloed = fasenRef.current?.closest('.am-bid')?.querySelector('.kh-adem');
    if (!actief || !kaars || !gloed || rustig()) return;
    const rust = { opacity: 0, transform: 'scale(1)', easing: 'ease-in-out' };
    const adem = gloed.animate([rust, { opacity: 1, transform: 'scale(3)', easing: 'ease-in-out' }, rust], { duration: ritme * 1000, iterations: Infinity });
    adem.currentTime = fasenRef.current?.querySelector('.adem-in')?.getAnimations()[0]?.currentTime ?? 0;
    return () => {
      const { opacity, transform } = getComputedStyle(gloed);
      adem.cancel();
      gloed.animate([{ opacity, transform }, { opacity: 0, transform }], { duration: 600, easing: 'ease-out' });
    };
  }, [actief, kaars, ritme]);
  const wisselAdem = () => {
    if (!actief) setRitme(tempo.sec);
    setActief((a) => !a);
  };
  const kies = (t: (typeof TEMPI)[number]) => {
    setTempo(t);
    if (!actief) setRitme(t.sec);
    try {
      localStorage.setItem('adem-tempo', t.id);
    } catch {
      /* geen opslag */
    }
  };
  return (
    <Laag className="am-bid" label="Het Jezusgebed">
      {/* De gebedshoek met een kaars die je zelf aansteekt (KaarsHoek) */}
      <KaarsHoek aan={kaars} steekAan={steekAan} />
      <Kop terug={terug} slim />
      <div ref={tekstRef} className={`am-bid-tekst adem-ritme${actief ? ' is-actief' : ''}`} style={{ '--adem-duur': `${actief ? ritme : tempo.sec}s` } as CSSProperties}>
        <h1 className="sr-only" tabIndex={-1}>Het Jezusgebed, {vorm.titel.toLowerCase()}</h1>
        <p className="am-bid-vorm" aria-hidden="true">{vorm.titel}</p>
        <Sierlijn licht />
        <p className="am-bid-gebed"><Gebedsregels tekst={vorm.tekst} /></p>
        {/* Altijd dezelfde ruimte, zodat het gebed niet verspringt als de ademhulp begint */}
        <p ref={fasenRef} className="am-fasen" aria-hidden="true" style={{ visibility: actief ? 'visible' : 'hidden' }}>
          <span className="adem-in" onAnimationIteration={opNieuweAdem}>Inademen</span> · <span className="adem-uit">Uitademen</span>
        </p>
        <Sierlijn licht />
        {/* Kaars, ademhulp en gebedsvorm naast elkaar; de tempi erboven zolang de ademhulp aan staat. Hun plek is er altijd,
            zodat het gebed niet verspringt als de ademhulp aangaat. */}
        <div className="am-steun">
          <div className={`am-tempo${actief ? '' : ' is-verborgen'}`} role="group" aria-label="Tempo van de ademhulp" aria-hidden={!actief}>
            {TEMPI.map((t) => (
              <button key={t.id} type="button" aria-pressed={tempo.id === t.id} onClick={() => kies(t)}>
                {t.label} <span className="am-sec">{t.sec} s</span>
              </button>
            ))}
          </div>
          <div className="am-knoppen k-donker">
            {!kaarsKnopWeg && (
              <button ref={kaarsKnop} type="button" className="k-knop am-kaarsknop" onClick={steekAan} disabled={kaars}>Kaars aansteken</button>
            )}
            <button type="button" className="k-knop" aria-pressed={actief} onClick={wisselAdem}>
              Ademhulp
            </button>
            <a className="k-knop" href={`#adem/vormen/${vorm.id}`} aria-label={`Andere vorm. Nu: ${vorm.titel}`}>
              Andere vorm
            </a>
          </div>
          <p className="sr-only" aria-live="polite">{actief ? `Ademhulp gestart: adem rustig in en uit, ongeveer ${tempo.sec / 2} seconden per fase.` : ''}</p>
        </div>
      </div>
    </Laag>
  );
}

// 3. Leesweergave
function Lezen({ onderwerp }: { onderwerp: Onderwerp }) {
  const inhoud = ADEM_POPUPS[onderwerp];
  const info = ONDERWERPEN.find((o) => o.key === onderwerp)!;
  // Vanuit Ontdek ("Over het Jezusgebed") gaat Terug naar Ontdek
  const [terug] = useState(() => herkomstVan(`#adem/lees/${onderwerp}`, '#adem'));
  return (
    <LeesWeergave
      titel={inhoud.title}
      onder={ADEM_INLEIDING[onderwerp]}
      terug={terug}
      slim
      deelPad={`adem/lees/${onderwerp}`}
      boven={<span className="am-tegel am-tegel-groot">{info.symbool}</span>}
    >
      <PopupTekst inhoud={inhoud} />
      {/* Van buiten Adem (Ontdek): verder naar de andere verdiepingen en het gebed zelf */}
      {terug !== '#adem' && (
        <a className="am-rij am-meer" href="#adem">
          <span className="am-tegel"><BookOpen strokeWidth={1.3} aria-hidden="true" /></span>
          <span className="am-rij-tekst">
            <b>Meer over het Jezusgebed</b>
            <span>Het gebed, het gebedskoord en het gebed van het hart.</span>
          </span>
          <ChevronRight className="am-pijl" aria-hidden="true" />
        </a>
      )}
    </LeesWeergave>
  );
}

// 4. Keuze van de gebedsvorm
function Vormen({ huidig, vormen }: { huidig: string; vormen: Vorm[] }) {
  const kies = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const doel = `#adem/bidden/${id}`;
    // Kwam je uit het gebed, dan eerst terug naar dat gebed en het daar vervangen: zo staat er één gebed in de
    // geschiedenis en brengt Terug je daarna naar de gebedshoek
    if (vorigeAdres().startsWith('#adem/bidden')) {
      window.addEventListener('hashchange', () => naarAdres(doel, true), { once: true });
      window.history.back();
    } else naarAdres(doel, true);
  };
  return (
    <Laag className="am-lees am-vormen" label="Kies een gebedsvorm">
      <Kop terug={`#adem/bidden/${huidig}`} licht merk={false} slim />
      <div className="am-vormen-vlak">
        <h1 className="am-lees-titel am-vormen-titel" tabIndex={-1}>Het Jezusgebed</h1>
        <p className="am-vormen-onder">Kies een gebedsvorm. De ademhulp kun je bij elke vorm aanzetten.</p>
        <ul className="am-vormen-lijst">
          {vormen.map((v) => (
            <li key={v.id}>
              <a className={`am-vorm${v.id === huidig ? ' is-gekozen' : ''}`} href={`#adem/bidden/${v.id}`} aria-current={v.id === huidig ? 'true' : undefined} onClick={(e) => kies(e, v.id)}>
                <span>
                  <b>{v.titel}</b>
                  <span>{v.onder ?? v.tekst}</span>
                </span>
                {v.id === huidig ? <Check className="am-vink" strokeWidth={2} aria-hidden="true" /> : <ChevronRight className="am-pijl" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>
        <Sierlijn />
        <a className="am-rij am-meer" href="#adem/lees/jezusgebed">
          <span className="am-tegel"><BookOpen strokeWidth={1.3} aria-hidden="true" /></span>
          <span className="am-rij-tekst">
            <b>Lees meer over het Jezusgebed</b>
            <span>Geschiedenis, betekenis en de woorden van het gebed.</span>
          </span>
        </a>
      </div>
    </Laag>
  );
}

export default function AdemMobiel() {
  const onderdeel = useOnderdeel();
  const vormen = useVormen();
  const [soort, sleutel] = onderdeel.split('/');
  // "adem" (de vroegere vorm met ademcyclus) opent het standaardgebed met de ademhulp
  const vorm = vormen.find((v) => v.id === sleutel) ?? vormen.find((v) => v.id === leesVorm()) ?? vormen[0];
  const laatste = vormen.find((v) => v.id === leesVorm())?.id ?? vormen[0].id;
  return (
    <>
      <Begin laatste={laatste} />
      {/* Het gebedsscherm blijft onder de vormkeuze staan: een nieuwe vorm wisselt alleen de tekst (kaars en ademhulp blijven) */}
      {(soort === 'bidden' || (soort === 'vormen' && vorigeAdres().startsWith('#adem/bidden'))) && <Bidden vorm={sleutel === 'adem' ? vormen[0] : vorm} metAdem={sleutel === 'adem'} />}
      {soort === 'vormen' && <Vormen huidig={vorm.id} vormen={vormen} />}
      {soort === 'lees' && sleutel in ADEM_POPUPS && <Lezen key={sleutel} onderwerp={sleutel as Onderwerp} />}
    </>
  );
}
