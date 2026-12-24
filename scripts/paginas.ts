// Na het bouwen: een eigen HTML-bestand per pagina (dist/psalmen/50.html) met eigen titel, omschrijving en tekst, plus
// sitemap.xml, robots.txt en 404.html. Zo kent een zoekmachine elke pagina apart. De app zelf is overal dezelfde; de tekst in
// <noscript> is voor lezers en zoekmachines zonder JavaScript. Teksten komen uit dezelfde bronnen als de app, niets nieuws.
// Niet opgenomen: persoonlijke schermen en losse heiligen (die hebben geen eigen adres).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BEGRIPPEN } from '../src/lib/begrippen';
import type { Boek } from '../src/lib/boeken';
import { ADEM_POPUPS, ETMAAL_INFO, JAAR_INFO, PASCHA_INFO, WEEK_INFO, type PopupInhoud } from '../src/lib/cyclusTeksten';
import { naamVan, serviceConfig, slugVan } from '../src/lib/etmaal';
import { BEWEEGLIJKE_FEESTEN, GROTE_FEESTEN, OVERIGE_VASTE } from '../src/lib/feesten';
import { GEBEDEN } from '../src/lib/gebeden';
import { GEBOORTE_STAPPEN } from '../src/lib/geboortecyclus';
import { ALLE_HEILIGEN } from '../src/lib/heiligen';
import { PERIODS } from '../src/lib/jaartijd';
import { STAPPEN as LITURGIE } from '../src/lib/liturgie';
import { STAPPEN as PASCHA } from '../src/lib/paascyclus';
import { STAP_INHOUD } from '../src/lib/paascyclusTeksten';
import { zonderOpschrift, type PsalmTeksten } from '../src/lib/psalmen';
import { DAY_POPUPS, PERIOD_POPUPS } from '../src/lib/weekJaarTeksten';

const SITE = 'https://www.orthodoxetijd.nl';
type Pagina = { pad: string; titel: string; oms: string; tekst?: string[]; stil?: true };
const json = <T,>(pad: string) => JSON.parse(readFileSync(`public/data/${pad}.json`, 'utf8')) as T;

const plat = (p: PopupInhoud): string[] => [
  p.highlight ?? '', ...p.paragraphs,
  ...(p.sections ?? []).flatMap((s) => [s.heading ?? '', ...(s.paragraphs ?? []), ...(s.items ?? []), ...(s.after ?? []), s.note ?? '', ...(s.table?.rows.map((r) => r.join(' · ')) ?? [])]),
].filter(Boolean);
const popup = (pad: string, kop: string, p: PopupInhoud): Pagina => ({ pad, titel: `${p.title} — ${kop}`, oms: [p.subtitle, ...p.paragraphs].filter(Boolean).join('. '), tekst: plat(p) });
const lees = (pad: string, kop: string, info: Record<string, PopupInhoud>) => Object.entries(info).map(([k, p]) => popup(`${pad}/lees/${k}`, kop, p));

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const kerkdatum = (md: string) => `${md.split('-')[1]} ${MAANDEN[Number(md.split('-')[0]) - 1]}`;
const heiligen = ALLE_HEILIGEN.filter((h) => h.type === 'saint');
const heiligeRegel = (h: (typeof heiligen)[number]) => `${h.zondagTussen ? `zondag tussen ${h.zondagTussen.map(kerkdatum).join(' en ')}` : kerkdatum(h.md)}: ${h.naam}`;

type Onderdeel = { titel?: string; tekst?: string | null; psalm?: number; hexapsalm?: number };
const uurTekst = (slug: string) =>
  json<{ onderdelen: Onderdeel[] }>(`uren/${slug}`).onderdelen.flatMap((o) => (o.psalm ?? o.hexapsalm ? [`Psalm ${o.psalm ?? o.hexapsalm}`] : o.titel && o.tekst ? [o.titel, o.tekst] : []));

