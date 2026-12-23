import { naarAdres } from './adres';
import { useEffect, type MouseEvent } from 'react';
import { rustig } from './sluiten';
import { vorigeAdres } from './vorigAdres';

// Gedeeld door de gebedsschermen in stappen (Bid kort en het hele uur in Gebedsweg.tsx, Gebedshoek.tsx, Bid met het feest
// in FeestenMobiel.tsx): Verder en vegen vervangen het adres (lib/bladeren.ts), zodat het gebed één plek in de geschiedenis
// houdt en de terugknop van de telefoon het gebed verlaat. × en Amen sluiten met een rustige uitvaging (10-12-2026).

/** Gewone klik (geen nieuw tabblad): zelf afhandelen */
export const gewoneKlik = (e: MouseEvent<Element>) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault();
  return true;
};

// Kwam stap 1 van `terug`? Na Verder is het vorige adres de vorige stap, dus dat onthouden we op de eerste stap
let vanTerug: string | null = null;
export function useStartVan(terug: string, eerste: boolean) {
  useEffect(() => {
    if (eerste) vanTerug = vorigeAdres() === terug ? terug : null;
  }, [eerste, terug]);
}

const UIT = 300;
/** Sluiten naar `terug`: meteen naar het doel (een echte stap terug als je van `terug` kwam, zodat de terugknop van de
 *  telefoon het gebed niet opnieuw opent; anders vervangen), met een kopie van het gebed die er 300ms overheen vervaagt.
 *  Eerst vervagen en dan wisselen liet de pagina eronder even zien, waarna het doel er alsnog in sprong (stuiteren,
 *  10-12-2026). Bij minder beweging of na wegvegen vanaf de rand (.is-weg) meteen. */
export const sluitNaar = (terug: string) => (e: MouseEvent<Element>) => {
  if (gewoneKlik(e)) sluitLaag(e.currentTarget.closest<HTMLElement>('.am-laag'), terug);
};

const DOOF = 2000;
/** Amen: branden er kaarsen in beeld (.is-aan), dan doven die eerst in 2 seconden (knoppen.css, data-dovend) en sluit het
 *  gebed daarna zoals sluitNaar. Zonder kaarsen of bij minder beweging meteen. */
export const amenNaar = (terug: string) => (e: MouseEvent<Element>) => {
  if (!gewoneKlik(e)) return;
  const laag = e.currentTarget.closest<HTMLElement>('.am-laag');
  if (!laag?.classList.contains('is-aan') || rustig()) return sluitLaag(laag, terug);
  if (laag.dataset.dovend) return; // tweede tik
  laag.dataset.dovend = 'ja';
  // Intussen zelf al weggegaan (×, terug of de vorige stap): dan niet meer sluiten
  const hier = window.location.href;
  window.setTimeout(() => {
    delete laag.dataset.dovend;
    if (laag.isConnected && window.location.href === hier) sluitLaag(laag, terug);
  }, DOOF);
};

function sluitLaag(laag: HTMLElement | null, terug: string) {
  if (laag?.parentElement && !rustig() && !laag.classList.contains('is-weg')) {
    const spook = laag.cloneNode(true) as HTMLElement;
    spook.inert = true;
    spook.removeAttribute('role');
    spook.style.zIndex = '140';
    spook.style.pointerEvents = 'none';
    laag.parentElement.insertBefore(spook, laag.nextSibling);
    const vlak = laag.querySelector('.gw-vlak');
    const kopie = spook.querySelector('.gw-vlak');
    if (vlak && kopie) kopie.scrollTop = vlak.scrollTop;
    spook.animate([{ opacity: 1 }, { opacity: 0 }], { duration: UIT, easing: 'ease-out', fill: 'forwards' });
    // Op tijd weg, ook als animaties stilstaan (tabblad op de achtergrond): anders hield html:has(.am-laag) de pagina vast
    window.setTimeout(() => spook.remove(), UIT + 20);
  }
  if (vorigeAdres() === terug || vanTerug === terug) window.history.back();
  else naarAdres(terug, true);
}
