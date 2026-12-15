// Controle van de speler (lib/speler.ts): de pure staatfuncties. Draaien: npm run check:speler
import assert from 'node:assert/strict';
import { KATHISMATA } from '../src/lib/psalmen';
import { aantalPsalmen, bronVan, kathismaLijst, naamVanStuk, hervat, heeftOpname, koppelMediaSession, naEinde, naFout, naVolgende, naVorige, opnieuw, pauze, type SpelerStaat } from '../src/lib/speler';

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

// Vergrendelscherm (Media Session): afspelen en pauze doen precies dat (geen wissel), en een browser die een knop niet kent
// (setActionHandler gooit) breekt het laden van de app niet; de andere knoppen worden wel gekoppeld
{
  const gekoppeld: Record<string, unknown> = {};
  const ms = { setActionHandler: (actie: string, f: unknown) => { if (actie === 'previoustrack') throw new TypeError('onbekend'); gekoppeld[actie] = f; } };
  assert.doesNotThrow(() => koppelMediaSession(ms));
  assert.equal(gekoppeld.play, hervat);
  assert.equal(gekoppeld.pause, pauze);
  assert.ok(typeof gekoppeld.nexttrack === 'function');
}

// Fragmenten van de voorlezer (Plaatsing.txt)
assert.equal(bronVan('inleiding'), '/audio/psalmen/000_Inleiding.mp3');
assert.equal(bronVan('psalmen-slot'), '/audio/psalmen/psalmen-slot.mp3');
assert.equal(naamVanStuk(50), 'Psalm 50');
assert.equal(naFout({ ...s(0), lijst: ['kathisma-begin', 1] }).melding, 'Begin van het kathisma kon niet worden geladen');
assert.equal(aantalPsalmen(['kathisma-begin', 1, 2, 'psalmen-slot']), 2);
// Volledig kathisma: begin, stase 1, tussen, stase 2, tussen, stase 3, slot
const alle = () => true;
assert.deepEqual(kathismaLijst(KATHISMATA[0], alle), ['kathisma-begin', 1, 2, 3, 'kathisma-tussen', 4, 5, 6, 'kathisma-tussen', 7, 8, 'psalmen-slot']);
// Een stase zonder opname valt weg met zijn tussenfragment; zonder opnames geen lijst
assert.deepEqual(kathismaLijst(KATHISMATA[0], (nr) => nr === 3 || nr === 8), ['kathisma-begin', 3, 'kathisma-tussen', 8, 'psalmen-slot']);
assert.deepEqual(kathismaLijst(KATHISMATA[0], () => false), []);
// Kathisma 17: Psalm 118 over drie stasen klinkt één keer
assert.deepEqual(kathismaLijst(KATHISMATA[16], alle), ['kathisma-begin', 118, 'psalmen-slot']);

console.log('speler: alle controles geslaagd');