const paginas: Pagina[] = [
  { pad: 'kalender', titel: 'Orthodoxe kalender', oms: 'De orthodoxe kalender in het Nederlands: feesten, heiligen, vastendagen en Schriftlezingen per dag, volgens de oude en de nieuwe kalender.' },
  { pad: 'bidden', titel: 'Orthodox bidden', oms: 'Bid de gebedsuren, de psalmen, het Jezusgebed en de dagelijkse orthodoxe gebeden in het Nederlands.' },
  { pad: 'ontdek', titel: 'Ontdek het orthodoxe leven', oms: 'De cycli van dag, week en jaar, de feesten, de heiligen, het vasten en de Goddelijke Liturgie uitgelegd.' },
  { pad: 'adem', titel: 'Het Jezusgebed', oms: 'Het Jezusgebed bidden op het ritme van de adem: uitleg, gebedsvormen en het gebedssnoer.' },
  { pad: 'etmaal', titel: 'De orthodoxe gebedsuren', oms: 'De gebedsuren van het etmaal: Vespers, Completen, Middernachtsdienst, Metten en de Uren.', tekst: serviceConfig.map((d) => `${naamVan(d)}: ${d.hoofdgedachtenis}`) },
  { pad: 'week', titel: 'De orthodoxe weekcyclus', oms: 'Elke dag van de week heeft in de orthodoxe Kerk een eigen gedachtenis.', tekst: Object.values(DAY_POPUPS).map((d) => `${d.title}: ${d.subtitle}`) },
  { pad: 'jaar', titel: 'Het orthodoxe kerkelijk jaar', oms: 'De perioden van het kerkelijk jaar, van Kersttijd tot Pinkstertijd.', tekst: PERIODS.map((p) => `${p.label}: ${p.short}`) },
  { pad: 'pascha', titel: 'Orthodox Pascha en de Paschacyclus', oms: 'De weg naar Pascha: de voorbereidende zondagen, de Grote Vasten, de Goede Week, Pascha en Pinksteren.', tekst: PASCHA.map((p) => `${p.label}: ${p.short}`) },
  { pad: 'geboorte', titel: 'De Geboorte van Christus en Theofanie', oms: 'De Geboortecyclus: van de Geboortevasten tot Theofanie.', tekst: GEBOORTE_STAPPEN.map((p) => `${p.label}: ${p.short}`) },
  { pad: 'gebeden', titel: 'Orthodoxe gebeden', oms: 'Orthodoxe gebeden in het Nederlands: Onze Vader, Wees gegroet, de geloofsbelijdenis en meer.' },
  { pad: 'vasten', titel: 'Orthodox vasten', oms: 'Is het vandaag een vastendag, en wat eet je dan? De vastenperioden en vastenregels van de orthodoxe Kerk.' },
  { pad: 'heiligen', titel: 'Orthodoxe heiligen', oms: 'De orthodoxe heiligen per maand en per groep, met de Heiligen van de Lage Landen.' },
  { pad: 'feesten', titel: 'Orthodoxe feesten', oms: 'De grote feesten en andere feestdagen van de orthodoxe Kerk, met datum, betekenis en troparion.', tekst: GROTE_FEESTEN.map((f) => f.naam) },
  { pad: 'psalmen', titel: 'Psalter: de psalmen in het Nederlands', oms: 'Lees en bid de psalmen in het Nederlands volgens de nummering van de Septuagint, ook per kathisma.' },
  { pad: 'liturgie', titel: 'De Goddelijke Liturgie', oms: 'De Goddelijke Liturgie stap voor stap uitgelegd.', tekst: LITURGIE.map((s) => `${s.titel}: ${s.kort}`) },
  { pad: 'communie', titel: 'Communie en biecht', oms: 'Voorbereiding op de heilige Communie en de biecht, met dankgebeden.' },
  { pad: 'boeken', titel: 'Orthodoxe boeken in het Nederlands', oms: 'Een overzicht van Nederlandstalige orthodoxe boeken.' },
  { pad: 'woordenlijst', titel: 'Orthodoxe woordenlijst', oms: 'Begrippen uit de orthodoxe Kerk kort uitgelegd.', tekst: BEGRIPPEN.map((b) => `${b.woord}: ${b.kort}`) },
  { pad: 'bronnen', titel: 'Bronnen en verantwoording', oms: 'De bronnen en verwijzingen van Orthodoxe Tijd.' },
  // Wel een eigen titel, niet in de zoekmachine
  ...[['meer', 'Meer'], ['instellingen', 'Instellingen'], ['gedachtenis', 'Gedachtenis'], ['gebedsregel', 'Mijn gebedsritme']].map(([pad, titel]) => ({ pad, titel, oms: titel, stil: true as const })),

  ...Object.values(json<PsalmTeksten>('psalmen')).map((p): Pagina => {
    const regels = zonderOpschrift(String(p.lxx), p).verzen.filter((v) => !v.kop).flatMap((v) => v.regels);
    return { pad: `psalmen/${p.lxx}`, titel: `Psalm ${p.lxx}${p.mt && p.mt !== p.lxx ? ` (${p.mt})` : ''}`, oms: `Psalm ${p.lxx} in het Nederlands, volgens de Septuagint. ${regels.slice(0, 4).join(' ')}`, tekst: regels };
  }),
  ...serviceConfig.map((d): Pagina => ({ pad: `etmaal/${slugVan(d)}`, titel: `${naamVan(d)} — orthodox gebedsuur`, oms: `${naamVan(d)}: ${d.hoofdgedachtenis}. ${d.kernvers.verses.join(' ')}`, tekst: [d.hoofdgedachtenis, ...uurTekst(slugVan(d))] })),
  ...Object.entries(DAY_POPUPS).map(([k, p]) => popup(`week/${k}`, 'orthodoxe weekcyclus', p)),
  ...Object.entries(PERIOD_POPUPS).map(([k, p]) => popup(`jaar/${k}`, 'orthodox kerkelijk jaar', p)),
  ...PASCHA.map((s) => ({ ...popup(`pascha/${s.key}`, 'Paschacyclus', STAP_INHOUD[s.key]), titel: `${s.label} — Paschacyclus` })),
  ...GEBOORTE_STAPPEN.map((s): Pagina => ({ pad: `geboorte/${s.key}`, titel: `${s.label} — Geboortecyclus`, oms: `${s.label}: ${s.short}.` })),
  ...lees('adem', 'het Jezusgebed', ADEM_POPUPS),
  ...lees('etmaal', 'de gebedsuren', ETMAAL_INFO),
  ...lees('week', 'orthodoxe weekcyclus', WEEK_INFO),
  ...lees('jaar', 'orthodox kerkelijk jaar', JAAR_INFO),
  ...lees('pascha', 'Paschacyclus', PASCHA_INFO),
  ...LITURGIE.map((s) => ({ ...popup(`liturgie/lees/${s.id}`, '', s.inhoud), titel: `${s.titel} — de Goddelijke Liturgie`, oms: s.kort })),
  // Palmzondag, Hemelvaart en Pinksteren staan in twee lijsten; het grote feest gaat voor. Pascha heeft een eigen pagina (/pascha)
  ...[...GROTE_FEESTEN, ...OVERIGE_VASTE, ...BEWEEGLIJKE_FEESTEN].filter((f, i, a) => f.id !== 'pascha' && a.findIndex((g) => g.id === f.id) === i).map((f): Pagina => ({
    pad: `feesten/${f.id}`, titel: `${f.naam} — orthodox feest`, oms: f.toelichting ?? `${f.naam} in de orthodoxe Kerk.`,
    tekst: [f.md ? `Kerkelijke datum: ${kerkdatum(f.md)}` : '', f.toelichting ?? '', f.traditie ?? '', f.troparion ? `Troparion: ${f.troparion}` : ''].filter(Boolean),
  })),
  // De gebeden die de app nu toont (VRIJ in GebedenMobiel.tsx)
  ...GEBEDEN.filter((g) => ['begingebeden', 'onze-vader', 'moeder-gods-en-maagd', 'geloofsbelijdenis-pdf', 'slotgebeden'].includes(g.id)).map((g): Pagina => ({
    pad: `gebeden/${g.categorie}/${g.id}`, titel: `${g.titel} — orthodox gebed`, oms: `${g.titel} in het Nederlands. ${g.tekst}`, tekst: g.tekst.split('\n'),
  })),
  ...MAANDEN.map((m, i): Pagina => {
    const lijst = heiligen.filter((h) => h.md.startsWith(`${i + 1}-`));
    return { pad: `heiligen/${i + 1}`, titel: `Orthodoxe heiligen in ${m}`, oms: `De orthodoxe heiligen van ${m}, per kerkelijke dag.`, tekst: lijst.map(heiligeRegel) };
  }),
  { pad: 'heiligen/lage-landen', titel: 'Heiligen van de Lage Landen', oms: 'De orthodoxe heiligen van Nederland en België, met hun gedachtenisdag.', tekst: heiligen.filter((h) => h.nl).map(heiligeRegel) },
  ...json<Boek[]>('boeken').map((b): Pagina => ({ pad: `boeken/${b.slug}`, titel: `${b.titel}${b.auteur ? ` — ${b.auteur}` : ''}`, oms: b.samenvatting || b.titel, tekst: [b.samenvatting] })),
  ...BEGRIPPEN.map((b): Pagina => ({ pad: `woordenlijst/${b.id}`, titel: `${b.woord} — orthodoxe woordenlijst`, oms: b.kort, tekst: b.uitleg })),
];

