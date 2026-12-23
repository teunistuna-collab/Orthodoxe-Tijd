/* Verantwoording bij het openen (aangeleverd 14-12-2026 als Verantwoording.html; beelden naast dit script). */
/* Orthodoxe Tijd | Verantwoording bij het openen van de app */
(() => {
  'use strict';
  const script = document.currentScript;
  const voorbeeld = !!script?.hasAttribute('data-voorbeeld');
  const basis = voorbeeld ? null : new URL('.', script.src);
  const seconden = Math.max(1, Math.min(120, Number(script.dataset.seconden) || 9));
  // Eenmalig per toestel (17-12-2026): opnieuw alleen als data-versie verandert (nieuwe tekst of versie van de app).
  // De volledige verantwoording staat altijd bovenaan Meer > Bronnen.
  const versie = script.dataset.versie || '1';
  const SLEUTEL = 'verantwoording-gezien';
  const gezien = () => { try { return localStorage.getItem(SLEUTEL) === versie; } catch { return false; } };
  const onthoud = () => { try { localStorage.setItem(SLEUTEL, versie); } catch { /* geen opslag */ } };
  // Alleen op Vandaag: de startpagina, ook met een oud #vandaag-adres
  const opVandaag = () => /^\/(index\.html)?$/.test(location.pathname) && ['', '#', '#vandaag', '#vandaag/'].includes(location.hash);
  const start = () => {
    if (!document.body || !('showModal' in HTMLDialogElement.prototype) ||
        document.querySelector('ot-verantwoording')) return;
    if (!voorbeeld && !opVandaag()) return;
    if (!voorbeeld && gezien()) return;
    const buitenste = () => !voorbeeld && window.self === window.top &&
      [...document.querySelectorAll('iframe')].some(f => {
        try { const u = new URL(f.src); return u.origin === location.origin && u.pathname === location.pathname; }
        catch { return false; }
      });
    if (buitenste()) return;
    const plek = document.createElement('ot-verantwoording');
    plek.lang = 'nl';
    const binnen = plek.attachShadow({mode:'open'});
    const css = document.createElement('style');
    if (script.nonce) css.nonce = script.nonce;
    css.textContent = ":host{all:initial}\n*,*::before,*::after{box-sizing:border-box}\ndialog{\n  --inkt:#2b1d12;--tekst:#4f3826;--rood:#742621;--accent:#80521a;--goud:#ae803e;\n  --papier:#f5e6c8;--meng:normal;--logo:brightness(0) sepia(1) invert(15%);\n  --knop1:#812e25;--knop2:#601a18;--knoptekst:#fff3d4;--rand:#a67126;\n  --glans:rgba(255,244,218,.08);\n  --ruimte:clamp(16px,3.2svh,34px);\n  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;\n  border:0;padding:0;margin:0;background:radial-gradient(ellipse at 50% 40%,#3b291a 0%,#17110d 65%);\n  color:var(--inkt);font:400 18px/1.42 'EB Garamond',Georgia,serif;\n  text-align:center;overflow:auto;overscroll-behavior:contain;color-scheme:light;\n  -webkit-text-size-adjust:100%;text-size-adjust:100%;\n}\ndialog::backdrop{background:#17110d}\ndialog.nacht{\n  --inkt:#f4e6c8;--tekst:#efe4cc;--rood:#f2d394;--accent:#e0b95a;--goud:#c3944d;\n  --papier:#21140f;--meng:normal;--logo:brightness(0) invert(94%) sepia(16%) saturate(533%) hue-rotate(339deg);\n  --knop1:#46291c;--knop2:#2e1b14;--knoptekst:#f3d9a1;--rand:#ba8f4c;\n  --glans:rgba(224,166,68,.13);color-scheme:dark;\n}\n.blad{\n  position:relative;display:flex;flex-direction:column;align-items:center;\n  isolation:isolate;width:min(100%,440px);min-height:100%;margin:auto;\n  background-color:var(--papier);background-image:var(--perkament);\n  background-repeat:repeat-y;background-size:100% auto;background-position:center top;\n  background-blend-mode:var(--meng);box-shadow:0 0 64px #0007;\n  padding:calc(26px + env(safe-area-inset-top,0px)) 23px calc(29px + env(safe-area-inset-bottom,0px));\n}\n.blad::before,.blad::after{pointer-events:none;position:absolute;content:\"\";z-index:-1}\n.blad::before{inset:0;background:radial-gradient(ellipse 75% 39% at 50% 28%,var(--glans),transparent)}\n.blad::after{inset:9px;border:1px solid color-mix(in srgb,var(--goud) 48%,transparent);border-radius:1px}\n.inhoud{width:100%;margin:auto;display:flex;flex-direction:column;align-items:center}\np,h1{margin:0}\n.naam{\n  font:500 clamp(15px,5vw,22px)/1.4 Cinzel,\"Trajan Pro\",Georgia,serif;\n  letter-spacing:.18em;text-indent:.18em;text-transform:uppercase;color:var(--accent)\n}\n.motto{font:italic 18px/1.35 \"EB Garamond\",Georgia,serif;color:var(--tekst);\n  display:flex;align-items:center;justify-content:center;gap:12px;margin:3px 0 0}\n.motto::before,.motto::after{content:\"\";width:32px;height:1px;background:linear-gradient(90deg,transparent,var(--goud))}\n.motto::after{transform:scaleX(-1)}\n.portret{width:100%;display:flex;align-items:center;justify-content:center;margin:var(--ruimte) 0 calc(var(--ruimte)*.72)}\n.lijst{position:relative;flex:none;width:clamp(124px,20svh,186px);max-width:54vw;aspect-ratio:1;\n  border-radius:50%;border:1px solid var(--goud);padding:4px;\n  box-shadow:0 4px 12px #542c1419,0 1px 3px #44200620}\n.beeld{width:100%;height:100%;border-radius:inherit;position:relative;overflow:hidden;\n  border:2px solid #ac803e;outline:1px solid #f4d18c;background:#c8924a}\n.ikoon{position:absolute;width:177%;max-width:none;height:auto;left:-40%;top:-12.5%;display:block}\n.sier{display:block;color:var(--goud);width:min(24%,100px);height:auto;fill:none;stroke:currentColor;stroke-width:1;\n  mask-image:linear-gradient(90deg,transparent 0%,#000 46%);margin:0 -1px}\n.spiegel{transform:scaleX(-1)}\nh1{font:600 clamp(32px,9.7vw,41px)/1.12 \"Cormorant Garamond\",Georgia,serif;color:var(--inkt);text-wrap:balance}\n.tekst{width:100%;max-width:356px;color:var(--tekst);font-size:clamp(17px,4.7vw,19px);line-height:1.41;\n  text-wrap:balance;margin-top:calc(var(--ruimte)*.53)}\n.tekst strong{font-weight:500;color:var(--rood)}\n.tekst p+p{margin-top:calc(var(--ruimte)*.52)}\n.ondertekening{margin-top:var(--ruimte)}\n.logo{display:block;width:clamp(171px,49vw,207px);max-width:100%;height:auto;filter:var(--logo);opacity:.94}\nfooter{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:calc(var(--ruimte)*1.25);max-width:100%}\nbutton{cursor:pointer;appearance:none;color:inherit;font:inherit;border:0;background:none;padding:0;\n  display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}\nbutton:focus-visible{outline:2px solid var(--rood);outline-offset:3px}\nbutton svg{stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;fill:none}\n.verder{position:relative;gap:18px;min-height:48px;padding:8px 22px;\n  background:linear-gradient(180deg,var(--knop1),var(--knop2));box-shadow:0 2px 6px #210c071c;\n  color:var(--knoptekst);border:1px solid var(--rand);border-radius:7px;\n  font:500 18px/1.25 \"EB Garamond\",Georgia,serif}\n.verder svg{width:18px;height:18px;flex-shrink:0}\n.tijd,.stand{flex:none;width:44px;height:44px;border-radius:50%;color:var(--accent)}\n.tijd svg{width:44px;height:44px}\n.baan{opacity:.33;stroke-width:1}\n.tijdlijn{stroke-width:1.8;stroke-dasharray:100;stroke-dashoffset:0}\n.pauze{stroke-width:2.6}\n.speel{stroke-width:1.4;fill:currentColor}\n.stand{position:absolute;right:13px;top:calc(15px + env(safe-area-inset-top,0px))}\n.stand svg{width:20px;height:20px}\n.stand[hidden],.zon,.nacht .maan,.speel,.stil .pauze{display:none}\n.nacht .zon,.stil .speel{display:block}\n.melding{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n@media(hover:hover){\n  .verder:hover{filter:brightness(1.13)}\n  .stand:hover,.tijd:hover{background:color-mix(in srgb,var(--goud) 14%,transparent)}\n}\n@media(max-height:740px){\n  dialog{--ruimte:17px}\n  .blad{padding-block:calc(23px + env(safe-area-inset-top,0px)) calc(23px + env(safe-area-inset-bottom,0px))}\n  .lijst{width:clamp(106px,19svh,140px)}\n  .tekst{line-height:1.35;font-size:17px}\n  .logo{width:176px}\n  h1{font-size:34px}\n}\n@media(max-width:350px){\n  .blad{padding-inline:19px}\n  .verder{font-size:17px;gap:10px;padding-inline:14px}\n  .stand{right:10px}\n}\n@media(max-height:620px){\n  dialog{--ruimte:12px}\n  .lijst{width:95px}\n  .logo{width:155px}\n  .motto{font-size:16px}\n  .naam{font-size:16px}\n  h1{font-size:31px}\n  .tekst{font-size:16px}\n}\n@media(prefers-reduced-motion:no-preference){\n  dialog.weg{opacity:0;transition:opacity .32s ease}\n  dialog.weg::backdrop{opacity:0;transition:opacity .32s ease}\n}\n@media(forced-colors:active){button{border:1px solid ButtonText}.logo{background:white;filter:none}}";
    const sjabloon = document.createElement('template');
    sjabloon.innerHTML = "<dialog aria-labelledby=\"titel\" aria-describedby=\"verantwoordelijk psalmen\">\n  <div class=\"blad\">\n    <button class=\"stand\" type=\"button\" aria-label=\"Donkere modus\" aria-pressed=\"false\" title=\"Donkere modus\">\n      <svg class=\"maan\" viewBox=\"0 0 24 24\"><path d=\"M20.2 14A8.8 8.8 0 0 1 10 3.8 8.8 8.8 0 1 0 20.2 14Z\"/></svg>\n      <svg class=\"zon\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"4.3\"/><path d=\"M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2m0-15.6-2.2 2.2M6.4 17.6l-2.2 2.2\"/></svg>\n    </button>\n    <div class=\"inhoud\">\n      <header>\n        <p class=\"naam\">Orthodoxe Tijd</p>\n        <p class=\"motto\">Gebed door dag en jaar</p>\n      </header>\n      <div class=\"portret\">\n        <svg class=\"sier\" viewBox=\"0 0 100 24\" preserveAspectRatio=\"xMaxYMid meet\" aria-hidden=\"true\"><path d=\"M0 12h61m14 0h24M52 9l8 3-8 3m33-6-8 3 8 3\"/><path d=\"m68 5 1.8 5.2L75 12l-5.2 1.8L68 19l-1.8-5.2L61 12l5.2-1.8Z\" fill=\"currentColor\"/><circle cx=\"40\" cy=\"12\" r=\"1.6\" fill=\"currentColor\"/></svg>\n        <div class=\"lijst\">\n          <div class=\"beeld\"><img class=\"ikoon\" width=\"1050\" height=\"1400\" alt=\"Ikoon van de heilige Irenaeus van Lyon\" fetchpriority=\"high\"></div>\n        </div>\n        <svg class=\"sier spiegel\" viewBox=\"0 0 100 24\" preserveAspectRatio=\"xMaxYMid meet\" aria-hidden=\"true\"><path d=\"M0 12h61m14 0h24M52 9l8 3-8 3m33-6-8 3 8 3\"/><path d=\"m68 5 1.8 5.2L75 12l-5.2 1.8L68 19l-1.8-5.2L61 12l5.2-1.8Z\" fill=\"currentColor\"/><circle cx=\"40\" cy=\"12\" r=\"1.6\" fill=\"currentColor\"/></svg>\n      </div>\n      <h1 id=\"titel\">Verantwoording</h1>\n      <div class=\"tekst\">\n        <p id=\"verantwoordelijk\">De inhoud van deze app staat onder verantwoordelijkheid van het <strong>St&nbsp;Irenaeus Orthodox Theologisch&nbsp;Instituut</strong>.</p>\n        <p id=\"psalmen\">De vertalingen van de Psalmen zijn gemaakt door het instituut en uitgegeven samen met het Nederlands-Vlaams Bijbelgenootschap.</p>\n      </div>\n      <div class=\"ondertekening\"><img class=\"logo\" width=\"839\" height=\"223\" alt=\"St Irenaeus Orthodox Theologisch Instituut\"></div>\n      <footer>\n        <button class=\"verder\" type=\"button\" autofocus>Verder naar Vandaag<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M2 10h15m-6-6 6 6-6 6\"/></svg></button>\n        <button class=\"tijd\" type=\"button\" title=\"Automatisch doorgaan pauzeren\" aria-label=\"Automatisch doorgaan pauzeren\">\n          <svg viewBox=\"0 0 44 44\" aria-hidden=\"true\">\n            <circle class=\"baan\" cx=\"22\" cy=\"22\" r=\"19\"/>\n            <circle class=\"tijdlijn\" cx=\"22\" cy=\"22\" r=\"19\" pathLength=\"100\" transform=\"rotate(-90 22 22)\"/>\n            <path class=\"pauze\" d=\"M19 17v10m6-10v10\"/><path class=\"speel\" d=\"m19 16 9 6-9 6Z\"/>\n          </svg>\n        </button>\n      </footer>\n      <div class=\"melding\" role=\"status\" aria-live=\"polite\"></div>\n    </div>\n  </div>\n</dialog>";
    binnen.append(css, sjabloon.content);
    const zoek = s => binnen.querySelector(s);
    const venster = zoek('dialog');
    const stand = zoek('.stand');
    const tijd = zoek('.tijd');
    const verder = zoek('.verder');
    const lijn = zoek('.tijdlijn');
    const melding = zoek('.melding');
    const html = document.documentElement;
    const bestanden = {};
    const bron = naam => bestanden[naam] || new URL(naam, basis).href;
    zoek('.ikoon').src = bron('irenaeus.webp');
    zoek('.logo').src = bron('instituut.png');
    // Zelfde papyrus als de app (15-12-2026): licht en donker uit /images/ui
    const papyrus = naam => 'url("' + new URL('/images/ui/' + naam, location.href).href + '")';
    const nacht = actief => {
      venster.style.setProperty('--perkament', papyrus(actief ? 'perkament-donker.webp' : 'perkament-licht.webp'));
      venster.classList.toggle('nacht', actief);
      stand.setAttribute('aria-pressed', String(actief));
      stand.title = actief ? 'Lichte modus' : 'Donkere modus';
    };
    const thema = () => nacht(html.classList.contains('donker') || html.classList.contains('lees-nacht'));
    const volg = new MutationObserver(thema);
    if (voorbeeld) {
      nacht(location.hash === '#donker');
      stand.addEventListener('click', () => {
        nacht(!venster.classList.contains('nacht'));
        pauzeer(true);
      });
    } else {
      stand.hidden = true;
      thema();
      volg.observe(html,{attributes:true,attributeFilter:['class']});
    }
    let klaar = false, stil = false, beeld = 0, verstreken = 0, laatste = 0;
    const duur = seconden * 1000;
    const minder = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const luisteren = new AbortController();
    const opties = {signal:luisteren.signal};
    function opruimen() {
      volg.disconnect();
      if (venster.open) venster.close();
      plek.remove();
      if (voorbeeld) location.assign('https://www.orthodoxetijd.nl/');
    }
    function door(direct=false) {
      if (klaar) return;
      klaar = true;
      if (!voorbeeld) onthoud();
      luisteren.abort();
      cancelAnimationFrame(beeld);
      if (direct || minder || voorbeeld) { opruimen(); return; }
      venster.classList.add('weg');
      setTimeout(opruimen, 330);
    }
    function pauzeer(waarde) {
      stil = waarde;
      tijd.classList.toggle('stil', stil);
      tijd.title = stil ? 'Automatisch doorgaan hervatten' : 'Automatisch doorgaan pauzeren';
      tijd.setAttribute('aria-label',tijd.title);
      melding.textContent = stil ? 'Automatisch doorgaan gepauzeerd.' : 'Automatisch doorgaan hervat.';
      laatste = 0;
      plan();
    }
    function plan() {
      cancelAnimationFrame(beeld);
      if (!(klaar || stil || document.hidden)) beeld = requestAnimationFrame(tik);
    }
    function tik(nu) {
      if (klaar || stil || document.hidden) return;
      if (laatste) verstreken += Math.max(0,nu-laatste);
      laatste = nu;
      if (!minder) lijn.style.strokeDashoffset = String(100*Math.min(verstreken/duur,1));
      if (verstreken >= duur) door();
      else beeld = requestAnimationFrame(tik);
    }
    tijd.addEventListener('click', () => pauzeer(!stil));
    verder.addEventListener('click', () => door());
    venster.addEventListener('cancel',e => { e.preventDefault(); door(); });
    venster.addEventListener('keydown',e => {
      if (e.key === 'Tab' && !stil) pauzeer(true);
    });
    venster.addEventListener('scroll', () => {if (!stil && venster.scrollTop > 1) pauzeer(true);});
    document.addEventListener('visibilitychange',() => { laatste=0; plan(); },opties);
    if (!voorbeeld) window.addEventListener('hashchange',() => {
      if (!opVandaag()) door(true);
    },opties);
    document.body.append(plek);
    try { venster.showModal(); } catch { volg.disconnect(); luisteren.abort(); plek.remove(); return; }
    venster.scrollTop = 0;
    if (!voorbeeld) {
      const oud = document.getElementById('intro');
      if (oud) { oud.hidden = true; oud.style.setProperty('display','none','important'); }
    }
    melding.textContent = 'Na ' + seconden + ' seconden gaat u automatisch naar Vandaag. U kunt de timer pauzeren.';
    requestAnimationFrame(() => {
      if (buitenste()) {door(true); return;}
      plan();
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
  if (voorbeeld) window.addEventListener('pageshow',e=>{ if(e.persisted) start(); });
})();
