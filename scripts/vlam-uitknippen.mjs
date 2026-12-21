// Knipt de vlam uit de brandende foto van de gebedshoek (public/images/adem/vlam.webp, voor KaarsHoek.tsx) en maakt de
// kleinere versie van de gedoofde foto. Draaien: node scripts/vlam-uitknippen.mjs
import sharp from 'sharp';
// 1. De vlam uit de brandende foto: uitsnede rond de vlam, transparantie volgens de helderheid (donkere muur weg)
const X = 85, Y = 446, W = 100, H = 200; // gebied rond de vlam in gebedshoek-941 (foto 21-12-2026: vlam ~ x 125-145, y 568-636)
const { data, info } = await sharp('public/images/adem/gebedshoek-941.webp').extract({ left: X, top: Y, width: W, height: H }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const uit = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 3, o = (y * W + x) * 4;
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  let a = Math.min(1, Math.max(0, (l - 115) / 115)); // onder 115 (muur en gloed van de muur) doorzichtig, vanaf 230 vol
  a = Math.pow(a, 0.8);
  // randen van de uitsnede zacht laten verlopen (geen zichtbare rechthoek)
  const rand = Math.min(x, W - 1 - x, y, H - 1 - y); a *= Math.min(1, rand / 18);
  // onderaan (lontje en was) zacht uitlopen, zodat er geen rand van de was meekomt
  const ondergrens = Y + y; if (ondergrens > 632) a *= Math.max(0, 1 - (ondergrens - 632) / 10);
  uit[o] = r; uit[o + 1] = g; uit[o + 2] = b; uit[o + 3] = Math.round(a * 255);
}
await sharp(uit, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile('public/images/adem/vlam.webp');
console.log('vlam.webp', W, 'x', H, '(linksboven in de brandende foto op', X, Y, ')');