const veilig = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Hooguit ± 155 tekens, op een heel woord: zoveel toont een zoekmachine. */
const kort = (s: string) => {
  const t = s.replace(/\s+/g, ' ').replace(/([.:!?])\./g, '$1').trim();
  return t.length <= 158 ? t : `${t.slice(0, t.lastIndexOf(' ', 155)).replace(/[,;:.]$/, '')}…`;
};
function vervang(html: string, van: RegExp, naar: string) {
  if (!van.test(html)) throw new Error(`index.html mist ${van}`);
  return html.replace(van, () => naar);
}

const basis = readFileSync('dist/index.html', 'utf8');
const links = `<nav><a href="/">Vandaag</a> ${paginas.filter((p) => !p.stil && !p.pad.includes('/')).map((p) => `<a href="/${p.pad}">${veilig(p.titel)}</a>`).join(' ')}</nav>`;
function maak(p: Pagina) {
  const titel = veilig(`${p.titel} — Orthodoxe Tijd`);
  const oms = veilig(kort(p.oms));
  const url = `${SITE}/${p.pad}`;
  const onder = paginas.filter((q) => !q.stil && q.pad.startsWith(`${p.pad}/`)).map((q) => `<li><a href="/${q.pad}">${veilig(q.titel)}</a></li>`).join('');
  let h = basis;
  h = vervang(h, /<title>[^<]*<\/title>/, `<title>${titel}</title>`);
  h = vervang(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${oms}" />${p.stil ? '\n    <meta name="robots" content="noindex" />' : ''}`);
  h = vervang(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);
  h = vervang(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`);
  h = vervang(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${titel}" />`);
  h = vervang(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${oms}" />`);
  return vervang(h, /<div id="root"><\/div>/, `<div id="root"></div>\n    <noscript><main><h1>${veilig(p.titel)}</h1>${(p.tekst ?? [p.oms]).map((t) => `<p>${veilig(t)}</p>`).join('')}${onder && `<ul>${onder}</ul>`}</main>${links}</noscript>`);
}

const dubbel = paginas.map((p) => p.pad).filter((p, i, a) => a.indexOf(p) !== i);
if (dubbel.length) throw new Error(`Dubbele pagina's: ${dubbel}`);
for (const p of paginas) {
  if (!/^[a-z0-9/-]+$/.test(p.pad) || !p.titel || !p.oms) throw new Error(`Ongeldige pagina: ${JSON.stringify(p).slice(0, 200)}`);
  mkdirSync(dirname(`dist/${p.pad}`), { recursive: true });
  writeFileSync(`dist/${p.pad}.html`, maak(p));
}
writeFileSync('dist/index.html', vervang(basis, /<div id="root"><\/div>/, `<div id="root"></div>\n    <noscript>${links}</noscript>`));
// Onbekend adres: de app opent met de melding dat de pagina niet bestaat; de server antwoordt met 404
writeFileSync('dist/404.html', vervang(vervang(basis, /\s*<link rel="canonical"[^>]*>/, ''), /<meta name="description"/, '<meta name="robots" content="noindex" />\n    <meta name="description"'));
const zichtbaar = ['', ...paginas.filter((p) => !p.stil).map((p) => p.pad)];
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${zichtbaar.map((p) => `<url><loc>${SITE}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`paginas: ${paginas.length} pagina's, ${zichtbaar.length} in de sitemap`);
