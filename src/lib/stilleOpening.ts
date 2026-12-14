// Stille opening van Vandaag (14-12-2026): wie de app op Vandaag opent, ontmoet eerst in stilte de blik van Christus.
// Alleen het ikoon komt rustig in beeld; pas daarna volgen de datum, de kopbalk, het perkament en de onderbalk
// (Vandaag.css, html.stille-opening). Wacht tot de verantwoording (public/verantwoording) weg is. Een tik, scroll of toets
// rondt de opening meteen af: alles gaat vanaf de huidige stand kort naar de eindstand (CSS-transities, geen keyframes).
// Alleen mobiel en alleen bij het openen; bij "minder beweging" alleen vervagen, zonder schalen of schuiven.

const OPEN = ['', '#', '#vandaag', '#vandaag/'];
const DUUR = 4000; // tot ook de onderbalk staat (Vandaag.css)

export function stilleOpening() {
  const html = document.documentElement;
  if (!OPEN.includes(location.hash) || !matchMedia('(max-width: 767.98px)').matches) return;
  html.classList.add('stille-opening');

  let klaar = false;
  const opruimen = () => html.classList.remove('stille-opening', 'is-ontmoet', 'is-klaar');
  const afronden = (e?: Event) => {
    if (klaar) return;
    klaar = true;
    stoppen.abort();
    // De tik die de opening afrondt, opent niet ook nog een kaart die nog onzichtbaar was
    if (e?.type === 'pointerdown') {
      const slik = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener('click', slik, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', slik, { capture: true }), 600);
    }
    html.classList.add('is-ontmoet', 'is-klaar');
    setTimeout(opruimen, 350);
  };
  const stoppen = new AbortController();
  const o = { signal: stoppen.signal, passive: true, capture: true };
  for (const t of ['pointerdown', 'wheel', 'keydown', 'touchmove']) window.addEventListener(t, afronden, o);
  window.addEventListener('hashchange', afronden, o);

  const begin = () => {
    if (klaar) return;
    const beeld = document.querySelector<HTMLImageElement>('#vandaag .vg-kop-achter img');
    const geladen = beeld ? beeld.decode().catch(() => {}) : Promise.resolve();
    void Promise.race([geladen, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (klaar) return;
      requestAnimationFrame(() => html.classList.add('is-ontmoet'));
      setTimeout(() => {
        if (klaar) return;
        klaar = true;
        stoppen.abort();
        opruimen();
      }, DUUR + 200);
    });
  };

  // Eerst de verantwoording (als die er staat); daarna de opening
  const wacht = () => {
    const bezet = () => !!document.querySelector('ot-verantwoording, #intro:not(.is-weg)');
    if (!bezet()) {
      requestAnimationFrame(() => requestAnimationFrame(begin));
      return;
    }
    const kijk = new MutationObserver(() => {
      if (bezet()) return;
      kijk.disconnect();
      begin();
    });
    kijk.observe(document.body, { childList: true });
    stoppen.signal.addEventListener('abort', () => kijk.disconnect());
  };
  wacht();
}
