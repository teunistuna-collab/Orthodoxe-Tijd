// Stille opening van Vandaag (14-12-2026): wie de app op Vandaag opent, ontmoet eerst in stilte de blik van Christus.
// Alleen het ikoon komt rustig in beeld; pas daarna volgen de datum, de kopbalk, het perkament en de onderbalk
// (Vandaag.css, html.stille-opening). Wacht tot de verantwoording (public/verantwoording) weg is. Een tik, scroll of toets
// rondt de opening meteen af: alles gaat vanaf de huidige stand kort naar de eindstand (CSS-transities, geen keyframes).
// Alleen mobiel en alleen bij het openen; bij "minder beweging" alleen vervagen, zonder schalen of schuiven.
// Uitzoomen (15-12-2026): eerst vult het ikoon bijna het hele scherm; daarna zoomt het beeld rustig uit tot de banner.
// Een vaste kopie van het bannerbeeld (.stille-zoom) wordt zo geschaald dat het kader van het ikoon ~86 % van de
// schermhoogte vult, en gaat dan met één transitie terug naar precies de plek van de banner (FLIP); daar neemt de echte
// banner het over.

import { hashNu } from './adres';

const OPEN = ['', '#', '#vandaag', '#vandaag/'];
const DUUR = 4000; // tot ook de onderbalk staat (Vandaag.css)
const DUUR_ZOOM = 6200; // met uitzoomen (html.met-zoom in Vandaag.css)
const LANDING = 5150; // uitzoomen klaar: de echte banner neemt het over
// Het kader van het ikoon in christus-nis.webp (nieuw beeld 20-12-2026), als deel van het beeld (links, boven, rechts, onder)
const KADER = [0.321, 0.222, 0.672, 0.889];

// Het intro (index.html) blijft staan tot de opening klaarstaat en vloeit dan weg over het donkere zoomvlak; anders
// flitst tussen intro en ikoon de half opgebouwde pagina (21-12-2026)
function introWeg() {
  const intro = document.getElementById('intro');
  if (!intro || intro.classList.contains('is-weg')) return;
  intro.classList.add('is-weg');
  setTimeout(() => intro.remove(), 600);
}

/** Vaste kopie van het bannerbeeld, ingezoomd op het ikoon; geeft null als het niet kan (geen beeld, minder beweging) */
function maakZoom(beeld: HTMLImageElement | null) {
  if (!beeld || !beeld.naturalWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  // Meten zonder de begin-scale (1.06, Vandaag.css): de kopie moet landen op de banner zoals die er straks staat
  // (scale 1), anders verspringt het beeld bij de landing 6 % (19-12-2026)
  beeld.style.scale = '1';
  const b = beeld.getBoundingClientRect();
  beeld.style.scale = '';
  const [px, py] = getComputedStyle(beeld).objectPosition.split(' ').map((w) => parseFloat(w) / 100);
  const m = Math.max(b.width / beeld.naturalWidth, b.height / beeld.naturalHeight);
  const w = beeld.naturalWidth * m, h = beeld.naturalHeight * m;
  const x = b.left + (b.width - w) * px, y = b.top + (b.height - h) * py;
  const kw = (KADER[2] - KADER[0]) * w, kh = (KADER[3] - KADER[1]) * h;
  const cx = x + (KADER[0] + KADER[2]) / 2 * w, cy = y + (KADER[1] + KADER[3]) / 2 * h;
  const s = Math.min((innerHeight * 0.86) / kh, (innerWidth * 0.96) / kw);
  const laag = document.createElement('div');
  laag.className = 'stille-zoom';
  laag.setAttribute('aria-hidden', 'true');
  const kopie = document.createElement('div');
  const foto = document.createElement('img');
  foto.src = beeld.currentSrc || beeld.src;
  foto.alt = '';
  kopie.append(foto);
  // Het daglicht (Daglicht.tsx) zoomt mee, anders verkleurt de hele banner pas na de landing (24-12-2026)
  const licht = beeld.closest('.vg-kop-achter')?.querySelector<HTMLElement>('.daglicht');
  if (licht) {
    const l = licht.getBoundingClientRect();
    const dubbel = licht.cloneNode(true) as HTMLElement;
    Object.assign(dubbel.style, { inset: 'auto', left: l.left - x + 'px', top: l.top - y + 'px', width: l.width + 'px', height: l.height + 'px', overflow: 'visible' });
    kopie.append(dubbel);
  }
  Object.assign(kopie.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  // Onder de banner loopt de steen gespiegeld door (Vandaag.css), anders schijnt het donkere zoomvlak door de rand van het blad
  const rand = b.bottom - y;
  kopie.style.setProperty('--rand', rand + 'px');
  // Eindstand is de bannerplek; begin: het kadermidden in het schermmidden, s keer zo groot
  const ty = innerHeight / 2 - s * cy + (s - 1) * y;
  kopie.style.transform = `translate(${innerWidth / 2 - s * cx + (s - 1) * x}px, ${ty}px) scale(${s})`;
  laag.append(kopie);
  // Het perkament glijdt mee met de onderrand van het beeld (beide lineair in dezelfde voortgang), zodat er onder het
  // ikoon geen bruin vlak verschijnt. Daarom staat de laag in #vandaag (onder .vg-papier, z-index 3) en niet in body.
  document.documentElement.style.setProperty('--stil-glij', ty + (s - 1) * rand + 'px');
  (document.getElementById('vandaag') ?? document.body).append(laag);
  return laag;
}

export function stilleOpening() {
  const html = document.documentElement;
  if (!OPEN.includes(hashNu()) || !matchMedia('(max-width: 767.98px)').matches) return;
  html.classList.add('stille-opening');

  let klaar = false;
  let zoom: HTMLDivElement | null = null;
  const opruimen = () => { introWeg(); html.classList.remove('stille-opening', 'is-ontmoet', 'is-klaar', 'met-zoom', 'is-geland'); zoom?.remove(); html.style.removeProperty('--stil-glij'); };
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
    // Transities die al lopen of nog wachten, houden hun oude duur: sla de wachttijd over en rond ze af in 0,3 s
    for (const t of document.getAnimations()) {
      if (!(t instanceof CSSTransition) || !t.effect) continue;
      const { delay = 0, endTime } = t.effect.getComputedTiming();
      const nu = Math.max(Number(t.currentTime ?? 0), delay);
      t.currentTime = nu;
      t.playbackRate = Math.max(1, (Number(endTime) - nu) / 300);
    }
    introWeg();
    html.classList.add('is-ontmoet', 'is-klaar', 'is-geland');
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
      scrollTo(0, 0);
      zoom = maakZoom(beeld);
      if (zoom) html.classList.add('met-zoom');
      introWeg();
      requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('is-ontmoet')));
      if (zoom) setTimeout(() => { if (!klaar) html.classList.add('is-geland'); }, LANDING);
      setTimeout(() => {
        if (klaar) return;
        klaar = true;
        stoppen.abort();
        opruimen();
      }, (zoom ? DUUR_ZOOM : DUUR) + 200);
    });
  };

  // Eerst de verantwoording (als die er staat); daarna de opening
  const wacht = () => {
    const bezet = () => !!document.querySelector('ot-verantwoording');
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
