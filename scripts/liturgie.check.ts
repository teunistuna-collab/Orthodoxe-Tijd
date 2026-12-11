// Controle van de Liturgie-gegevens (lib/liturgie.ts; spec docs/superpowers/specs/2026-12-11-liturgie-design.md).
// Draaien: npm run check:liturgie
import assert from 'node:assert/strict';
import { GROEPEN, LITURGIE_BRON, LITURGIE_DIENST_INDELING, LITURGIE_INLEIDING, STAPPEN, WAAR_IN_DE_KERK, controleerLiturgie, stapVan } from '../src/lib/liturgie';

assert.deepEqual(controleerLiturgie(), []);
assert.equal(STAPPEN.length, 10);
assert.deepEqual(STAPPEN.map((s) => s.nr), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
// Stap 1 (de oorsprong) staat los; de stappen 2–10 elk in precies één groep, in volgorde (bron: "Na de voorbereiding
// (nummer 2 en 3) valt de dienst in twee delen")
assert.deepEqual(GROEPEN.flatMap((g) => g.stappen), STAPPEN.slice(1).map((s) => s.id));
assert.deepEqual(GROEPEN[0].stappen, ['voorbereiding', 'proskomidie']);
assert.ok(LITURGIE_DIENST_INDELING.startsWith('Na de voorbereiding (nummer 2 en 3) valt de dienst in twee delen'));
assert.deepEqual(GROEPEN.map((g) => g.titel), ['De voorbereiding', 'De dienst van het Woord', 'De dienst van de Eucharistie']);
// Bron letterlijk: steekproeven
assert.ok(LITURGIE_INLEIDING[0].startsWith('De Goddelijke Liturgie is de belangrijkste dienst van de orthodoxe kerk'));
assert.equal(STAPPEN[0].inhoud.sections?.[0].heading, 'Waar het op teruggaat');
assert.equal(STAPPEN[1].inhoud.sections?.[0].heading, 'Wat er gebeurt');
assert.ok(STAPPEN.every((s) => s.inhoud.sections?.some((x) => x.heading === 'Wat het betekent')));
assert.equal(WAAR_IN_DE_KERK.paragraphs.length, 2);
assert.ok(LITURGIE_BRON[0].includes('Fountain of Immortality'));
assert.equal(STAPPEN[2].inhoud.sections?.[0].items?.length, 5);
assert.ok(STAPPEN[9].inhoud.sections?.[1].items?.[2].startsWith('De liturgie neemt een hoge plaats in'));
// Onbekende id
assert.equal(stapVan('bestaat-niet'), undefined);
console.log('check:liturgie in orde');
