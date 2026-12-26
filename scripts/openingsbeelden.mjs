// Openingsbeeld op de iPhone (26-12-2026): iOS toont dit als de app vanaf het beginscherm opent, tot de pagina er is. Het is
// het introscherm uit index.html (#intro) zonder de tekst: leem en kruis op precies dezelfde plek, zodat het ongemerkt
// overvloeit; de naam komt daarna zacht op. Verandert #intro, draai dan opnieuw: node scripts/openingsbeelden.mjs
// iOS kiest alleen een beeld dat precies de schermmaat heeft; een nieuwe maat hieronder toevoegen werkt ook index.html bij.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

// breedte, hoogte in punten, pixels per punt
const SCHERMEN = [
  [375, 667, 2], // SE, 8
  [414, 736, 3], // 8 Plus
  [414, 896, 2], // XR, 11
  [414, 896, 3], // XS Max, 11 Pro Max
  [375, 812, 3], // X, XS, 11 Pro, 12 en 13 mini
  [390, 844, 3], // 12, 13, 14, 16e
  [428, 926, 3], // 12 en 13 Pro Max, 14 Plus
  [393, 852, 3], // 14 Pro, 15, 16
  [430, 932, 3], // 14 en 15 Pro Max, 15 en 16 Plus
  [402, 874, 3], // 16 Pro, 17, 17 Pro
  [420, 912, 3], // Air
  [440, 956, 3], // 16 en 17 Pro Max
];
const MAP = 'public/images/opening';
mkdirSync(MAP, { recursive: true });
const links = await Promise.all(SCHERMEN.map(async ([b, h, d]) => {
  const W = b * d, H = h * d;
  const waas = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <radialGradient id="r" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${W / 2} ${H * 0.45}) scale(${W * 1.2} ${H * 0.9})"><stop offset=".5" stop-color="#281408" stop-opacity="0"/><stop offset="1" stop-color="#281408" stop-opacity=".5"/></radialGradient>
    <radialGradient id="l" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${W / 2} ${H * 0.4}) scale(${W * 0.7} ${H * 0.5})"><stop offset="0" stop-color="#ffe2aa" stop-opacity=".18"/><stop offset=".7" stop-color="#ffe2aa" stop-opacity="0"/></radialGradient>
  </defs><rect width="100%" height="100%" fill="url(#r)"/><rect width="100%" height="100%" fill="url(#l)"/></svg>`;
  const kb = Math.round(Math.min(b * 0.35, 160) * d), kh = Math.round((kb * 506) / 360);
  const kruis = await sharp('public/images/ui/intro-kruis.webp').resize(kb, kh).png().toBuffer();
  // drop-shadow(0 10px 18px rgba(30,14,4,.55)): de vorm van het kruis, vervaagd
  const plek = { left: Math.round((W - kb) / 2), top: Math.round((H - kh) / 2) };
  const vorm = await sharp({ create: { width: W, height: H, channels: 4, background: '#0000' } }).composite([{ input: kruis, left: plek.left, top: plek.top + 10 * d }]).png().toBuffer();
  const ruw = await sharp(vorm).extractChannel(3).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const alfa = await sharp(ruw.data, { raw: ruw.info }).blur(18 * d).linear(0.55, 0).extractChannel(0).raw().toBuffer();
  const schaduw = await sharp({ create: { width: W, height: H, channels: 3, background: '#1e0e04' } }).joinChannel(alfa, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  const naam = `iphone-${W}x${H}.jpg`;
  await sharp('public/images/ui/intro-leem.webp').resize(W, H, { fit: 'cover' })
    .composite([{ input: Buffer.from(waas) }, { input: schaduw }, { input: kruis, ...plek }])
    .jpeg({ quality: 82, mozjpeg: true }).toFile(`${MAP}/${naam}`);
  return `    <link rel="apple-touch-startup-image" media="(device-width: ${b}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)" href="/images/opening/${naam}" />`;
}));
const html = readFileSync('index.html', 'utf8');
const nl = html.includes('\r\n') ? '\r\n' : '\n';
const [van, tot] = ['<!-- Openingsbeeld iPhone: scripts/openingsbeelden.mjs -->', '<!-- einde openingsbeeld -->'];
const i = html.indexOf(van), j = html.indexOf(tot);
if (i < 0 || j < i) throw new Error('index.html mist de merktekens van het openingsbeeld');
writeFileSync('index.html', html.slice(0, i + van.length) + nl + links.join(nl) + nl + '    ' + html.slice(j));
