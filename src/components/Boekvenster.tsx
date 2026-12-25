import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Bookmark, ChevronRight, ExternalLink } from 'lucide-react';
import { boekOmslag, onderwerpen, veiligeLink, type Boek } from '../lib/boeken';
import { wisselFavoriet } from '../lib/favorieten';
import { rustig } from '../lib/sluiten';
import { useTerugSluit } from '../lib/terug';
import './boekenkast.css';

// Een boek van de plank (24-12-2026): de omslag komt van zijn plek naar het midden en slaat open; op de bladzijde staat de
// samenvatting. Sluiten speelt dezelfde weg terug. Een <dialog>, dus focus en bovenste laag regelt de browser; de terugknop
// en Escape lopen via lib/terug.ts. Bij "minder beweging" staat het boek meteen open.

/** De omslag van dit boek die nu in beeld is (de bovenste laag eerst), om het boek vandaan te laten komen. */
const plekVan = (slug: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-omslag="${CSS.escape(slug)}"]`)].reverse().find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  });

export default function Boekvenster({ boek, sleutel, bewaard, naarLijst, onSluit }: { boek: Boek; sleutel: string; bewaard: boolean; naarLijst: boolean; onSluit: () => void }) {
  const venster = useRef<HTMLDialogElement>(null);
  const open = useRef<HTMLDivElement>(null);
  const kaft = useRef<HTMLDivElement>(null);
  const bezig = useRef(false);
  const titelId = useId();
  // Alleen na een tik op Bewaar een kleine sprong van het bladwijzertje
  const [pop, setPop] = useState(false);
  const link = veiligeLink(boek);
  const omslag = boekOmslag(boek);

  const speel = (terug: boolean) => {
    const o = open.current!;
    const plek = plekVan(boek.slug);
    const doel = o.getBoundingClientRect();
    const r = plek?.getBoundingClientRect();
    const van = r
      ? { transform: `translate(${r.left - doel.left}px, ${r.top - doel.top}px) scale(${r.width / doel.width})` }
      : { transform: 'translateY(24px) scale(.9)', opacity: 0 };
    const stil = rustig();
    if (plek) plek.style.visibility = 'hidden';
    // `heen` en `weg`: wanneer deze beweging begint bij het openen en bij het sluiten (ms)
    const lopend: Animation[] = [];
    const beweeg = (el: Element, stappen: Keyframe[], duur: number, heen: number, weg: number, composite: CompositeOperation = 'replace') => {
      const a = el.animate(stappen, { easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'both', direction: terug ? 'reverse' : 'normal', duration: stil ? 0 : duur, delay: stil ? 0 : terug ? weg : heen, composite });
      lopend.push(a);
      return a.finished;
    };
    const kantel = (graden: number) => ({ transform: `translateY(50%) perspective(1200px) rotateY(${graden}deg) translateY(-50%)` });
    const blad = o.querySelector('.bkv-blad')!;
    const klaar = Promise.all([
      beweeg(o, [van, { transform: 'none', opacity: 1 }], 420, 0, 260),
      // Onderweg kantelt het boek even, alsof je het van de plank naar je toe haalt
      beweeg(o, [kantel(0), kantel(22), kantel(0)], 420, 0, 260, 'add'),
      beweeg(kaft.current!, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-152deg)' }], 560, 260, 0),
      // De schaduw van de kaft trekt over de bladzijde weg naar de rug; de tekst verschijnt als de kaft halverwege is
      beweeg(o.querySelector('.bkv-schaduw i')!, [{ transform: 'scaleX(1.6)', opacity: 1 }, { transform: 'scaleX(.7)', opacity: 0.8, offset: 0.55 }, { transform: 'scaleX(.1)', opacity: 0 }], 640, 260, 0),
      ...[...blad.children].map((el) => beweeg(el, [{ opacity: 0 }, { opacity: 1 }], 300, 400, 0)),
    ]).catch(() => undefined);
    // Bij het openen eerst het venster en de omslag laten tekenen, dan pas bewegen: anders hapert het begin
    if (!terug && !stil) {
      lopend.forEach((a) => a.pause());
      const beeld = kaft.current!.querySelector('img')?.decode().catch(() => undefined);
      Promise.race([beeld, new Promise((r) => setTimeout(r, 200))]).then(() =>
        requestAnimationFrame(() => requestAnimationFrame(() => lopend.forEach((a) => a.playState === 'paused' && a.play()))));
    }
    return { klaar, vrij: () => void plek?.style.removeProperty('visibility') };
  };

  useLayoutEffect(() => {
    const v = venster.current!;
    if (!v.open) v.showModal();
    const { vrij } = speel(false);
    return vrij;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- alleen bij het openen van dit boek
  }, [boek.slug]);

  const sluit = async () => {
    if (bezig.current) return;
    bezig.current = true;
    venster.current?.classList.add('is-sluitend');
    const { klaar, vrij } = speel(true);
    await klaar;
    vrij();
    venster.current?.close();
    plekVan(boek.slug)?.closest('a')?.focus({ preventScroll: true });
    onSluit();
  };
  useTerugSluit(true, sluit);
  // De browser mag het venster niet zelf dichtklappen: dan is er geen weg terug naar de plank
  useEffect(() => {
    const v = venster.current!;
    const stop = (e: Event) => e.preventDefault();
    v.addEventListener('cancel', stop);
    return () => v.removeEventListener('cancel', stop);
  }, []);

  return (
    <dialog ref={venster} className="bkv" aria-labelledby={titelId} onClick={(e) => e.target === e.currentTarget && sluit()}>
      <div ref={open} className="bkv-boek">
        <div className="bkv-blad" lang="nl">
          <h2 id={titelId}>{boek.titel}</h2>
          <p className="bkv-auteur">{boek.auteur}</p>
          <p className="bkv-tekst">{boek.samenvatting}</p>
          <p className="bkv-onderwerp">{onderwerpen(boek).join(' · ')}</p>
        </div>
        {/* Het leeslint van een bewaard boek: zakt uit de rug als je op Bewaar tikt */}
        <div className={`bkv-lint${bewaard ? ' is-bewaard' : ''}`} aria-hidden="true"><i /></div>
        <div className="bkv-schaduw" aria-hidden="true"><i /></div>
        <div ref={kaft} className="bkv-kaft" aria-hidden="true">{omslag && <img src={omslag} alt="" />}</div>
      </div>
      <div className="bkv-knoppen">
        <button type="button" className={`k-knop${pop && bewaard ? ' is-pop' : ''}`} aria-pressed={bewaard} aria-label="Bewaar in mijn boekenlijst" onClick={() => {
          setPop(!bewaard);
          wisselFavoriet(sleutel);
        }}>
          <Bookmark aria-hidden="true" /> {bewaard ? 'Bewaard in mijn boekenlijst' : 'Bewaar in mijn boekenlijst'}
        </button>
        {link && (
          <>
            <a className="k-link" href={link.url} target="_blank" rel="noopener noreferrer" aria-describedby={`${titelId}-extern`}>
              <ExternalLink aria-hidden="true" /> {link.knop}
            </a>
            <p id={`${titelId}-extern`} className="sr-only">Je verlaat Orthodoxe Tijd en gaat naar de website van {link.naam} (opent in een nieuw venster).</p>
          </>
        )}
        <button type="button" className="k-link bkv-terug" autoFocus onClick={sluit}>Terug op de plank</button>
        {/* De plek is er altijd, zodat het boek niet verspringt terwijl het lint zakt */}
        {naarLijst && <a className="k-link" href="#boeken/lijst" style={{ visibility: bewaard ? 'visible' : 'hidden' }}>Naar mijn boekenlijst <ChevronRight aria-hidden="true" /></a>}
      </div>
    </dialog>
  );
}
