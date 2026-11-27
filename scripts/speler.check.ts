// Controle van de speler (lib/speler.ts): de pure staatfuncties. Draaien: npm run check:speler
import assert from 'node:assert/strict';
import { bronVan, heeftOpname, naEinde, naFout, naVolgende, naVorige, opnieuw, type SpelerStaat } from '../src/lib/speler';

const s = (index: number, lijst = [83, 84, 85]): SpelerStaat => ({ lijst, index, speelt: true, titel: 'Negende uur', klaar: false, melding: null });

// Na het einde van een opname de volgende; na de laatste klaar (niet meer spelend)
assert.equal(naEinde(s(0)).index, 1);
assert.deepEqual(naEinde(s(2)), { ...s(2), speelt: false, klaar: true });
// Een opname die niet laadt: door naar de volgende, met een melding
assert.equal(naFout(s(0)).index, 1);
assert.equal(naFout(s(0)).melding, 'Psalm 83 kon niet worden geladen');
assert.equal(naFout(s(2)).klaar, true);
// Volgende op de laatste: blijft staan; vorige op de eerste: blijft op de eerste
assert.deepEqual(naVolgende(s(2)), s(2));
assert.equal(naVolgende(s(1)).index, 2);
assert.equal(naVorige(s(0)).index, 0);
assert.equal(naVorige(s(2)).index, 1);
// Opnieuw na het einde: bij de eerste, niet klaar
assert.deepEqual(opnieuw({ ...s(2), klaar: true, speelt: false }), { ...s(0), speelt: false });
// Bronnen
assert.equal(bronVan(84), '/audio/psalmen/psalm-084.mp3');
assert.equal(bronVan(1), null);
assert.equal(heeftOpname(148), true);
assert.equal(heeftOpname(1), false);

console.log('speler: alle controles geslaagd');
